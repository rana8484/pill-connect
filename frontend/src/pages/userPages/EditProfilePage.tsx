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
  InputAdornment} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { Sidebar } from '../../components/userComponents/Sidebar';
import { userService } from '../../api/user';
import { type UserProfile, type UpdateUserData, type PasswordUpdateData } from '../../types/User';
import { Header } from '../../components/UserAndPharmacyHeader';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/app/store';

export const EditProfilePage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState<UpdateUserData>({
    fullName: '',
    email: '',
    phone: ''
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
    if (!user?.id) return;

    const fetchUser = async () => {
      const res = await userService.getUserById(Number(user.id));
      setUserData(res.data);
      setFormData({
        fullName: res.data.fullName,
        email: res.data.email,
        phone: res.data.phone
      });
    };

    fetchUser();
  }, [user?.id]);

  const isOAuthUser = userData?.password === null || userData?.password === undefined;

  const handleInputChange = (field: keyof UpdateUserData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (isOAuthUser && (field === 'fullName' || field === 'email')) {
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const handlePasswordChange = (field: keyof PasswordUpdateData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!userData || !user?.id) return;

    if (isOAuthUser && showPasswordSection) {
      setError('Password cannot be changed for Google OAuth users.');
      return;
    }

    if (showPasswordSection && !isOAuthUser) {
      if (!passwordData.currentPassword) {
        setError('Please enter your current password to change your password.');
        return;
      }
      if (passwordData.newPassword !== confirmPassword) {
        setError('New passwords do not match.');
        return;
      }
      if (!strongPasswordRegex.test(passwordData.newPassword)) {
        setError(
          'New password must be 8–32 characters and include uppercase, lowercase, number, and special character.'
        );
        return;
      }
    }

    setLoading(true);

    try {
      const updateData: any = { ...formData };

      if (isOAuthUser) {
        delete updateData.fullName;
        delete updateData.email;
        updateData.phone = formData.phone;
      }

      if (showPasswordSection && !isOAuthUser && passwordData.currentPassword && passwordData.newPassword) {
        updateData.currentPassword = passwordData.currentPassword;
        updateData.newPassword = passwordData.newPassword;
      }

      const response = await userService.updateUser(userData.id, updateData);

      const updatedUser = response.data;
      setUserData(updatedUser);

      setSuccess('Profile updated successfully!');

      if (showPasswordSection) {
        setShowPasswordSection(false);
        setPasswordData({ currentPassword: '', newPassword: '' });
        setConfirmPassword('');
      }

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (userData) {
      setFormData({
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone
      });
    }

    if (showPasswordSection) {
      setShowPasswordSection(false);
      setPasswordData({ currentPassword: '', newPassword: '' });
      setConfirmPassword('');
    }

    setError('');
    setSuccess('');
  };

  const togglePasswordSection = () => {
    if (isOAuthUser) {
      setError('Password cannot be changed for Google OAuth users.');
      return;
    }
    
    setShowPasswordSection(!showPasswordSection);
    if (showPasswordSection) {
      setPasswordData({ currentPassword: '', newPassword: '' });
      setConfirmPassword('');
    }
  };

  if (!userData) {
    return (
      <Box className="flex h-screen items-center justify-center">
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', backgroundColor: '#f0f4f8' }}>
      <Sidebar activeItem="profile" />

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <Header title="EditProfile" subtitle= "Update your information and security settings" />
        <Box sx={{ p: 5 }}>
          {isOAuthUser && (
            <Alert severity="info" sx={{ mb: 3 }}>
              You signed up with Google OAuth. Only your phone number can be edited.
            </Alert>
          )}

          <Paper
            elevation={0}
            sx={{
              maxWidth: 800,
              p: 4,
              borderRadius: 3,
              boxShadow: '0 1px 3px rgba(90, 122, 155, 0.1)'
            }}
          >
            {success && (
              <Alert severity="success" sx={{ mb: 3 }}>
                {success}
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Box sx={{ mb: 4 }}>
                <Typography
                  variant="h6"
                  fontWeight={600}
                  color="#2c3e50"
                  sx={{ mb: 2.5, pb: 1.5, borderBottom: '1px solid #e8f0f7' }}
                >
                  Personal Information
                </Typography>

                <TextField
                  fullWidth
                  label="Full Name"
                  value={formData.fullName}
                  onChange={handleInputChange('fullName')}
                  required
                  sx={{ mb: 3 }}
                  disabled={isOAuthUser || loading}
                  InputProps={{
                    readOnly: isOAuthUser
                  }}
                />

                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 2.5, 
                  }}
                >
                  <Box sx={{ flex: '1 1 100%', '@media (min-width:900px)': { flex: '1 1 48%' } }}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange('email')}
                      required
                      sx={{ mb: 3 }}
                      disabled={isOAuthUser || loading}
                      InputProps={{
                        readOnly: isOAuthUser,
                        endAdornment: (
                          <InputAdornment position="end">
                            <Chip
                              label="Unique"
                              size="small"
                              sx={{
                                backgroundColor: '#e8f0f7',
                                color: '#5a7a9b',
                                fontWeight: 500,
                              }}
                            />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Box>

                  <Box sx={{ flex: '1 1 100%', '@media (min-width:900px)': { flex: '1 1 48%' } }}>
                    <TextField
                      fullWidth
                      label="Phone Number"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange('phone')}
                      required
                      sx={{ mb: 3 }}
                      disabled={loading}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <Chip
                              label="Unique"
                              size="small"
                              sx={{
                                backgroundColor: '#e8f0f7',
                                color: '#5a7a9b',
                                fontWeight: 500,
                              }}
                            />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Box>
                </Box>

                <TextField
                  fullWidth
                  label="Date of Birth"
                  type="date"
                  value={userData.dateOfBirth}
                  disabled
                  sx={{ mt: 3 }}
                  InputLabelProps={{
                    shrink: true
                  }}
                />
              </Box>

              {!isOAuthUser && (
                <Box
                  sx={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e8f0f7',
                    borderRadius: 2,
                    p: 3
                  }}
                >
                  <Typography
                    variant="h6"
                    fontWeight={600}
                    color="#2c3e50"
                    sx={{ mb: 2 }}
                  >
                    Security Settings
                  </Typography>

                  <Button
                    variant="contained"
                    onClick={togglePasswordSection}
                    sx={{
                      backgroundColor: '#e8f0f7',
                      color: '#5a7a9b',
                      fontWeight: 500,
                      mb: showPasswordSection ? 2.5 : 0,
                      '&:hover': {
                        backgroundColor: '#d0dae8'
                      },
                      boxShadow: 'none'
                    }}
                    disabled={loading}
                  >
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
                              <IconButton
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                edge="end"
                              >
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
                              <IconButton
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                edge="end"
                              >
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
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        disabled={loading}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                edge="end"
                              >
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
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{
                    backgroundColor: '#7ba5cc',
                    color: 'white',
                    fontWeight: 500,
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      backgroundColor: '#5a7a9b'
                    }
                  }}
                >
                  Save Changes
                </Button>

                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleCancel}
                  sx={{
                    borderColor: '#d0dae8',
                    color: '#6b7c93',
                    fontWeight: 500,
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      backgroundColor: '#f0f4f8',
                      borderColor: '#7ba5cc',
                      color: '#5a7a9b'
                    }
                  }}
                >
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

