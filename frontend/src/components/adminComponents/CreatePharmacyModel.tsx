import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, Alert, Typography,
  Divider, Chip, InputAdornment
} from "@mui/material";
import { useState } from "react";
import { adminApi } from "../../api/admin";

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;

const phoneRegex = /^\+?[0-9]{8,15}$/;

const emailRegex = /\S+@\S+\.\S+/;

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  latitude?: string;
  longitude?: string;
  password?: string;
}

interface CreatePharmacyModalProps {
  open: boolean;
  handleClose: (shouldRefresh?: boolean) => void;
}

export function CreatePharmacyModal({ open, handleClose }: CreatePharmacyModalProps) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    latitude: 33.8938,
    longitude: 35.5018, 
    password: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [backendError, setBackendError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    const parsedValue = ['latitude', 'longitude'].includes(name) ? parseFloat(value) : value;
    
    setForm(prev => ({ ...prev, [name]: parsedValue }));
    
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    if (backendError) setBackendError("");
    if (success) setSuccess("");
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Pharmacy name is required";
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

    if (form.latitude < -90 || form.latitude > 90) {
      newErrors.latitude = "Latitude must be between -90 and 90";
    }

    if (form.longitude < -180 || form.longitude > 180) {
      newErrors.longitude = "Longitude must be between -180 and 180";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (!strongPasswordRegex.test(form.password)) {
      newErrors.password = "Password must be 8-32 characters with uppercase, lowercase, number, and special character";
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
      await adminApi.createPharmacy(form);
      
      setSuccess("Pharmacy created successfully!");
      
      setForm({
        name: "",
        email: "",
        phone: "",
        latitude: 33.8938,
        longitude: 35.5018,
        password: "",
      });
      
      setTimeout(() => {
        handleClose(true);
      }, 2000);
      
    } catch (error: any) {
      console.error("Create pharmacy error:", error);
      setBackendError(error.message || "Failed to create pharmacy");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm({
      name: "",
      email: "",
      phone: "",
      latitude: 33.8938,
      longitude: 35.5018,
      password: "",
    });
    setErrors({});
    setBackendError("");
    setSuccess("");
    handleClose(false);
  };

  return (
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
          Register New Pharmacy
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
              Pharmacy Information
            </Typography>

            <TextField
              fullWidth
              label="Pharmacy Name *"
              value={form.name}
              onChange={handleChange}
              name="name"
              required
              sx={{ mb: 3 }}
              error={!!errors.name}
              helperText={errors.name}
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

            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 2.5,
                mt: 3
              }}
            >
              <Box sx={{ flex: '1 1 100%', '@media (min-width:900px)': { flex: '1 1 48%' } }}>
                <TextField
                  fullWidth
                  label="Latitude *"
                  type="number"
                  value={form.latitude}
                  onChange={handleChange}
                  name="latitude"
                  required
                  error={!!errors.latitude}
                  helperText={errors.latitude || "Between -90 and 90"}
                  disabled={loading}
                  inputProps={{
                    step: "0.000001",
                    min: -90,
                    max: 90
                  }}
                />
              </Box>

              <Box sx={{ flex: '1 1 100%', '@media (min-width:900px)': { flex: '1 1 48%' } }}>
                <TextField
                  fullWidth
                  label="Longitude *"
                  type="number"
                  value={form.longitude}
                  onChange={handleChange}
                  name="longitude"
                  required
                  error={!!errors.longitude}
                  helperText={errors.longitude || "Between -180 and 180"}
                  disabled={loading}
                  inputProps={{
                    step: "0.000001",
                    min: -180,
                    max: 180
                  }}
                />
              </Box>
            </Box>

            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              Default coordinates set to Beirut, Lebanon. You can change them to the pharmacy's actual location.
            </Typography>
          </Box>

          {/* Account Security Section */}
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
          {loading ? "Creating..." : "Create Pharmacy"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}