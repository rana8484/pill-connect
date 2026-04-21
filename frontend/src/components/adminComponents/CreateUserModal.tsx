import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, MenuItem, Box, Alert, Typography,
  Divider, Chip, InputAdornment
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useState } from "react";
import { adminApi } from "../../api/admin";

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;
const phoneRegex = /^\+?[0-9]{8,15}$/;
const emailRegex = /\S+@\S+\.\S+/;

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  dateOfBirth?: string;
  role?: string;
}

interface CreateUserModalProps {
  open: boolean;
  handleClose: (shouldRefresh?: boolean) => void;
}

export function CreateUserModal({ open, handleClose }: CreateUserModalProps) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    password: "",
    role: "user",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [backendError, setBackendError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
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
    
    if (errors.dateOfBirth) {
      setErrors(prev => ({ ...prev, dateOfBirth: undefined }));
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

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (!strongPasswordRegex.test(form.password)) {
      newErrors.password = "Password must be 8-32 characters with uppercase, lowercase, number, and special character";
    }

    if (!form.role) {
      newErrors.role = "Role is required";
    } else if (!['user', 'admin'].includes(form.role)) {
      newErrors.role = "Role must be either 'user' or 'admin'";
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
      await adminApi.createUser(form);
      
      setSuccess("User created successfully!");
      
      setForm({
        fullName: "",
        email: "",
        phone: "",
        dateOfBirth: "",
        password: "",
        role: "user",
      });
      
      setTimeout(() => {
        handleClose(true);
      }, 2000);
      
    } catch (error: any) {
      console.error("Create user error:", error);
      setBackendError(error.message || "Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm({
      fullName: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      password: "",
      role: "user",
    });
    setErrors({});
    setBackendError("");
    setSuccess("");
    handleClose(false);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog 
        open={open} 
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
            Create New User
          </Typography>
        </DialogTitle>

        <DialogContent dividers>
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
                label="Full Name *"
                value={form.fullName}
                onChange={handleChange}
                name="fullName"
                required
                sx={{ mb: 3 }}
                error={!!errors.fullName}
                helperText={errors.fullName}
                disabled={loading}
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
                    label="Email Address *"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    name="email"
                    required
                    error={!!errors.email}
                    helperText={errors.email}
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

                <Box sx={{ flex: '1 1 100%', '@media (min-width:900px)': { flex: '1 1 48%' } }}>
                  <TextField
                    fullWidth
                    label="Phone Number *"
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
            </Box>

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
                Account Security
              </Typography>

              <Box>
                <TextField
                  fullWidth
                  label="Password *"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  name="password"
                  required
                  sx={{ mb: 3 }}
                  error={!!errors.password}
                  helperText={errors.password}
                  disabled={loading}
                />
              </Box>

              <Box sx={{ flex: '1 1 100%', '@media (min-width:900px)': { flex: '1 1 48%' } }}>
                <TextField
                  fullWidth
                  select
                  label="Role *"
                  value={form.role}
                  onChange={handleChange}
                  name="role"
                  required
                  error={!!errors.role}
                  helperText={errors.role}
                  disabled={loading}
                  SelectProps={{
                    native: true,
                  }}
                >
                  <option value="user">Regular User</option>
                  <option value="admin">Administrator</option>
                </TextField>
              </Box>
            </Box>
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
            {loading ? "Creating..." : "Create User"}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
}