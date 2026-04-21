import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation} from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Box,
  Container,
  Paper,
  Typography,
  Divider,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import LocationPicker from '../components/signupComponents/LocationPicker';
import { type SignupFormData, type GoogleSignupData } from '../types/auth';
import { clearError, signup, signupWithGoogle } from '../redux/features/authSlice';
import type{ AppDispatch } from '../redux/app/store';
import { FormInput, UserTypeSelector, SubmitButton } from '../components/signupComponents/FormComponents';
import { SuccessMessage } from '../components/signupComponents/SuccessMessage';
import { FormFooter } from '../components/FormFooter';
import { GoogleSignupForm } from '../components/signupComponents/GoogleSignupForm';
import { jwtDecode } from 'jwt-decode';

const SignupPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  
  const [formData, setFormData] = useState<SignupFormData>({
    name: '',
    email: '',
    phone: '',
    password: '',
    userType: 'user',
    dob: '',
    address: '',
    latitude: undefined,
    longitude: undefined,
  });
  
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<SignupFormData>>({});
  const [backendError, setBackendError] = useState<string | null>(null);
  
  const [googleData, setGoogleData] = useState<{ email: string; name: string } | null>(null);
  const [showGoogleForm, setShowGoogleForm] = useState(false);
  const [googleToken, setGoogleToken] = useState<string>('');
  const [googleLoading, setGoogleLoading] = useState(false);

