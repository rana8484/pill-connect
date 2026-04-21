import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import type { GoogleSignupData } from '../../types/auth';

interface GoogleSignupFormProps {
  googleData: {
    email: string;
    name: string;
  };
  userType: 'user' | 'pharmacy';
  onSubmit: (data: GoogleSignupData) => void;
  onBack: () => void;
  loading: boolean;
}

export const GoogleSignupForm = ({
  googleData,
  userType,
  onSubmit,
  onBack,
  loading,
}: GoogleSignupFormProps) => {
  const [formData, setFormData] = useState<{
    phone: string;
    dateOfBirth?: Date | null;
    latitude?: string;
    longitude?: string;
  }>({
    phone: '',
    ...(userType === 'user' && { dateOfBirth: null }),
    ...(userType === 'pharmacy' && {
      latitude: '',
      longitude: '',
    }),
  });
  
  const [errors, setErrors] = useState<{
    phone?: string;
    dateOfBirth?: string;
    latitude?: string;
    longitude?: string;
  }>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleDateChange = (date: Date | null) => {
    setFormData(prev => ({
      ...prev,
      dateOfBirth: date
    }));
    
    if (errors.dateOfBirth) {
      setErrors(prev => ({
        ...prev,
        dateOfBirth: undefined
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    const userPhoneRegex = /^\+?[0-9]{8,15}$/;
    const pharmacyPhoneRegex = /^\+?[0-9]{7,15}$/;
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (userType === 'user' && !userPhoneRegex.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number (8–15 digits)';
    } else if (userType === 'pharmacy' && !pharmacyPhoneRegex.test(formData.phone)) {
      newErrors.phone = 'Phone number must contain only digits and optional +, 7–15 characters';
    }

    if (userType === 'user') {
      if (!formData.dateOfBirth) {
        newErrors.dateOfBirth = 'Date of birth is required';
      } else if (formData.dateOfBirth > new Date()) {
        newErrors.dateOfBirth = 'Date of birth cannot be in the future';
      }
    }

    if (userType === 'pharmacy') {
      if (!formData.latitude) {
        newErrors.latitude = 'Latitude is required';
      } else {
        const latNum = parseFloat(formData.latitude);
        if (isNaN(latNum) || latNum < -90 || latNum > 90) {
          newErrors.latitude = 'Latitude must be a number between -90 and 90';
        }
      }
      
      if (!formData.longitude) {
        newErrors.longitude = 'Longitude is required';
      } else {
        const lngNum = parseFloat(formData.longitude);
        if (isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
          newErrors.longitude = 'Longitude must be a number between -180 and 180';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const submitData: GoogleSignupData = {
        phone: formData.phone,
        ...(userType === 'user' && formData.dateOfBirth && { 
          dateOfBirth: formData.dateOfBirth.toISOString().split('T')[0]
        }),
        ...(userType === 'pharmacy' && {
          latitude: formData.latitude ? parseFloat(formData.latitude) : 0,
          longitude: formData.longitude ? parseFloat(formData.longitude) : 0,
        }),
      };
      
      onSubmit(submitData);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 3,
          backgroundColor: '#f8fafc',
          border: '1px solid #e8f0f7',
          boxShadow: '0 1px 3px rgba(90, 122, 155, 0.1)',
          mt: 2,
        }}
      >
        <Typography variant="h6" fontWeight={600} color="#2c3e50" sx={{ mb: 2 }}>
          Complete Your Profile
        </Typography>
        
        <Box sx={{ mb: 3, p: 2, backgroundColor: '#e8f4f8', borderRadius: 2 }}>
          <Typography variant="body2" color="text.secondary">
            <strong>Signed in with Google:</strong>
          </Typography>
          <Typography variant="body2">
            {googleData.name} ({googleData.email})
          </Typography>
        </Box>

        <form onSubmit={handleSubmit}>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Phone Number"
              name="phone"
              value={formData.phone}
              error={!!errors.phone}
              helperText={errors.phone}
              placeholder="Enter your phone number"
              onChange={handleInputChange}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'white',
                  borderRadius: 2,
                }
              }}
            />
          </Box>

          {userType === 'user' ? (
            <Box sx={{ mt: 3 }}>
              <label
                htmlFor="dob"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Date of Birth
              </label>
              <DatePicker
                value={formData.dateOfBirth}
                onChange={handleDateChange}
                maxDate={new Date()}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: !!errors.dateOfBirth,
                    helperText: errors.dateOfBirth,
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
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Please enter your pharmacy location coordinates
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField
                  fullWidth
                  label="Latitude"
                  name="latitude"
                  type="number"
                  value={formData.latitude}
                  error={!!errors.latitude}
                  helperText={errors.latitude || 'e.g., 40.7128'}
                  placeholder="Latitude"
                  onChange={handleInputChange}
                  inputProps={{
                    step: "0.000001",
                    min: -90,
                    max: 90
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                      borderRadius: 2,
                    }
                  }}
                />
                
                <TextField
                  fullWidth
                  label="Longitude"
                  name="longitude"
                  type="number"
                  value={formData.longitude}
                  error={!!errors.longitude}
                  helperText={errors.longitude || 'e.g., -74.0060'}
                  placeholder="Longitude"
                  onChange={handleInputChange}
                  inputProps={{
                    step: "0.000001",
                    min: -180,
                    max: 180
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'white',
                      borderRadius: 2,
                    }
                  }}
                />
              </Box>
              
              <Typography variant="caption" color="text.secondary">
                Tip: You can get coordinates from Google Maps
              </Typography>
            </Box>
          )}

          <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={onBack}
              fullWidth
              sx={{
                py: 1.5,
                borderRadius: 2,
                borderColor: '#5a7a9b',
                color: '#5a7a9b',
                '&:hover': {
                  borderColor: '#2c3e50',
                  backgroundColor: 'rgba(44, 62, 80, 0.04)',
                },
              }}
            >
              Back
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              fullWidth
              sx={{
                py: 1.5,
                borderRadius: 2,
                backgroundColor: '#5a7a9b',
                '&:hover': {
                  backgroundColor: '#2c3e50',
                },
              }}
            >
              {loading ? 'Creating Account...' : 'Complete Signup'}
            </Button>
          </Box>
        </form>
      </Paper>
    </LocalizationProvider>
  );
};


