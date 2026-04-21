import React, { useState } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, Alert } from '@mui/material';
import { forgotPassword } from '../../api/auth';
import { useNavigate } from 'react-router-dom';
import { RoleSelector } from '../../components/loginComponents/RoleSelector';

const ForgotPasswordRequest = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'user' | 'pharmacy'>('user');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Email is invalid');
      return;
    }

    setLoading(true);
    try {
      await forgotPassword({ email, role });
      setSuccess('If that email exists, an OTP was sent. Check your email (or server logs during dev).');
      setTimeout(() => {
        navigate('/forgot-password/verify', { state: { email, role } });
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper sx={{ p: 4, mt: 8 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Forgot Password</Typography>
        <Typography variant="body2" sx={{ mb: 3 }}>Enter your account email to receive a 6-digit OTP.</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <form onSubmit={handleSubmit}>
          <Box sx={{ mb: 2 }}>
            <TextField
              fullWidth
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <RoleSelector value={role} onChange={(e: any) => setRole(e.target.value)} />
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button type="submit" variant="contained" disabled={loading}>Send OTP</Button>
            <Button variant="outlined" onClick={() => navigate('/login')}>Back to Login</Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default ForgotPasswordRequest;