useEffect(() => {
  const state = location.state as any;
  
  if (state?.googleToken && state?.googleData) {
    setGoogleToken(state.googleToken);
    setGoogleData(state.googleData);
    setShowGoogleForm(true);
    
    const userType = state.selectedRole || 'user';
    
    setFormData(prev => ({
      ...prev,
      name: state.googleData.name,
      email: state.googleData.email,
      userType: userType
    }));
  }
}, [location.state]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name as keyof SignupFormData]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }

    setBackendError(null);
  };

  const handleUserTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      userType: e.target.value as 'user' | 'pharmacy'
    }));
  };

  const handleDateChange = (date: Date | null) => {
    setFormData(prev => ({
      ...prev,
      dob: date ? date.toISOString().split('T')[0] : ''
    }));
  };

  const handleLocationSelect = (lat: number, lng: number) => {
    setFormData(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<SignupFormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else {
      const userPhoneRegex = /^\+?[0-9]{8,15}$/;
      const pharmacyPhoneRegex = /^\+?[0-9]{7,15}$/;

      if (formData.userType === 'user' && !userPhoneRegex.test(formData.phone)) {
        newErrors.phone = 'Please enter a valid phone number (8–15 digits)';
      }

      if (formData.userType === 'pharmacy' && !pharmacyPhoneRegex.test(formData.phone)) {
        newErrors.phone =
          'Phone number must contain only digits and optional +, 7–15 characters';
      }
    }

    if (!showGoogleForm) {
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;

      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (!passwordRegex.test(formData.password)) {
        newErrors.password =
          'Password must be 8–32 characters, include uppercase, lowercase, number, and special character';
      }
    }

    if (formData.userType === 'user' && !formData.dob) {
      newErrors.dob = 'Date of birth is required';
    }

    if (formData.userType === 'pharmacy') {
      if (!formData.latitude || !formData.longitude) {
        newErrors.address = 'Location is required for pharmacy accounts';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (!validateForm()) { 
    return;
  }

  setLoading(true);
  setBackendError(null);

  try {
    const submitData = formData.userType === 'user' 
      ? {
          fullName: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          dateOfBirth: formData.dob,
          role: 'user'
        }
      : {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          latitude: formData.latitude!,
          longitude: formData.longitude!,
        };

    const result = await dispatch(signup({
      ...submitData,
      role: formData.userType
    }));

    if (signup.fulfilled.match(result)) {
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else if (signup.rejected.match(result)) {
      const errorMessage = result.payload as string || 'Signup failed';
      
      if (errorMessage.toLowerCase().includes('disabled') || 
          errorMessage.toLowerCase().includes('not allowed') || 
          errorMessage.toLowerCase().includes('registration')) {
        setBackendError('New registrations are currently disabled. Please contact the administrator.');
      } else {
        setBackendError(errorMessage);
      }
      
      setSuccess(false);
    }
  } catch (error: any) {
    console.error('Signup error:', error);
    setBackendError('An unexpected error occurred. Please try again.');
    setSuccess(false);
  } finally {
    setLoading(false);
  }
};

const handleGoogleFormSubmit = async (additionalData: GoogleSignupData) => {
  if (!googleData || !googleToken) return;
  
  setGoogleLoading(true);
  setBackendError(null);

  try {
    const result = await dispatch(signupWithGoogle({
      token: googleToken,
      role: formData.userType,
      additionalData: {
        ...additionalData,
        ...(formData.userType === 'user' && { fullName: googleData.name }),
        ...(formData.userType === 'pharmacy' && { name: googleData.name }),
      }
    }));

    if (signupWithGoogle.fulfilled.match(result)) {
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else if (signupWithGoogle.rejected.match(result)) {
      const errorMessage = result.payload as string || 'Google signup failed';
      
      if (errorMessage.toLowerCase().includes('disabled') || 
          errorMessage.toLowerCase().includes('not allowed') || 
          errorMessage.toLowerCase().includes('registration')) {
        setBackendError('New registrations are currently disabled. Please contact the administrator.');
      } else {
        setBackendError(errorMessage);
      }
      
      setSuccess(false);
    }
  } catch (error: any) {
    console.error('Google signup error:', error);
    setBackendError('An unexpected error occurred. Please try again.');
    setSuccess(false);
  } finally {
    setGoogleLoading(false);
  }
};

  const handleBackToRegularSignup = () => {
    setShowGoogleForm(false);
    setGoogleData(null);
    setGoogleToken('');
  };

  const handleLoginClick = () => {
    dispatch(clearError());
    navigate('/login');
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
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
          {showGoogleForm && googleData ? (
            <GoogleSignupForm
              googleData={googleData}
              userType={formData.userType}
              onSubmit={handleGoogleFormSubmit}
              onBack={handleBackToRegularSignup}
              loading={googleLoading}
            />
          ) : (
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
            {success && !backendError ? (
              <SuccessMessage />
            ) : (
              <form onSubmit={handleSubmit}>
                {backendError && (
                  <Box sx={{ 
                    mb: 2, 
                    p: 2, 
                    borderRadius: 2, 
                    backgroundColor: '#fdecea', 
                    border: '1px solid #f5c2c7',
                    textAlign: 'center'
                  }}>
                    <Typography variant="body1" color="#b71c1c" fontWeight={600} sx={{ mb: 1 }}>
                      {backendError.includes('disabled') ? '⚠️ Registration Disabled' : 'Signup Failed'}
                    </Typography>
                    <Typography variant="body2" color="#c62828">
                      {backendError}
                    </Typography>
                  </Box>
                )}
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
                      Join our healthcare community
                    </Typography>
                  </Box>

                  <Box sx={{ mt: 3 }}>
                    <FormInput
                      label="Full Name"
                      name="name"
                      value={formData.name}
                      error={errors.name}
                      placeholder="Enter your full name"
                      onChange={handleInputChange}
                    />
                  </Box>

                  <Box sx={{ mt: 3 }}>
                    <FormInput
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
                    <FormInput
                      label="Phone Number"
                      name="phone"
                      value={formData.phone}
                      error={errors.phone}
                      placeholder="Enter your phone number"
                      onChange={handleInputChange}
                    />
                  </Box>

                  <Box sx={{ mt: 3 }}>
                    <FormInput
                      label="Password"
                      name="password"
                      type="password"
                      value={formData.password}
                      error={errors.password}
                      placeholder="Enter your password"
                      onChange={handleInputChange}
                    />
                  </Box>

                  <Box sx={{ mt: 3 }}>
                    <UserTypeSelector
                      value={formData.userType}
                      onChange={handleUserTypeChange}
                    />
                  </Box>

                  {formData.userType === 'user' ? (
                    <Box sx={{ mt: 3 }}>
                      <label
                        htmlFor="dob"
                        className="block text-sm font-medium text-slate-700 mb-2"
                      >
                        Date of Birth
                      </label>
                      <DatePicker
                        value={formData.dob ? new Date(formData.dob) : null}
                        onChange={handleDateChange}
                        maxDate={new Date()}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!errors.dob,
                            helperText: errors.dob,
                            className:
                              '[&_.MuiOutlinedInput-root]:bg-white/70 [&_.MuiOutlinedInput-root]:border-slate-300 [&_.MuiOutlinedInput-root]:rounded-lg',
                            InputProps: {
                              className: 'px-4 py-3 text-slate-700',
                            },
                          },
                        }}
                      />
                    </Box>
                  ) : (
                    <Box sx={{ mt: 3 }}>
                      <LocationPicker onLocationSelect={handleLocationSelect} />
                      {errors.address && (
                        <p className="text-red-500 text-xs mt-1">{errors.address}</p>
                      )}
                    </Box>
                  )}

                  <Box sx={{ mt: 4 }}>
                    <SubmitButton loading={loading} />
                  </Box>
                </form>
              )}
            </Paper>
          )}

          {!showGoogleForm && (
            <FormFooter
              text="Already have an account?"
              linkText="Sign in here"
              linkHref="/login"
              onLinkClick={handleLoginClick}
            />
          )}
        </Container>
      </div>
    </LocalizationProvider>
  );
};

export default SignupPage;