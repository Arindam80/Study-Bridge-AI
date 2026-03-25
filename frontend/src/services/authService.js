import api from './api';

// Sign up
export const signup = async (name, email, password) => {
  const response = await api.post('/api/auth/signup', { name, email, password });
  return response.data;
};

// Verify OTP
export const verifyOTP = async (email, otp) => {
  const response = await api.post('/api/auth/verify-otp', { email, otp });
  if (response.data.success) {
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  return response.data;
};

// Resend OTP
export const resendOTP = async (email) => {
  const response = await api.post('/api/auth/resend-otp', { email });
  return response.data;
};

// Login
export const login = async (email, password) => {
  const response = await api.post('/api/auth/login', { email, password });
  if (response.data.success) {
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  return response.data;
};

// Logout
export const logout = async () => {
  const response = await api.post('/api/auth/logout');
  localStorage.removeItem('user');
  return response.data;
};

// Get current user
export const getCurrentUser = async () => {
  const response = await api.get('/api/auth/me');
  if (response.data.success) {
    localStorage.setItem('user', JSON.stringify(response.data.data));
  }
  return response.data;
};

// Update profile
export const updateProfile = async (name) => {
  const response = await api.put('/api/auth/profile', { name });
  if (response.data.success) {
    localStorage.setItem('user', JSON.stringify(response.data.data));
  }
  return response.data;
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const user = localStorage.getItem('user');
  return !!user;
};

// Get stored user
export const getStoredUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export default {
  signup,
  verifyOTP,
  resendOTP,
  login,
  logout,
  getCurrentUser,
  updateProfile,
  isAuthenticated,
  getStoredUser,
};
