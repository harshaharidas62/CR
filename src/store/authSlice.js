import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../services/authService';
import { STORAGE_KEYS } from '../utils/constants';
import { storage } from '../utils/storage';

const extractAuthPayload = (data) => {
  const token = data?.token || data?.accessToken;
  const user = data?.user || null;
  if (!token || !user) {
    throw new Error('Authentication response was incomplete.');
  }
  storage.set(STORAGE_KEYS.TOKEN, token);
  storage.set(STORAGE_KEYS.USER, user);
  return { token, user };
};

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (formData, { rejectWithValue }) => {
    try {
      const data = await authService.register(formData);
      return extractAuthPayload(data);
    } catch (error) {
      return rejectWithValue(error.message || 'Registration failed.');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const data = await authService.login(credentials);
      return extractAuthPayload(data);
    } catch (error) {
      return rejectWithValue(error.message || 'Invalid credentials.');
    }
  }
);

export const verifyAuth = createAsyncThunk(
  'auth/verifyAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = storage.get(STORAGE_KEYS.TOKEN);
      if (!token) {
        return rejectWithValue('No session token found.');
      }

      const user = await authService.getCurrentUser();
      storage.set(STORAGE_KEYS.USER, user);
      return { token, user };
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        storage.remove(STORAGE_KEYS.TOKEN);
        storage.remove(STORAGE_KEYS.USER);
      }
      return rejectWithValue(error.message || 'Session verification failed.');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    if (storage.get(STORAGE_KEYS.TOKEN)) {
      await authService.logout();
    }
  } catch {
    // Always clear client session even if server logout call fails
  } finally {
    storage.remove(STORAGE_KEYS.TOKEN);
    storage.remove(STORAGE_KEYS.USER);
  }
});

const initialToken = storage.get(STORAGE_KEYS.TOKEN, null);
const initialUser = storage.get(STORAGE_KEYS.USER, null);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: initialToken,
    user: initialUser,
    isAuthenticated: Boolean(initialToken && initialUser),
    loading: false,
    verifying: false,
    error: null,
  },
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      storage.remove(STORAGE_KEYS.TOKEN);
      storage.remove(STORAGE_KEYS.USER);
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed.';
      })

      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed.';
      })

      .addCase(verifyAuth.pending, (state) => {
        state.verifying = true;
      })
      .addCase(verifyAuth.fulfilled, (state, action) => {
        state.verifying = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(verifyAuth.rejected, (state) => {
        state.verifying = false;
        if (!storage.get(STORAGE_KEYS.TOKEN)) {
          state.token = null;
          state.user = null;
          state.isAuthenticated = false;
        }
      })

      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
