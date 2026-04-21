import { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { Typography, Box, CircularProgress } from '@mui/material';
import { adminApi } from '../../../api/admin';

interface TopMedication {
  name: string;
  donationCount: number;
  totalQuantity: number;
}

export function TopMedicationsChart() {
  const [data, setData] = useState<TopMedication[]>([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const medications = await adminApi.getTopMedications(5);
      setData(medications);
    } catch (error) {
      console.error('Error loading top medications:', error);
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
        Most Donated Medications
      </Typography>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis type="number" />
          <YAxis 
            type="category" 
            dataKey="name" 
            width={80}
            tick={{ fontSize: 12 }}
          />
          <Tooltip 
            formatter={(value: any, name: string) => {
              if (name === 'donationCount') return [`${value} donations`, 'Total Donations'];
              if (name === 'totalQuantity') return [`${value} units`, 'Total Quantity'];
              return [value, name];
            }}
          />
          <Legend />
          <Bar 
            dataKey="donationCount" 
            name="Total Donations"
            fill="#8884d8"
            radius={[0, 4, 4, 0]}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}