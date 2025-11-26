import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchBlogPosts, fetchMyBlogPosts } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const Blog = () => {
  const { isAuthenticated } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPosts();
  }, [isAuthenticated]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      // If user is logged in, show only their posts, otherwise show all
      const data = isAuthenticated ? await fetchMyBlogPosts() : await fetchBlogPosts();
      setPosts(data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-bold text-center mb-12">Blog Posts</h1>

        {error && <ErrorMessage message={error} />}

        {posts.length === 0 ? (
          <p className="text-center text-gray-600 text-xl">No posts yet</p>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <div
                key={post._id}
                className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
              >
                <Link to={`/blog/${post._id}`}>
                  <h2 className="text-2xl font-bold mb-2 hover:text-blue-600 transition">
                    {post.title}
                  </h2>
                </Link>
                <div className="text-sm text-gray-500 mb-4">
                  <span>By {post.author?.username || 'Unknown'}</span>
                  <span className="mx-2">•</span>
                  <span>
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-700 mb-4 line-clamp-3">
                  {post.content.substring(0, 200)}...
                </p>
                <Link
                  to={`/blog/${post._id}`}
                  className="text-blue-600 hover:text-blue-800 font-semibold"
                >
                  Read More →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;
