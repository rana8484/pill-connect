import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, Alert, Typography,
  IconButton, InputAdornment, Divider, Chip
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useState, useEffect } from "react";
import { adminApi } from "../../api/admin";
import { Visibility, VisibilityOff } from "@mui/icons-material";

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;
const phoneRegex = /^\+?[0-9]{8,15}$/;
const emailRegex = /\S+@\S+\.\S+/;

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export function EditUserModal({ user, handleClose }: any) {
  const isOAuthUser = !user.password || user.password === null || user.password === '';
  
  const [form, setForm] = useState({
    fullName: user.fullName || "",
    email: user.email || "",
    phone: user.phone || "",
    dateOfBirth: user.dateOfBirth || "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [changePassword, setChangePassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [backendError, setBackendError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOAuthUser) {
      setBackendError("");
    }
  }, [isOAuthUser]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    
    if (isOAuthUser && (name === 'fullName' || name === 'email')) {
      return;
    }
    
    setForm({ ...form, [name]: value });
    
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    if (backendError) setBackendError("");
    if (success) setSuccess("");
  };

  const handleDateChange = (date: Date | null) => {
    setForm(prev => ({
      ...prev,
      dateOfBirth: date ? date.toISOString().split('T')[0] : ''
    }));
  };

  const handlePasswordChange = (e: any) => {
    const { name, value } = e.target;
    
    if (isOAuthUser) {
      return;
    }
    
    setPasswordData({ ...passwordData, [name]: value });
    
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isOAuthUser) {
      return;
    }
    
    setPasswordData({ ...passwordData, confirmPassword: e.target.value });
    if (errors.confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(form.phone)) {
      newErrors.phone = "Phone must be 8-15 digits (optional + at start)";
    }

    if (changePassword && !isOAuthUser) {
      if (!passwordData.currentPassword) {
        newErrors.currentPassword = "Current password is required";
      }

      if (!passwordData.newPassword) {
        newErrors.newPassword = "New password is required";
      } else if (!strongPasswordRegex.test(passwordData.newPassword)) {
        newErrors.newPassword = "Password must be 8-32 characters with uppercase, lowercase, number, and special character";
      }

      if (!passwordData.confirmPassword) {
        newErrors.confirmPassword = "Please confirm your new password";
      } else if (passwordData.newPassword !== passwordData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async () => {
  if (!validateForm()) return;

  setLoading(true);
  setBackendError("");
  setSuccess("");

  try {
    const updateData: any = {};

    if (!isOAuthUser) {
      updateData.fullName = form.fullName;
      updateData.email = form.email;
    }
    
    updateData.phone = form.phone;
    updateData.dateOfBirth = form.dateOfBirth;

    if (changePassword && !isOAuthUser) {
      updateData.currentPassword = passwordData.currentPassword;
      updateData.newPassword = passwordData.newPassword;
    }

    await adminApi.updateUser(user.id, updateData);
    
    setSuccess("User updated successfully!");
    
    if (changePassword && !isOAuthUser) {
      setChangePassword(false);
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }

    setTimeout(() => {
      handleClose();
    }, 2000);
  } catch (error: any) {
    console.error("Update user error:", error);
    setBackendError(error.message || "Failed to update user");
  } finally {
    setLoading(false);
  }
};

  const handleCancel = () => {
    if (changePassword) {
      setChangePassword(false);
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }
    setErrors({});
    setBackendError("");
    setSuccess("");
    handleClose();
  };

  const togglePasswordSection = () => {
    if (isOAuthUser) {
      setBackendError("Password cannot be changed for Google OAuth users.");
      return;
    }
    
    setChangePassword(!changePassword);
    if (changePassword) {
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog 
        open={true} 
        onClose={handleCancel} 
        fullWidth 
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 1px 3px rgba(90, 122, 155, 0.1)'
          }
        }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600} color="#2c3e50">
            Edit User: {user.fullName}
            {isOAuthUser && (
              <Chip 
                label="Google OAuth" 
                size="small" 
                color="warning" 
                sx={{ ml: 2, fontSize: '0.7rem' }}
              />
            )}
          </Typography>
        </DialogTitle>

        <DialogContent dividers>
          {isOAuthUser && (
            <Alert severity="info" sx={{ mb: 3 }}>
              This user signed up with Google OAuth. Only phone number and date of birth can be edited.
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {success}
            </Alert>
          )}

          {backendError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {backendError}
            </Alert>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}>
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
                value={form.fullName}
                onChange={handleChange}
                name="fullName"
                required
                sx={{ mb: 3 }}
                error={!!errors.fullName}
                helperText={errors.fullName}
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
                    value={form.email}
                    onChange={handleChange}
                    name="email"
                    required
                    error={!!errors.email}
                    helperText={errors.email}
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
                    value={form.phone}
                    onChange={handleChange}
                    name="phone"
                    required
                    error={!!errors.phone}
                    helperText={errors.phone}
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
                    placeholder="e.g., +96170123456"
                  />
                </Box>
              </Box>

              <Box sx={{ flex: '1 1 100%', '@media (min-width:900px)': { flex: '1 1 48%' }, mt: 3 }}>
                <DatePicker
                  label="Date of Birth"
                  value={form.dateOfBirth ? new Date(form.dateOfBirth) : null}
                  onChange={handleDateChange}
                  maxDate={new Date()}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      disabled: loading,
                    },
                  }}
                />
              </Box>

              <Box sx={{ mt: 3, p: 2, backgroundColor: '#f8fafc', borderRadius: 1, border: '1px solid #e8f0f7' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  User Role
                </Typography>
                <Chip
                  label={user.role?.toUpperCase() || 'USER'}
                  color={user.role === 'admin' ? 'error' : 'primary'}
                  sx={{ fontWeight: 600 }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  User role cannot be changed. To change role, delete and recreate the user.
                </Typography>
              </Box>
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
                    mb: changePassword ? 2.5 : 0,
                    '&:hover': {
                      backgroundColor: '#d0dae8'
                    },
                    boxShadow: 'none'
                  }}
                  disabled={loading}
                >
                  {changePassword ? 'Cancel Password Change' : 'Change Password'}
                </Button>

                {changePassword && (
                  <Box>
                    <TextField
                      fullWidth
                      label="Current Password"
                      type={showPasswords.current ? 'text' : 'password'}
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      name="currentPassword"
                      required
                      sx={{ mb: 3 }}
                      error={!!errors.currentPassword}
                      helperText={errors.currentPassword}
                      disabled={loading}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                              edge="end"
                            >
                              {showPasswords.current ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />

                    <TextField
                      fullWidth
                      label="New Password"
                      type={showPasswords.new ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      name="newPassword"
                      required
                      sx={{ mb: 3 }}
                      error={!!errors.newPassword}
                      helperText={errors.newPassword}
                      disabled={loading}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                              edge="end"
                            >
                              {showPasswords.new ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Confirm New Password"
                      type={showPasswords.confirm ? 'text' : 'password'}
                      value={passwordData.confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      required
                      error={!!errors.confirmPassword}
                      helperText={errors.confirmPassword}
                      disabled={loading}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                              edge="end"
                            >
                              {showPasswords.confirm ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </DialogContent>

        <Divider sx={{ my: 1 }} />

        <DialogActions sx={{ p: 3 }}>
          <Button
            type="button"
            variant="outlined"
            onClick={handleCancel}
            disabled={loading}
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
          
          <Button
            type="button"
            variant="contained"
            onClick={handleSubmit}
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
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
}