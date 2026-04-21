import { createSlice, createAsyncThunk,type PayloadAction, createAction } from '@reduxjs/toolkit';
import { authApi, googleLogin, googleSignup } from '../../api/auth';
import type { User } from '../../types/User';
import type { Pharmacy } from '../../types/Pharmacy';

interface AuthState {
  user: User | Pharmacy | null;
  role: 'user' | 'pharmacy' | 'admin' | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  role: localStorage.getItem('role') as 'user' | 'pharmacy' | 'admin' | null,
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  loading: false,
  error: null,
};

function isPharmacy(entity: User | Pharmacy): entity is Pharmacy {
  return 'name' in entity && 'latitude' in entity && 'longitude' in entity;
}

function isUser(entity: User | Pharmacy): entity is User {
  return 'fullName' in entity && 'role' in entity;
}

const determineRole = (
  user: User | Pharmacy, 
  loginRole: 'user' | 'pharmacy' | 'admin'
): 'user' | 'pharmacy' | 'admin' => {
  if (isPharmacy(user)) {
    return 'pharmacy';
  }
  
  if (isUser(user)) {
    if (user.role === 'admin') {
      return 'admin';
    }
    return 'user';
  }
  
  return loginRole === 'admin' ? 'user' : loginRole;
};

export const login = createAsyncThunk(
  'auth/login',
  async (
    credentials: { email: string; password: string; role: 'user' | 'pharmacy' | 'admin' }, 
    { rejectWithValue }
  ) => {
    try {
      const response = await authApi.login(credentials);
      const { data, tokens } = response.data;
      
      const actualRole = determineRole(data, credentials.role);
      
      return {
        data,
        tokens,
        role: actualRole,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const signup = createAsyncThunk(
  'auth/signup',
  async (userData: { role: 'user' | 'pharmacy' } & Record<string, any>, { rejectWithValue }) => {
    try {
      const response = await authApi.signup(userData);
      const { data, tokens } = response.data;
      
      const role: 'user' | 'pharmacy' = userData.role === 'pharmacy' ? 'pharmacy' : 'user';
      
      return {
        data,
        tokens,
        role,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Signup failed');
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState() as { auth: AuthState };
      if (auth.accessToken) {
        await authApi.logout(auth.accessToken);
      }
      return null;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Logout failed');
    }
  }
);

export const refreshToken = createAsyncThunk(
  'auth/refreshToken',
  async (refreshToken: string, { rejectWithValue }) => {
    try {
      const response = await authApi.refreshToken(refreshToken);
      return response.data;
    } catch (error: any) {
      return rejectWithValue('Session expired. Please login again.');
    }
  }
);

export const loginWithGoogle = createAsyncThunk(
  'auth/loginWithGoogle',
  async (
    credentials: { token: string; role: 'user' | 'pharmacy' | 'admin' }, 
    { rejectWithValue }
  ) => {
    try {
      const response = await googleLogin(credentials);
      const { data, tokens } = response.data;
      
      const actualRole = determineRole(data, credentials.role);
      
      return {
        data,
        tokens,
        role: actualRole,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Google login failed');
    }
  }
);

export const signupWithGoogle = createAsyncThunk(
  'auth/signupWithGoogle',
  async (
    userData: { 
      token: string; 
      role: 'user' | 'pharmacy';
      additionalData?: Record<string, any> 
    }, 
    { rejectWithValue }
  ) => {
    try {
      const response = await googleSignup(userData);
      const { data, tokens } = response.data;
      
      return {
        data,
        tokens,
        role: userData.role,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Google signup failed');
    }
  }
);


const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setTokens: (state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },
    setRole: (state, action: PayloadAction<'user' | 'pharmacy' | 'admin' | null>) => {
      state.role = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        state.role = action.payload.role;
        state.accessToken = action.payload.tokens.accessToken;
        state.refreshToken = action.payload.tokens.refreshToken;
        
        localStorage.setItem('accessToken', action.payload.tokens.accessToken);
        localStorage.setItem('refreshToken', action.payload.tokens.refreshToken);
        localStorage.setItem('role', action.payload.role);
        localStorage.setItem('userId', String(action.payload.data.id));
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      .addCase(signup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        state.role = action.payload.role;
        state.accessToken = action.payload.tokens.accessToken;
        state.refreshToken = action.payload.tokens.refreshToken;
        
        localStorage.setItem('accessToken', action.payload.tokens.accessToken);
        localStorage.setItem('refreshToken', action.payload.tokens.refreshToken);
        localStorage.setItem('role', action.payload.role);
        localStorage.setItem('userId', String(action.payload.data.id));
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.role = null;
        state.accessToken = null;
        state.refreshToken = null;
        
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('role');
        localStorage.removeItem('userId');
      })
      
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        
        localStorage.setItem('accessToken', action.payload.accessToken);
        localStorage.setItem('refreshToken', action.payload.refreshToken);
      })
      
      .addCase(refreshToken.rejected, (state) => {
        state.accessToken = null;
        state.refreshToken = null;
        state.user = null;
        state.role = null;
        
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('role');
        localStorage.removeItem('userId');
      })

    .addCase(loginWithGoogle.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(loginWithGoogle.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload.data;
      state.role = action.payload.role;
      state.accessToken = action.payload.tokens.accessToken;
      state.refreshToken = action.payload.tokens.refreshToken;
      
      localStorage.setItem('accessToken', action.payload.tokens.accessToken);
      localStorage.setItem('refreshToken', action.payload.tokens.refreshToken);
      localStorage.setItem('role', action.payload.role);
      localStorage.setItem('userId', String(action.payload.data.id));
    })
    .addCase(loginWithGoogle.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    })
    
    .addCase(signupWithGoogle.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(signupWithGoogle.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload.data;
      state.role = action.payload.role;
      state.accessToken = action.payload.tokens.accessToken;
      state.refreshToken = action.payload.tokens.refreshToken;
      
      localStorage.setItem('accessToken', action.payload.tokens.accessToken);
      localStorage.setItem('refreshToken', action.payload.tokens.refreshToken);
      localStorage.setItem('role', action.payload.role);
      localStorage.setItem('userId', String(action.payload.data.id));
    })
    .addCase(signupWithGoogle.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    })
  },
});

export const { clearError, setTokens, setRole } = authSlice.actions;
export default authSlice.reducer;


