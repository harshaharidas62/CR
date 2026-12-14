import axiosInstance from './axiosInstance';

export const authService = {
  async register({ firstName, lastName, username, email, password }) {
    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      password,
      ...(username?.trim() ? { username: username.trim().toLowerCase() } : {}),
    };
    const { data } = await axiosInstance.post('/auth/register', payload);
    return data.data;
  },

  async login({ identifier, email, username, password }) {
    const loginKey = (identifier || email || username || '').trim();
    const payload = loginKey.includes('@')
      ? { email: loginKey, password }
      : { username: loginKey, password };

    const { data } = await axiosInstance.post('/auth/login', payload);
    return data.data;
  },

  async getCurrentUser() {
    const { data } = await axiosInstance.get('/auth/me');
    return data.data;
  },

  async logout() {
    const { data } = await axiosInstance.post('/auth/logout');
    return data;
  },
};
