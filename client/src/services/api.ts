const API_BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  const userStr = localStorage.getItem('catmatch_user');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      if (user.guestToken) {
        headers['Authorization'] = `Bearer ${user.guestToken}`;
      }
    } catch (e) {
      console.error('Error parsing guest token', e);
    }
  }
  
  return headers;
};

export const api = {
  get: async <T = any>(endpoint: string): Promise<T> => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: getHeaders()
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'GET Request failed');
    }
    return data;
  },

  post: async <T = any>(endpoint: string, body: any): Promise<T> => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body)
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'POST Request failed');
    }
    return data;
  },

  delete: async <T = any>(endpoint: string): Promise<T> => {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'DELETE Request failed');
    }
    return data;
  }
};
