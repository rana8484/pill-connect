import React, { useState } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { verifyOtp } from '../../api/auth';
import { useLocation, useNavigate } from 'react-router-dom';
import { Visibility, VisibilityOff } from '@mui/icons-material';

const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;

const ForgotPasswordVerify = () => {
  const nav = useNavigate();
  const location = useLocation();
  const state = (location.state || {}) as { email?: string; role?: 'user'|'pharmacy' };

  const [email] = useState(state.email || '');
  const [role] = useState<'user'|'pharmacy'>(state.role || 'user');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email) {
      setError('Missing email—start from the request step');
      return;
    }
    if (!/^[0-9]{6}$/.test(otp)) {
      setError('Enter a valid 6-digit OTP');
      return;
    }
    if (!newPassword) {
      setError('Enter new password');
      return;
    }
    if (newPassword !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (!strongPasswordRegex.test(newPassword)) {
      setError('Password must be 8–32 characters and include uppercase, lowercase, number, and special character');
      return;
    }

    setLoading(true);
    try {
      await verifyOtp({ email, role, otp, newPassword });
      setSuccess('Password reset successful. Redirecting to login...');
      setTimeout(() => nav('/login'), 1200);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password. OTP may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper sx={{ p: 4, mt: 8 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Verify OTP & Reset Password</Typography>
        <Typography variant="body2" sx={{ mb: 3 }}>Enter the 6-digit code sent to your email and choose a new password.</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField fullWidth label="Email" value={email} disabled sx={{ mb: 2 }} />
          <TextField
            fullWidth
            label="OTP (6 digits)"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
          <TextField
            fullWidth
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            sx={{ mb: 2 }}
          />

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button type="submit" variant="contained" disabled={loading}>Reset Password</Button>
            <Button variant="outlined" onClick={() => nav('/login')}>Back</Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default ForgotPasswordVerify;
