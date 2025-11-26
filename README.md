# Portfolio Frontend

A React-based personal portfolio and blog website with authentication and admin features.

## Features

### Public Features
- Home page with featured projects
- Projects gallery
- Blog system with detailed posts
- Contact form
- Responsive design

### Authentication Features
- User registration and login
- JWT token authentication
- Role-based access control (Admin/Author)

### Admin Features
- Project management (CRUD operations)
- Blog post management (CRUD operations)
- Message management with reply functionality
- User management (Admin only)
- Protected admin dashboard

## Tech Stack

- React with Hooks and Context API
- React Router for navigation
- Axios for API communication
- Tailwind CSS for styling
- JWT authentication

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment (optional):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

3. Start development server:
```bash
npm start
```

Application runs at http://localhost:3000

## Routes

| Route | Access | Description |
|-------|--------|-------------|
| `/` | Public | Home page with featured projects |
| `/projects` | Public | Projects gallery |
| `/blog` | Public | Blog posts list |
| `/blog/:id` | Public | Individual blog post |
| `/contact` | Public | Contact form |
| `/login` | Public | User login |
| `/admin` | Protected | Admin dashboard for content management |
| `/super-admin` | Admin Only | System administration panel |

## Authentication Flow

1. User logs in via `/login`
2. JWT token received and stored in localStorage
3. AuthContext manages authentication state
4. Protected routes check authentication status
5. API requests automatically include JWT token
6. Role-based access control enforced

## Build and Deployment

Build for production:
```bash
npm run build
```

Deploy to Vercel:
1. Connect GitHub repository
2. Set environment variable: `REACT_APP_API_URL`
3. Deploy automatically

Deploy to Netlify:
1. Connect GitHub repository  
2. Build command: `npm run build`
3. Publish directory: `build`
4. Set environment variable: `REACT_APP_API_URL`

## Project Architecture

### Components
- **Header**: Navigation with authentication-aware menu
- **ProtectedRoute**: Route wrapper for authentication
- **Loading/ErrorMessage**: Reusable UI components

### Pages
- **Home**: Landing page with featured projects
- **Projects**: Project gallery with filtering
- **Blog**: Blog posts with pagination
- **AdminDashboard**: Content management for authors
- **SuperAdminPanel**: System administration

### State Management
- **AuthContext**: Global authentication state
- **Local State**: Component-specific state with hooks

### API Integration
- **utils/api.js**: Centralized API functions
- **Axios Interceptors**: Automatic token attachment
- **Error Handling**: Unified error responses

## User Roles

**Public Users**: View content, submit contact forms
**Authors**: Manage own projects, blog posts, and messages  
**Admins**: Full system access, user management, all content control

## Live Demo

- **Frontend**: [https://your-portfolio.vercel.app](https://your-portfolio.vercel.app)
- **Backend API**: [https://your-api.onrender.com](https://your-api.onrender.com)

## Local Development

1. Clone the repository
2. Install dependencies: `npm install`
3. Set environment variable: `REACT_APP_API_URL=http://localhost:5000/api`
4. Start development server: `npm start`
5. Ensure backend API is running at http://localhost:5000
