import { Paper, Typography, Box, CircularProgress } from "@mui/material";

interface StatsCardProps {
  label: string;
  value: number | string;
  trend?: number;
  loading?: boolean;
  icon?: React.ReactNode;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
}

export function StatsCard({ 
  label, 
  value, 
  loading = false, 
  icon,
  color = 'primary' 
 }: StatsCardProps) {

  const colorMap = {
    primary: '#3f51b5',
    secondary: '#f50057',
    success: '#4caf50',
    warning: '#ff9800',
    error: '#f44336',
    info: '#2196f3',
  };

  return (
    <Paper
      sx={{
        p: 2,
        flex: "1 1 200px",
        minWidth: 200,
        background: `linear-gradient(135deg, ${colorMap[color]}15, transparent)`,
        borderLeft: `4px solid ${colorMap[color]}`,
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="subtitle2" color="text.secondary">
            {label}
          </Typography>
          {loading ? (
            <CircularProgress size={24} sx={{ mt: 1 }} />
          ) : (
            <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5 }}>
              {value}
            </Typography>
          )}
          
        </Box>
        {icon && (
          <Box
            sx={{
              p: 1,
              borderRadius: '50%',
              backgroundColor: `${colorMap[color]}20`,
            }}
          >
            {icon}
          </Box>
        )}
      </Box>
    </Paper>
  );
}