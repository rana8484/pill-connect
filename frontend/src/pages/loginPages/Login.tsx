import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Container, Paper, Typography, Divider, Alert, Button } from '@mui/material';
import { type LoginFormData } from '../../types/auth';
import { login, clearError, loginWithGoogle } from '../../redux/features/authSlice';
import type { AppDispatch, RootState } from '../../redux/app/store';
import { FormFooter } from '../../components/FormFooter';
import { LoginInput, LoginButton } from '../../components/loginComponents/LoginComponents';
import { RoleSelector } from '../../components/loginComponents/RoleSelector';
import { LoadingState, SuccessMessage, ErrorMessage } from '../../components/loginComponents/StatusMessages';
import GoogleLoginButton from '../../components/loginComponents/GoogleLoginButton';
import { jwtDecode } from 'jwt-decode';
import { adminApi } from '../../api/admin';
import { Face } from '@mui/icons-material';

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    role: 'user',
    remember: false,
  });
  
  const [loadingState, setLoadingState] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const [showFaceLogin, setShowFaceLogin] = useState(false);
  const [faceLoginEmail, setFaceLoginEmail] = useState('');
  const [backendError, setBackendError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name as keyof LoginFormData]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
    
    if (error) {
      dispatch(clearError());
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginFormData> = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoadingState(true);
    
    try {
      const result = await dispatch(login({
        email: formData.email,
        password: formData.password,
        role: formData.role,
      }));

      if (login.fulfilled.match(result)) {
        setSuccess(true);
        
        const actualRole = result.payload.role;
        
        setTimeout(() => {
          if (actualRole === 'admin') {
            navigate('/admin/dashboard');
          } else if (actualRole === 'pharmacy') {
            navigate('/pharmacydashboard');
          } else {
            navigate('/userdashboard');
          }
        }, 500);
      } else if (login.rejected.match(result)) {
        setLoadingState(false);
      }
    } catch (err: any) {
      setLoadingState(false);
    }
  };

const handleGoogleLoginSuccess = async (credential: string) => {
  setLoadingState(true);
  
  try {
    const decoded: any = jwtDecode(credential);
    
    const result = await dispatch(loginWithGoogle({
      token: credential,
      role: formData.role
    }));

    if (loginWithGoogle.fulfilled.match(result)) {
      setSuccess(true);
      
      const actualRole = result.payload.role;
      
      setTimeout(() => {
        if (actualRole === 'admin') {
          navigate('/admin/dashboard');
        } else if (actualRole === 'pharmacy') {
          navigate('/pharmacydashboard');
        } else {
          navigate('/userdashboard');
        }
      }, 500);
    } else if (loginWithGoogle.rejected.match(result)) {
      const errorMessage = result.payload as string;
      
      if (errorMessage.toLowerCase().includes('account not found') || 
          errorMessage.toLowerCase().includes('please sign up') ||
          errorMessage.toLowerCase().includes('requires signup')) {
        
        navigate('/signup', { 
          state: { 
            googleToken: credential,
            googleData: {
              email: decoded.email,
              name: decoded.name || decoded.given_name || 'User',
            },
            selectedRole: formData.role
          }
        });
      } else {
        setBackendError(errorMessage);
      }
    }
  } catch (err: any) {
    console.error('Google login error:', err);
    setBackendError('Google authentication failed');
  } finally {
    setLoadingState(false);
  }
};

  const handleGoogleLoginError = (error: any) => {
    console.error('Google login error:', error);
  };

  const handleSignupClick = () => {
    navigate('/signup');
  };

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center p-6 font-sans"
      style={{
        backgroundImage: 'url("/background.png")', 
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      >
      <Container maxWidth="sm" className="w-full max-w-md">
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            backgroundColor: '#f8fafc',
            border: '1px solid #e8f0f7',
            boxShadow: '0 1px 3px rgba(90, 122, 155, 0.1)',
          }}
        >
          {success ? (
            <SuccessMessage />
          ) : (
            <>
              {backendError && (
                <Box sx={{ 
                  mb: 2, 
                  p: 2, 
                  borderRadius: 2, 
                  backgroundColor: '#fdecea', 
                  border: '1px solid #f5c2c7',
                  textAlign: 'center'
                }}>
                  <Typography variant="body2" color="#b71c1c" align="center">
                    {backendError}
                  </Typography>
                </Box>
              )}
            
              <form onSubmit={handleSubmit}>
                <Box sx={{ mb: 3 }}>
                  <Typography
                    variant="h5"
                    fontWeight={600}
                    color="#2c3e50"
                    sx={{ mb: 2, pb: 1, borderBottom: '1px solid #e8f0f7' }}
                  >
                    Pill Connect
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Welcome back to your healthcare hub
                  </Typography>
                </Box>

                <Box sx={{ mt: 3 }}>
                  <RoleSelector value={formData.role} onChange={handleInputChange} />
                </Box>

                <Box sx={{ mt: 3 }}>
                  <LoginInput
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    error={errors.email}
                    placeholder="Enter your email"
                    onChange={handleInputChange}
                  />
                </Box>

                <Box sx={{ mt: 3 }}>
                  <LoginInput
                    label="Password"
                    name="password"
                    type="password"
                    value={formData.password}
                    error={errors.password}
                    placeholder="Enter your password"
                    onChange={handleInputChange}
                  />
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                  <Typography
                    sx={{ cursor: 'pointer', color: '#5a7a9b', fontSize: 14, textDecoration: 'underline' }}
                    onClick={() => navigate('/forgot-password')}
                  >
                    Forgot password?
                  </Typography>
                </Box>

                <Box sx={{ mt: 3 }}>
                  <LoginButton loading={loading || loadingState} />
                </Box>
              </form>

              <Box sx={{ mt: 3 }}>
                <Divider sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    OR
                  </Typography>
                </Divider>
                
                <GoogleLoginButton
                  onSuccess={handleGoogleLoginSuccess}
                  onError={handleGoogleLoginError}
                  text="Continue with Google"
                />
              </Box>

            </>
          )}

          {(loading || loadingState) && <LoadingState />}
          {error && <ErrorMessage message={error} />}
        </Paper>

        <FormFooter 
          text="Don't have an account?"
          linkText="Sign up here"
          linkHref="/signup"
          onLinkClick={handleSignupClick}
        />
      </Container>
      
    </div>

  );
};

export default LoginPage;