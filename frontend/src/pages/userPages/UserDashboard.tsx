import { Box, CircularProgress, Typography } from '@mui/material';
import { Sidebar } from '../../components/userComponents/Sidebar';
import { Header } from '../../components/UserAndPharmacyHeader';
import { MedicationCard } from '../../components/userComponents/MedicationCard';
import { useMedications } from '../../hooks/useMedications';
import { useState } from 'react';
import { AddMedicationPage } from './AddMedicationPage';
import { useSelector } from 'react-redux'; 
import type { RootState } from '../../redux/app/store'; 

export const UserDashboard = () => {
  const { user } = useSelector((state: RootState) => state.auth); 
  const userId = user?.id; 
  
  const { medications, loading, handleDonate, handleRemove, refetch, handleEdit } = useMedications(userId);
  const [showAddForm, setShowAddForm] = useState(false);


  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box
        sx={{
          position: 'sticky', 
          top: 0,
          height: '100vh',
          zIndex: 1000,       
        }}
      >
        <Sidebar
          activeItem="medications"
          onItemClick={(item) => {
            if (item === 'add-medication') setShowAddForm(true);
          }}
        />
      </Box>

      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto',   
        }}
      >
        <Header title="Medication Overview" subtitle=" Manage your medications and track expiry dates"/>
        <Box sx={{ flexGrow: 1, p: 4, backgroundColor: '#fafbfc', overflowY: 'auto' }}>
          {showAddForm && (
            <AddMedicationPage
              onAdd={async () => {
                await refetch();
                setShowAddForm(false);
              }}
            />
          )}

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
              <CircularProgress size={60} />
            </Box>
          ) : medications.length === 0 ? (
            <Typography sx={{ textAlign: "center", mt: 6, color: "#777", fontStyle: "italic" }}>
              No medications available.
            </Typography>
          ) : (
            <Box className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {medications.map((medication) => (
                <div key={medication.id} className="flex justify-center">
                  <MedicationCard
                    medication={medication}
                    onDonate={handleDonate}
                    onRemove={handleRemove}
                    onEdit={handleEdit}
                  />
                </div>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};


