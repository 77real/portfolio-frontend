import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const SuperAdminPanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [projects, setProjects] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'author'
  });
  const [replyingMessage, setReplyingMessage] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    // Only load data if user is admin
    if (user?.role === 'admin') {
      loadAllData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadAllData = async () => {
    try {
      setLoading(true);
      
      // Load users
      const usersResponse = await fetch('/api/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setUsers(usersData);
      }

      // Load messages
      const messagesResponse = await fetch('/api/contact', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (messagesResponse.ok) {
        const messagesData = await messagesResponse.json();
        setMessages(messagesData);
      }

      // Load projects
      const projectsResponse = await fetch('/api/projects');
      if (projectsResponse.ok) {
        const projectsData = await projectsResponse.json();
        setProjects(projectsData);
      }

      // Load blog posts
      const blogResponse = await fetch('/api/blog');
      if (blogResponse.ok) {
        const blogData = await blogResponse.json();
        setBlogPosts(blogData);
      }

    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        setUsers(users.filter(u => u._id !== userId));
        setSuccess('User deleted successfully');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setUserForm({
      username: '',
      email: '',
      password: '',
      role: 'author'
    });
    setShowUserForm(true);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setUserForm({
      username: user.username,
      email: user.email,
      password: '', // Password should not be pre-filled
      role: user.role
    });
    setShowUserForm(true);
  };

  const handleUserFormSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingUser) {
        // Update existing user
        const updateData = {
          username: userForm.username,
          email: userForm.email,
          role: userForm.role
        };
        
        // Only include password if it's provided
        if (userForm.password) {
          updateData.password = userForm.password;
        }

        const response = await fetch(`/api/users/${editingUser._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(updateData)
        });
        
        if (response.ok) {
          const updatedUser = await response.json();
          setUsers(users.map(u => u._id === editingUser._id ? updatedUser : u));
          setSuccess('User updated successfully');
        }
      } else {
        // Create new user
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(userForm)
        });
        
        if (response.ok) {
          loadAllData(); // Reload all data to get the new user
          setSuccess('User created successfully');
        } else {
          const data = await response.json();
          setError(data.message || 'Failed to create user');
        }
      }
      
      setShowUserForm(false);
      setUserForm({ username: '', email: '', password: '', role: 'author' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Operation failed');
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ role: newRole })
      });
      
      if (response.ok) {
        const updatedUser = await response.json();
        setUsers(users.map(u => u._id === userId ? updatedUser : u));
      }
    } catch (err) {
      setError('Failed to update user role');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        setProjects(projects.filter(p => p._id !== projectId));
        setError('');
      }
    } catch (err) {
      setError('Failed to delete project');
    }
  };

  const handleViewProject = (project) => {
    alert(`Project: ${project.title}\n\nDescription: ${project.description}\n\nAuthor: ${project.user?.username}\n\nRepo: ${project.repoUrl || 'N/A'}\nLive: ${project.liveUrl || 'N/A'}`);
  };

  const handleDeleteBlogPost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    
    try {
      const response = await fetch(`/api/blog/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        setBlogPosts(blogPosts.filter(p => p._id !== postId));
        setError('');
      }
    } catch (err) {
      setError('Failed to delete blog post');
    }
  };

  const handleViewBlogPost = (post) => {
    // Open blog post in new tab
    window.open(`/blog/${post._id}`, '_blank');
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    
    try {
      const response = await fetch(`/api/contact/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        setMessages(messages.filter(m => m._id !== messageId));
        setError('');
      }
    } catch (err) {
      setError('Failed to delete message');
    }
  };

  const handleViewMessage = (message) => {
    let alertMessage = `From: ${message.name}\nEmail: ${message.email}\n\nMessage:\n${message.message}\n\nRecipient: ${message.recipient?.username || 'General Inquiry'}\nDate: ${new Date(message.createdAt).toLocaleString()}`;
    
    if (message.reply) {
      alertMessage += `\n\n--- REPLY ---\n${message.reply}\n\nReplied by: ${message.repliedBy?.username}\nReplied at: ${new Date(message.repliedAt).toLocaleString()}`;
    }
    
    alert(alertMessage);
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      const response = await fetch(`/api/contact/${messageId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ isRead: true })
      });
      
      if (response.ok) {
        setMessages(messages.map(m => 
          m._id === messageId ? { ...m, isRead: true } : m
        ));
        setError('');
      }
    } catch (err) {
      setError('Failed to mark message as read');
    }
  };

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
        const updatedMessage = await response.json();
        setMessages(messages.map(m => 
          m._id === replyingMessage._id ? updatedMessage : m
        ));
        setSuccess('Reply sent successfully');
        setReplyingMessage(null);
        setReplyText('');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to send reply');
      }
    } catch (err) {
      setError('Failed to send reply');
    }
  };

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 text-center">Super Admin Panel</h1>
        
        {error && <ErrorMessage message={error} />}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex space-x-4 mb-8 justify-center">
          {[
            { key: 'users', label: 'User Management', count: users.length },
            { key: 'messages', label: 'Messages', count: messages.length },
            { key: 'projects', label: 'All Projects', count: projects.length },
            { key: 'blog', label: 'All Blog Posts', count: blogPosts.length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* User Management Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">User Management</h2>
              <button
                onClick={handleCreateUser}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
              >
                + Create New User
              </button>
            </div>

            {/* Search Bar */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search users by username, email, or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* User Form Modal */}
            {showUserForm && (
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">
                  {editingUser ? 'Edit User' : 'Create New User'}
                </h3>
                <form onSubmit={handleUserFormSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        Username *
                      </label>
                      <input
                        type="text"
                        value={userForm.username}
                        onChange={(e) => setUserForm({...userForm, username: e.target.value})}
                        required
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={userForm.email}
                        onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                        required
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        Password {editingUser ? '(leave blank to keep current)' : '*'}
                      </label>
                      <input
                        type="password"
                        value={userForm.password}
                        onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                        required={!editingUser}
                        minLength={6}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        Role *
                      </label>
                      <select
                        value={userForm.role}
                        onChange={(e) => setUserForm({...userForm, role: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg"
                      >
                        <option value="author">Author</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex space-x-4">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                    >
                      {editingUser ? 'Update User' : 'Create User'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserForm(false);
                        setEditingUser(null);
                      }}
                      className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Username</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Role</th>
                    <th className="px-4 py-2 text-left">Created</th>
                    <th className="px-4 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="border-b">
                      <td className="px-4 py-2">{user.username}</td>
                      <td className="px-4 py-2">{user.email}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-1 rounded text-sm ${
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user._id)}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <p className="text-center text-gray-500 py-4">No users found matching your search.</p>
              )}
            </div>
          </div>
        )}

        {/* Messages Tab */}
        {activeTab === 'messages' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">All Messages Management</h2>
            
            {/* Reply Form Modal */}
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

            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-left">Email</th>
                    <th className="px-4 py-2 text-left">Message</th>
                    <th className="px-4 py-2 text-left">Status</th>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((message) => (
                    <tr key={message._id} className="border-b">
                      <td className="px-4 py-2 font-semibold">{message.name}</td>
                      <td className="px-4 py-2 text-sm">{message.email}</td>
                      <td className="px-4 py-2 text-sm">
                        <div>
                          <p className="mb-1">
                            {message.message.length > 50 
                              ? message.message.substring(0, 50) + '...' 
                              : message.message}
                          </p>
                          {message.reply && (
                            <div className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                              <p className="text-xs text-green-800 font-semibold">Reply:</p>
                              <p className="text-xs text-green-700">
                                {message.reply.length > 40 
                                  ? message.reply.substring(0, 40) + '...' 
                                  : message.reply}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                By {message.repliedBy?.username} - {new Date(message.repliedAt).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2 text-sm">
                        <div className="space-y-1">
                          <span className={`px-2 py-1 rounded text-xs ${
                            message.isRead 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {message.isRead ? '✓ Read' : 'Unread'}
                          </span>
                          {message.reply && (
                            <span className="block px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                              ✓ Replied
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2 text-sm">
                        {new Date(message.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex flex-col space-y-1">
                          <button
                            onClick={() => handleViewMessage(message)}
                            className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleReplyMessage(message)}
                            className="bg-purple-500 text-white px-2 py-1 rounded text-xs hover:bg-purple-600"
                          >
                            {message.reply ? 'Edit Reply' : 'Reply'}
                          </button>
                          <button
                            onClick={() => handleDeleteMessage(message._id)}
                            className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">All Projects Management</h2>
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Title</th>
                    <th className="px-4 py-2 text-left">Description</th>
                    <th className="px-4 py-2 text-left">Author</th>
                    <th className="px-4 py-2 text-left">Created</th>
                    <th className="px-4 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project._id} className="border-b">
                      <td className="px-4 py-2 font-semibold">{project.title}</td>
                      <td className="px-4 py-2 text-sm">
                        {project.description.length > 50 
                          ? project.description.substring(0, 50) + '...' 
                          : project.description}
                      </td>
                      <td className="px-4 py-2 text-sm">{project.user?.username || 'Unknown'}</td>
                      <td className="px-4 py-2 text-sm">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleViewProject(project)}
                            className="bg-blue-500 text-white px-2 py-1 rounded text-sm hover:bg-blue-600"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleDeleteProject(project._id)}
                            className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Blog Posts Tab */}
        {activeTab === 'blog' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">All Blog Posts Management</h2>
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Title</th>
                    <th className="px-4 py-2 text-left">Content Preview</th>
                    <th className="px-4 py-2 text-left">Author</th>
                    <th className="px-4 py-2 text-left">Created</th>
                    <th className="px-4 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogPosts.map((post) => (
                    <tr key={post._id} className="border-b">
                      <td className="px-4 py-2 font-semibold">{post.title}</td>
                      <td className="px-4 py-2 text-sm">
                        {post.content.length > 80 
                          ? post.content.substring(0, 80) + '...' 
                          : post.content}
                      </td>
                      <td className="px-4 py-2 text-sm">{post.author?.username || 'Unknown'}</td>
                      <td className="px-4 py-2 text-sm">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleViewBlogPost(post)}
                            className="bg-blue-500 text-white px-2 py-1 rounded text-sm hover:bg-blue-600"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleDeleteBlogPost(post._id)}
                            className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperAdminPanel;
