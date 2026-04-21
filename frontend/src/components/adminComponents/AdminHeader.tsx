
import { Box, Typography } from '@mui/material';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function AdminHeader({ title, subtitle }: HeaderProps) {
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
    </Box>
  );
}

