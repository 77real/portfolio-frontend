import { useState, useEffect } from 'react';
import {
  fetchMyProjects,
  createProject,
  updateProject,
  deleteProject,
  fetchMyBlogPosts,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from '../utils/api';
import ErrorMessage from '../components/ErrorMessage';
import Loading from '../components/Loading';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('projects');
  const [projects, setProjects] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Project Form
  const [projectForm, setProjectForm] = useState({
    _id: '',
    title: '',
    description: '',
    imageUrl: '',
    repoUrl: '',
    liveUrl: '',
  });

  // Blog Form
  const [blogForm, setBlogForm] = useState({
    _id: '',
    title: '',
    content: '',
  });

  const [editingProject, setEditingProject] = useState(false);
  const [editingBlog, setEditingBlog] = useState(false);
  
  // Message Reply
  const [replyingMessage, setReplyingMessage] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'projects') {
        const data = await fetchMyProjects();
        setProjects(data);
      } else if (activeTab === 'blog') {
        const data = await fetchMyBlogPosts();
        setBlogPosts(data);
      } else if (activeTab === 'messages') {
        const response = await fetch('/api/contact', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setMessages(data);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (message) => {
    setSuccess(message);
    setTimeout(() => setSuccess(''), 3000);
  };

  // ========== Project Management ==========
  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await updateProject(projectForm._id, projectForm);
        showSuccess('Project updated successfully');
      } else {
        await createProject(projectForm);
        showSuccess('Project created successfully');
      }
      resetProjectForm();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEditProject = (project) => {
    setProjectForm(project);
    setEditingProject(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      await deleteProject(id);
      showSuccess('Project deleted successfully');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const resetProjectForm = () => {
    setProjectForm({
      _id: '',
      title: '',
      description: '',
      imageUrl: '',
      repoUrl: '',
      liveUrl: '',
    });
    setEditingProject(false);
  };

  // ========== Blog Management ==========
  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBlog) {
        await updateBlogPost(blogForm._id, blogForm);
        showSuccess('Blog post updated successfully');
      } else {
        await createBlogPost(blogForm);
        showSuccess('Blog post created successfully');
      }
      resetBlogForm();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEditBlog = (post) => {
    setBlogForm(post);
    setEditingBlog(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteBlog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    
    try {
      await deleteBlogPost(id);
      showSuccess('Blog post deleted successfully');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const resetBlogForm = () => {
    setBlogForm({
      _id: '',
      title: '',
      content: '',
    });
    setEditingBlog(false);
  };

  // ========== Message Management ==========
  const handleReplyMessage = (message) => {
    setReplyingMessage(message);
    setReplyText(message.reply || '');
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    
    if (!replyText.trim()) {
      setError('Please enter a reply message');
      return;
    }

    try {
      const response = await fetch(`/api/contact/${replyingMessage._id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ reply: replyText })
      });
      
      if (response.ok) {
        showSuccess('Reply sent successfully');
        setReplyingMessage(null);
        setReplyText('');
        loadData();
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to send reply');
      }
    } catch (err) {
      setError('Failed to send reply');
    }
  };

  const handleViewMessage = (message) => {
    let alertMessage = `From: ${message.name}\nEmail: ${message.email}\n\nMessage:\n${message.message}\n\nDate: ${new Date(message.createdAt).toLocaleString()}`;
    
    if (message.reply) {
      alertMessage += `\n\n--- YOUR REPLY ---\n${message.reply}\n\nReplied at: ${new Date(message.repliedAt).toLocaleString()}`;
    }
    
    alert(alertMessage);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        {/* Success/Error Messages */}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}
        {error && <ErrorMessage message={error} />}

        {/* Tabs */}
        <div className="flex space-x-4 mb-8">
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'projects'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Manage Projects
          </button>
          <button
            onClick={() => setActiveTab('blog')}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'blog'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Manage Blog
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'messages'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            My Messages ({messages.length})
          </button>
        </div>

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div>
            {/* Project Form */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-bold mb-4">
                {editingProject ? 'Edit Project' : 'Create New Project'}
              </h2>
              <form onSubmit={handleProjectSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      value={projectForm.title}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, title: e.target.value })
                      }
                      required
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Image URL
                    </label>
                    <input
                      type="text"
                      value={projectForm.imageUrl}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, imageUrl: e.target.value })
                      }
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 font-semibold mb-2">
                    Description *
                  </label>
                  <textarea
                    value={projectForm.description}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, description: e.target.value })
                    }
                    required
                    rows="3"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      GitHub URL
                    </label>
                    <input
                      type="text"
                      value={projectForm.repoUrl}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, repoUrl: e.target.value })
                      }
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Live Demo URL
                    </label>
                    <input
                      type="text"
                      value={projectForm.liveUrl}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, liveUrl: e.target.value })
                      }
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    {editingProject ? 'Update Project' : 'Create Project'}
                  </button>
                  {editingProject && (
                    <button
                      type="button"
                      onClick={resetProjectForm}
                      className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Projects List */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Projects List</h2>
              {loading ? (
                <Loading />
              ) : projects.length === 0 ? (
                <p className="text-gray-600">No projects yet</p>
              ) : (
                <div className="space-y-4">
                  {projects.map((project) => (
                    <div key={project._id} className="border rounded-lg p-4">
                      <h3 className="text-xl font-bold mb-2">{project.title}</h3>
                      <p className="text-gray-600 mb-4">{project.description}</p>
                      <div className="flex space-x-4">
                        <button
                          onClick={() => handleEditProject(project)}
                          className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProject(project._id)}
                          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Blog Tab */}
        {activeTab === 'blog' && (
          <div>
            {/* Blog Form */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-bold mb-4">
                {editingBlog ? 'Edit Blog Post' : 'Create New Blog Post'}
              </h2>
              <form onSubmit={handleBlogSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 font-semibold mb-2">
                    Post Title *
                  </label>
                  <input
                    type="text"
                    value={blogForm.title}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, title: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 font-semibold mb-2">
                    Content *
                  </label>
                  <textarea
                    value={blogForm.content}
                    onChange={(e) =>
                      setBlogForm({ ...blogForm, content: e.target.value })
                    }
                    required
                    rows="10"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    {editingBlog ? 'Update Post' : 'Create Post'}
                  </button>
                  {editingBlog && (
                    <button
                      type="button"
                      onClick={resetBlogForm}
                      className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Blog Posts List */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Blog Posts List</h2>
              {loading ? (
                <Loading />
              ) : blogPosts.length === 0 ? (
                <p className="text-gray-600">No blog posts yet</p>
              ) : (
                <div className="space-y-4">
                  {blogPosts.map((post) => (
                    <div key={post._id} className="border rounded-lg p-4">
                      <h3 className="text-xl font-bold mb-2">{post.title}</h3>
                      <p className="text-gray-600 mb-2">
                        {post.content.substring(0, 150)}...
                      </p>
                      <p className="text-sm text-gray-500 mb-4">
                        Published: {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                      <div className="flex space-x-4">
                        <button
                          onClick={() => handleEditBlog(post)}
                          className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteBlog(post._id)}
                          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Messages Tab */}
        {activeTab === 'messages' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">My Messages</h2>

            {/* Reply Form */}
            {replyingMessage && (
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">Reply to Message</h3>
                <div className="mb-4 p-4 bg-white rounded border">
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>From:</strong> {replyingMessage.name} ({replyingMessage.email})
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>Date:</strong> {new Date(replyingMessage.createdAt).toLocaleString()}
                  </p>
                  <p className="text-sm mb-2"><strong>Message:</strong></p>
                  <p className="text-gray-700">{replyingMessage.message}</p>
                </div>
                <form onSubmit={handleSubmitReply}>
                  <div className="mb-4">
                    <label className="block text-gray-700 font-semibold mb-2">
                      Your Reply *
                    </label>
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      required
                      rows="4"
                      placeholder="Type your reply here..."
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex space-x-4">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                    >
                      Send Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingMessage(null);
                        setReplyText('');
                      }}
                      className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Messages List */}
            {loading ? (
              <Loading />
            ) : messages.length === 0 ? (
              <p className="text-gray-600">No messages yet</p>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div key={message._id} className="border rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{message.name}</h3>
                        <p className="text-sm text-gray-600">{message.email}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {message.isRead ? (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                            ✓ Read
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">
                            Unread
                          </span>
                        )}
                        {message.reply && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            ✓ Replied
                          </span>
                        )}
                        <span className="text-sm text-gray-500">
                          {new Date(message.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-3">{message.message}</p>
                    
                    {message.reply && (
                      <div className="mt-3 p-3 bg-green-50 rounded border border-green-200">
                        <p className="text-sm text-green-800 font-semibold mb-1">Your Reply:</p>
                        <p className="text-sm text-green-700">{message.reply}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          Replied on {new Date(message.repliedAt).toLocaleString()}
                        </p>
                      </div>
                    )}

                    <div className="flex space-x-3 mt-4">
                      <button
                        onClick={() => handleViewMessage(message)}
                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleReplyMessage(message)}
                        className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 transition"
                      >
                        {message.reply ? 'Edit Reply' : 'Reply'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
