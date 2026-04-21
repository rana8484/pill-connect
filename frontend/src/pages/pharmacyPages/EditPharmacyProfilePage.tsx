import { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Paper,
  Divider,
  Chip,
  IconButton,
  InputAdornment
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { SidebarPharmacy } from '../../components/pharmacyCompnents/SidebarPharmacy';
import { pharmacyService } from '../../api/pharmacy';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/app/store';
import { Header } from '../../components/UserAndPharmacyHeader';

interface PharmacyProfile {
  id: number;
  name: string;
  email: string;
  phone?: string;
  latitude: number;
  longitude: number;
  password?: string | null; 
}

interface PasswordUpdateData {
  currentPassword: string;
  newPassword: string;
}

export const EditPharmacyProfilePage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const pharmacyId = user?.id;
  
  const [profile, setProfile] = useState<PharmacyProfile | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    latitude: 0,
    longitude: 0,
  });

  const [passwordData, setPasswordData] = useState<PasswordUpdateData>({
    currentPassword: '',
    newPassword: ''
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!pharmacyId) return;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await pharmacyService.getPharmacyById(Number(pharmacyId));
        setProfile(res.data);
        setFormData({
          name: res.data.name,
          email: res.data.email,
          phone: res.data.phone || '',
          latitude: res.data.latitude,
          longitude: res.data.longitude,
        });
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [pharmacyId]);

  const isOAuthPharmacy = profile?.password === null || profile?.password === undefined;

  const handleInputChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (isOAuthPharmacy && (field === 'name' || field === 'email')) {
      return;
    }
    
    let value: string | number = e.target.value;

    if (field === 'latitude' || field === 'longitude') {
      value = parseFloat(value);
    }

    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePasswordChange = (field: keyof PasswordUpdateData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setPasswordData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const togglePasswordSection = () => {
    if (isOAuthPharmacy) {
      setError('Password cannot be changed for Google OAuth pharmacies.');
      return;
    }
    
    setShowPasswordSection(!showPasswordSection);
    if (showPasswordSection) {
      setPasswordData({ currentPassword: '', newPassword: '' });
      setConfirmPassword('');
    }
  };

  const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !pharmacyId) return;

    setLoading(true);
    setError('');
    setSuccess('');

    if (isOAuthPharmacy && showPasswordSection) {
      setError('Password cannot be changed for Google OAuth pharmacies.');
      setLoading(false);
      return;
    }

    if (showPasswordSection && !isOAuthPharmacy) {
      if (!passwordData.currentPassword) {
        setError('Please enter your current password to change your password.');
        setLoading(false);
        return;
      }
      if (passwordData.newPassword !== confirmPassword) {
        setError('New passwords do not match.');
        setLoading(false);
        return;
      }
      if (!strongPasswordRegex.test(passwordData.newPassword)) {
        setError(
          'New password must be 8–32 characters and include uppercase, lowercase, number, and special character.'
        );
        setLoading(false);
        return;
      }
    }

    try {
      const updateData: any = { ...formData };

      if (isOAuthPharmacy) {
        delete updateData.name;
        delete updateData.email;
        updateData.phone = formData.phone;
        updateData.latitude = formData.latitude;
        updateData.longitude = formData.longitude;
      }

      if (showPasswordSection && !isOAuthPharmacy) {
        updateData.currentPassword = passwordData.currentPassword;
        updateData.newPassword = passwordData.newPassword;
      }

      const res = await pharmacyService.updatePharmacy(Number(pharmacyId), updateData);
      setProfile(res.data);
      setSuccess('Profile updated successfully!');

      if (showPasswordSection) {
        setShowPasswordSection(false);
        setPasswordData({ currentPassword: '', newPassword: '' });
        setConfirmPassword('');
      }

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (!profile) return;
    setFormData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone || '',
      latitude: profile.latitude,
      longitude: profile.longitude,
    });
    setShowPasswordSection(false);
    setPasswordData({ currentPassword: '', newPassword: '' });
    setConfirmPassword('');
    setError('');
    setSuccess('');
  };

  if (!profile) {
    return (
      <Box className="flex h-screen items-center justify-center">
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', backgroundColor: '#f0f4f8' }}>
      <SidebarPharmacy activeItem="profile" />
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <Header title="Edit Pharmacy Profile" subtitle= "Update your pharmacy information and security settings" />
        <Box sx={{ p: 5 }}>
          {isOAuthPharmacy && (
            <Alert severity="info" sx={{ mb: 3 }}>
              You signed up with Google OAuth. Only phone number and location can be edited.
            </Alert>
          )}

          <Paper elevation={0} sx={{ maxWidth: 800, p: 4, borderRadius: 3, boxShadow: '0 1px 3px rgba(90, 122, 155, 0.1)' }}>
            {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <Box sx={{ mb: 4 }}>
                <TextField 
                  fullWidth 
                  label="Pharmacy Name" 
                  value={formData.name} 
                  onChange={handleInputChange('name')} 
                  required 
                  sx={{ mb: 3 }}
                  disabled={isOAuthPharmacy || loading}
                  InputProps={{
                    readOnly: isOAuthPharmacy
                  }}
                />
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                  required
                  sx={{ mb: 3 }}
                  disabled={isOAuthPharmacy || loading}
                  InputProps={{
                    readOnly: isOAuthPharmacy,
                    endAdornment: (
                      <InputAdornment position="end">
                        <Chip label="Unique" size="small" sx={{ backgroundColor: '#e8f0f7', color: '#5a7a9b', fontWeight: 500 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField 
                  fullWidth 
                  label="Phone" 
                  type="tel" 
                  value={formData.phone} 
                  onChange={handleInputChange('phone')} 
                  required
                  sx={{ mb: 3 }}
                  disabled={loading}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Chip label="Unique" size="small" sx={{ backgroundColor: '#e8f0f7', color: '#5a7a9b', fontWeight: 500 }} />
                      </InputAdornment>
                    ),
                  }} 
                />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField 
                    fullWidth 
                    label="Latitude" 
                    type="number" 
                    value={formData.latitude} 
                    onChange={handleInputChange('latitude')}
                    disabled={loading}
                  />
                  <TextField 
                    fullWidth 
                    label="Longitude" 
                    type="number" 
                    value={formData.longitude} 
                    onChange={handleInputChange('longitude')}
                    disabled={loading}
                  />
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              {!isOAuthPharmacy && (
                <Box sx={{ backgroundColor: '#f8fafc', border: '1px solid #e8f0f7', borderRadius: 2, p: 3 }}>
                  <Typography variant="h6" fontWeight={600} color="#2c3e50" sx={{ mb: 2 }}>
                    Security Settings
                  </Typography>

                  <Button variant="contained" onClick={togglePasswordSection} sx={{ backgroundColor: '#e8f0f7', color: '#5a7a9b', fontWeight: 500, mb: showPasswordSection ? 2.5 : 0, '&:hover': { backgroundColor: '#d0dae8' }, boxShadow: 'none' }}>
                    {showPasswordSection ? 'Cancel Password Change' : 'Change Password'}
                  </Button>

                  {showPasswordSection && (
                    <Box>
                      <TextField
                        fullWidth
                        label="Current Password"
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange('currentPassword')}
                        required
                        sx={{ mb: 3 }}
                        disabled={loading}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowCurrentPassword(!showCurrentPassword)} edge="end">
                                {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                      <TextField
                        fullWidth
                        label="New Password"
                        type={showNewPassword ? 'text' : 'password'}
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange('newPassword')}
                        required
                        sx={{ mb: 3 }}
                        disabled={loading}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                                {showNewPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                      <TextField
                        fullWidth
                        label="Confirm New Password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        required
                        disabled={loading}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </Box>
                  )}
                </Box>
              )}

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Button type="submit" variant="contained" disabled={loading} sx={{ backgroundColor: '#7ba5cc', color: 'white', fontWeight: 500, px: 4, py: 1.5, '&:hover': { backgroundColor: '#5a7a9b' } }}>
                  Save Changes
                </Button>
                <Button type="button" variant="outlined" onClick={handleCancel} sx={{ borderColor: '#d0dae8', color: '#6b7c93', fontWeight: 500, px: 4, py: 1.5, '&:hover': { backgroundColor: '#f0f4f8', borderColor: '#7ba5cc', color: '#5a7a9b' } }}>
                  Cancel
                </Button>
              </Box>
            </form>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

