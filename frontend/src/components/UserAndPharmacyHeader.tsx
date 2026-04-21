import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { NotificationBell } from './NotificationBell';
import type { RootState } from '../redux/app/store';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  
  return (
    <Box
      sx={{
        backgroundColor: '#f0f4f8',
        borderBottom: '1px solid #d0dae8',
        p: 3,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}
    >
      <Box>
        <Typography variant="h4" fontWeight={700} gutterBottom sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body1" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      
      {user && <NotificationBell />}
    </Box>
  );
}

