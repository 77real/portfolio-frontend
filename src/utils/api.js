import axios from 'axios';

// API base URL - uses proxy in development, environment variable in production
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - automatically add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ========== Authentication ==========

export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

// ========== Projects ==========

export const fetchProjects = async () => {
  const response = await api.get('/projects');
  return response.data;
};

export const fetchMyProjects = async () => {
  const response = await api.get('/projects/my/projects');
  return response.data;
};

export const fetchProjectById = async (id) => {
  const response = await api.get(`/projects/${id}`);
  return response.data;
};

export const createProject = async (projectData) => {
  const response = await api.post('/projects', projectData);
  return response.data;
};

export const updateProject = async (id, projectData) => {
  const response = await api.put(`/projects/${id}`, projectData);
  return response.data;
};

export const deleteProject = async (id) => {
  const response = await api.delete(`/projects/${id}`);
  return response.data;
};

// ========== Blog ==========

export const fetchBlogPosts = async () => {
  const response = await api.get('/blog');
  return response.data;
};

export const fetchMyBlogPosts = async () => {
  const response = await api.get('/blog/my/posts');
  return response.data;
};

export const fetchBlogPost = async (id) => {
  const response = await api.get(`/blog/${id}`);
  return response.data;
};

export const createBlogPost = async (postData) => {
  const response = await api.post('/blog', postData);
  return response.data;
};

export const updateBlogPost = async (id, postData) => {
  const response = await api.put(`/blog/${id}`, postData);
  return response.data;
};

export const deleteBlogPost = async (id) => {
  const response = await api.delete(`/blog/${id}`);
  return response.data;
};

// ========== Comments ==========

export const fetchComments = async (postId) => {
  const response = await api.get(`/blog/${postId}/comments`);
  return response.data;
};

export const createComment = async (postId, commentData) => {
  const response = await api.post(`/blog/${postId}/comments`, commentData);
  return response.data;
};

// ========== Contact ==========

export const submitContactForm = async (formData) => {
  const response = await api.post('/contact', formData);
  return response.data;
};

export const fetchMessages = async () => {
  const response = await api.get('/contact');
  return response.data;
};

export default api;
