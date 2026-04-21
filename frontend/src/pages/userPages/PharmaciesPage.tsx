import { Box } from '@mui/material';
import { Sidebar } from '../../components/userComponents/Sidebar';
import { PharmaciesMap } from '../../components/userComponents/PharmaciesMap';

export const PharmaciesPage = () => {
  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Sidebar activeItem="pharmacies" />
      <Box sx={{ flexGrow: 1 }}>
        <PharmaciesMap />
      </Box>
    </Box>
  );
};
