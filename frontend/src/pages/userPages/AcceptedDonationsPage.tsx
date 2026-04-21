import { useEffect, useState, useCallback } from 'react'; 
import { Box, Typography, Card, CardContent, Button, CircularProgress } from '@mui/material';
import { Sidebar } from '../../components/userComponents/Sidebar';
import { Header } from '../../components/UserAndPharmacyHeader';
import { medicationService } from '../../api/usermeds';
import { donationRequestService } from '../../api/donationrequests';
import { formatDate } from '../../utils/dateUtils';
import { type UserMedicationWithRequest } from '../../types/DonationRequest';
import type { RootState } from '../../redux/app/store';
import { useSelector } from 'react-redux';

export const AcceptedDonationsPage = () => {
  const [medications, setMedications] = useState<UserMedicationWithRequest[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { user } = useSelector((state: RootState) => state.auth);

  const fetchAcceptedDonations = useCallback(async () => {
    setLoading(true);
    try {
      const userId = user?.id;
      
      if (!userId) {
        console.error("User ID is undefined");
        setMedications([]);
        return;
      }
      
      const res = await donationRequestService.getNewlyAcceptedByUser(userId);
      setMedications(res.data);
    } catch (err) {
      console.error('Error fetching accepted donations:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]); 

  useEffect(() => {
    if (user?.id) { 
      fetchAcceptedDonations();
    }
  }, [user?.id, fetchAcceptedDonations]); 

  const handleConfirm = async (med: UserMedicationWithRequest) => {
    try {
      await medicationService.updateStatus(med.userMedId, 'donated');
      setMedications(prev => prev.filter(m => m.userMedId !== med.userMedId));
    } catch (err) {
      console.error('Error confirming donation:', err);
    }
  };

  const handleCancel = async (med: UserMedicationWithRequest) => {
    try {
      await donationRequestService.updateStatus(med.donationRequestId, 'cancelled'); 
      await medicationService.updateStatus(med.userMedId, 'active');
      setMedications(prev => prev.filter(m => m.userMedId !== med.userMedId));
    } catch (err) {
      console.error('Error cancelling donation:', err);
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#fafbfc' }}>
      <Sidebar activeItem="accepted-donations" />

      <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <Header title="Accepted For Donation" subtitle="Your accepted donation requests"/>

        <Box sx={{ flexGrow: 1, p: 4, overflowY: 'auto' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <CircularProgress size={60} />
            </Box>
          ) : medications.length === 0 ? (
            <Typography sx={{ mt: 4, textAlign: 'center' }}>
              No accepted donations yet.
            </Typography>
          ) : (
            <Box sx={{ display: 'grid', gap: 3 }}>
              {medications.map((med) => (
                <Card key={med.userMedId} sx={{ p: 2, borderLeft: '4px solid #4caf50' }}>
                  <CardContent>
                    <Typography variant="h6">{med.name}</Typography>
                    <Typography>Type: {med.type}</Typography>
                    <Typography>Dose: {med.dose}</Typography>
                    <Typography>Quantity: {med.quantity}</Typography>
                    <Typography>Expiry: {formatDate(med.expiryDate)}</Typography>
                    <Typography sx={{ mt: 1, fontWeight: 600 }}>
                      The donation request for this medication has been accepted by the pharmacy.
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                      <Button
                        variant="contained"
                        color="success"
                        onClick={() => handleConfirm(med)}
                      >
                        Confirm
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleCancel(med)}
                      >
                        Cancel
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};


