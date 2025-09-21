const API_URL = import.meta.env.VITE_API_URL;

export const api = {
  // Auth endpoints
  register: async (userData) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return response.json();
  },

  login: async (credentials) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return response.json();
  },

  // Posts endpoints
  getPosts: async (page = 1, limit = 10, search = '') => {
    const query = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      search: search || ''
    }).toString();
    const response = await fetch(`${API_URL}/posts?${query}`);
    const data = await response.json();
    if (!response.ok) {
      throw { response: { status: response.status, data } };
    }
    return data;
  },

  getPost: async (id) => {
    const response = await fetch(`${API_URL}/posts/${id}`);
    const data = await response.json();
    if (!response.ok) {
      throw { response: { status: response.status, data } };
    }
    return data;
  },

  createPost: async (postData, token) => {
    const response = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(postData)
    });
    
    const data = await response.json();
    if (!response.ok) {
      throw { response: { status: response.status, data } };
    }
    return data;
  },

  updatePost: async (id, postData, token) => {
    const response = await fetch(`${API_URL}/posts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(postData)
    });
    return response.json();
  },

  deletePost: async (id, token) => {
    const response = await fetch(`${API_URL}/posts/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.json();
  },

  getUserPosts: async (token) => {
    const response = await fetch(`${API_URL}/posts/user/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.json();
  }
};