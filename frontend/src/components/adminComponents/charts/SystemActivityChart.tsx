import { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, ComposedChart,
  Bar 
} from 'recharts';
import { Typography, Box, CircularProgress } from '@mui/material';
import { adminApi } from '../../../api/admin';

interface SystemActivity {
  day: string;
  userRegistrations: number;
  pharmacyRegistrations: number;
  donations: number;
}

export function SystemActivityChart() {
  const [data, setData] = useState<SystemActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const activity = await adminApi.getSystemActivity(30);
      
      const weeklyData = [];
      for (let i = 0; i < activity.length; i += 7) {
        const week = activity.slice(i, i + 7);
        const weekSummary = week.reduce((acc: { userRegistrations: any; pharmacyRegistrations: any; donations: any; }, day: { userRegistrations: any; pharmacyRegistrations: any; donations: any; }) => ({
          day: `Week ${Math.floor(i/7) + 1}`,
          userRegistrations: acc.userRegistrations + (day.userRegistrations || 0),
          pharmacyRegistrations: acc.pharmacyRegistrations + (day.pharmacyRegistrations || 0),
          donations: acc.donations + (day.donations || 0)
        }), { day: '', userRegistrations: 0, pharmacyRegistrations: 0, donations: 0 });
        
        if (weekSummary.userRegistrations > 0 || weekSummary.pharmacyRegistrations > 0 || weekSummary.donations > 0) {
          weeklyData.push(weekSummary);
        }
      }
      
      setData(weeklyData);
    } catch (error) {
      console.error('Error loading system activity:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height={300}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 2 }}>
        System Activity (Last 4 Weeks)
      </Typography>
      <ResponsiveContainer width="100%" height={250}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip 
            formatter={(value: any, name: string) => {
              if (name === 'userRegistrations') return [`${value} users`, 'User Registrations'];
              if (name === 'pharmacyRegistrations') return [`${value} pharmacies`, 'Pharmacy Registrations'];
              if (name === 'donations') return [`${value} donations`, 'Donations'];
              return [value, name];
            }}
          />
          <Legend />
          <Bar 
            dataKey="userRegistrations" 
            name="User Registrations" 
            fill="#8884d8" 
            barSize={20}
          />
          <Bar 
            dataKey="pharmacyRegistrations" 
            name="Pharmacy Registrations" 
            fill="#82ca9d" 
            barSize={20}
          />
          <Line 
            type="monotone" 
            dataKey="donations" 
            name="Donations" 
            stroke="#ff7300" 
            strokeWidth={2}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Box>
  );
}