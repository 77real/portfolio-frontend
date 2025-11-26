import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold hover:text-gray-200 transition">
            My Portfolio
          </Link>
          
          <ul className="flex space-x-6 items-center">
            <li>
              <Link to="/" className="hover:text-gray-200 transition">
                Home
              </Link>
            </li>
            <li>
              <Link to="/projects" className="hover:text-gray-200 transition">
                Projects
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:text-gray-200 transition">
                Blog
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gray-200 transition">
                Contact
              </Link>
            </li>
            
            {isAuthenticated ? (
              <>
                <li>
                  <Link to="/admin" className="hover:text-gray-200 transition">
                    {user?.role === 'admin' ? 'Admin Panel' : 'Dashboard'}
                  </Link>
                </li>
                {user?.role === 'admin' && (
                  <li>
                    <Link to="/super-admin" className="hover:text-gray-200 transition bg-yellow-500 px-3 py-1 rounded">
                      Super Admin
                    </Link>
                  </li>
                )}
                <li>
                  <span className="text-sm">
                    Hello, {user?.username} 
                    <span className="ml-1 px-2 py-1 bg-blue-500 text-xs rounded">
                      {user?.role === 'admin' ? 'Admin' : 'Author'}
                    </span>
                  </span>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded transition"
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    to="/login"
                    className="bg-white text-blue-600 hover:bg-gray-100 px-4 py-2 rounded transition"
                  >
                    Login
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded transition"
                  >
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Header;
