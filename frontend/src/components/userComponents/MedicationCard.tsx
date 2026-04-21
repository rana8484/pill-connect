import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from '@mui/material';
import MedicationIcon from "@mui/icons-material/Medication";
import OpacityIcon from "@mui/icons-material/Opacity";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import { type Medication, type ExpiryStatus } from '../../types/UserMedication';
import { getExpiryStatus, formatDate, getExpiryMessage } from '../../utils/dateUtils';
import { medicationService } from '../../api/usermeds';
import { donationRequestService } from '../../api/donationrequests';
import { pharmacyService } from '../../api/pharmacy';

interface MedicationCardProps {
  medication: Medication;
  onDonate: (id: number) => void;
  onRemove: (id: number) => void;
  onEdit?: (id: number, updatedData: Partial<Medication>) => void;
}

const getStatusColor = (status: ExpiryStatus) => {
  const colors = {
    green: { bg: '#e8f5e9', border: '#4caf50', text: '#2e7d32' },
    orange: { bg: '#fff3e0', border: '#ff9800', text: '#e65100' },
    red: { bg: '#ffebee', border: '#f44336', text: '#c62828' },
    grey: { bg: '#f5f5f5', border: '#9e9e9e', text: '#616161' },
  };
  return colors[status];
};

const getTypeIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case "pills": return <MedicationIcon fontSize="small" color="primary" />;
    case "liquid": return <OpacityIcon fontSize="small" color="info" />;
    case "gel": return <Inventory2Icon fontSize="small" color="secondary" />;
    default: return <Inventory2Icon fontSize="small" color="action" />;
  }
};

export const MedicationCard = ({ medication, onRemove, onEdit }: MedicationCardProps) => {
  const [currentMed, setCurrentMed] = useState(medication);

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60 * 1000); 
    return () => clearInterval(interval);
  }, []);

  const expiryStatus = getExpiryStatus(currentMed.expiryDate, now);
  const expiryMessage = getExpiryMessage(currentMed.expiryDate, now);


  const statusColors = getStatusColor(expiryStatus);
  const showDonateButton = expiryStatus === 'green' || expiryStatus === 'orange';

  const [donateOpen, setDonateOpen] = useState(false);
  const [pharmacies, setPharmacies] = useState<{ id: number; name: string }[]>([]);
  const [selectedPharmacy, setSelectedPharmacy] = useState<number | ''>('');

  const handleDonateOpen = async () => {
    setDonateOpen(true);
    try {
      const res = await pharmacyService.getAllPharmacies();
      setPharmacies(res.data);
    } catch (err) {
      console.error('Error fetching pharmacies:', err);
    }
  };

  const handleDonateClose = () => {
    setDonateOpen(false);
    setSelectedPharmacy('');
  };

  const handleDonateSubmit = async () => {
    if (!selectedPharmacy) return alert('Please select a pharmacy.');
    try {
      const userId = Number(localStorage.getItem('userId'));
      await donationRequestService.createRequest({
        userId,
        pharmacyId: selectedPharmacy,
        userMedicationId: currentMed.id,
        status: 'pending',
      });
      await medicationService.updateStatus(currentMed.id, 'available_for_donation');
      setCurrentMed({ ...currentMed, status: 'available_for_donation' });
      alert('Donation request sent successfully!');
      handleDonateClose();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to send donation request.');
    }
  };

  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState({
    type: currentMed.type,
    dose: currentMed.dose,
    quantity: currentMed.quantity,
    expiryDate: formatDate(currentMed.expiryDate),
  });

  const handleEditOpen = () => {
    setEditOpen(true);
    setEditData({
      type: currentMed.type,
      dose: currentMed.dose,
      quantity: currentMed.quantity,
      expiryDate: formatDate(currentMed.expiryDate),
    });
  };
  const handleEditClose = () => setEditOpen(false);

  const handleEditSubmit = async () => {
    try {
      const updated = {
        type: editData.type,
        dose: editData.dose,
        quantity: editData.quantity,
        expiryDate: editData.expiryDate,
      };
      await medicationService.updateMedication(currentMed.id, updated);
      const newMed = { ...currentMed, ...updated };
      setCurrentMed(newMed);
      if (onEdit) onEdit(currentMed.id, updated);
      handleEditClose();
    } catch (err) {
      console.error(err);
      alert('Failed to update medication.');
    }
  };

  return (
    <>
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderLeft: `4px solid ${statusColors.border}`,
          backgroundColor: statusColors.bg,
          transition: 'transform 0.2s, box-shadow 0.2s',
          '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 },
        }}
      >
        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
            <Box display="flex" alignItems="center" gap={1}>
              <Box sx={{ color: statusColors.text }}>{getTypeIcon(currentMed.type)}</Box>
              <Typography variant="h6" component="h3" sx={{ fontWeight: 600, color: statusColors.text }}>
                {currentMed.name}
              </Typography>
            </Box>
            <Chip
              label={currentMed.type.toUpperCase()}
              size="small"
              sx={{ backgroundColor: statusColors.border, color: 'white', fontWeight: 500, fontSize: '0.7rem' }}
            />
          </Box>

          <Box display="flex" flexDirection="column" gap={1}>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Dose:</Typography>
              <Typography variant="body2" fontWeight={500}>{currentMed.dose}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Quantity:</Typography>
              <Typography variant="body2" fontWeight={500}>{currentMed.quantity}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">Expiry Date:</Typography>
              <Typography variant="body2" fontWeight={500}>{formatDate(currentMed.expiryDate)}</Typography>
            </Box>
            <Box sx={{ mt: 1, p: 1, backgroundColor: 'white', borderRadius: 1, border: `1px solid ${statusColors.border}` }}>
              <Typography variant="body2" fontWeight={600} textAlign="center" sx={{ color: statusColors.text }}>
                {expiryMessage}
              </Typography>
            </Box>
          </Box>

          <Box display="flex" gap={1} mt="auto">
            <Button
              variant="contained"
              fullWidth
              onClick={handleEditOpen}
              sx={{ backgroundColor: statusColors.border, '&:hover': { backgroundColor: statusColors.text } }}
            >
              Edit
            </Button>
            {showDonateButton && (
              <Button
                variant="contained"
                fullWidth
                onClick={handleDonateOpen}
                sx={{ backgroundColor: statusColors.border, '&:hover': { backgroundColor: statusColors.text } }}
              >
                Donate
              </Button>
            )}
            <Button
              variant="outlined"
              fullWidth
              onClick={() => onRemove(currentMed.id)}
              sx={{ borderColor: statusColors.border, color: statusColors.text, '&:hover': { borderColor: statusColors.text, backgroundColor: 'rgba(0,0,0,0.05)' } }}
            >
              Remove
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Dialog open={donateOpen} onClose={handleDonateClose}>
        <DialogTitle>Request Donation</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Select Pharmacy</InputLabel>
            <Select
              value={selectedPharmacy}
              onChange={(e) => setSelectedPharmacy(e.target.value as number)}
              label="Select Pharmacy"
            >
              {pharmacies.map((pharmacy) => (
                <MenuItem key={pharmacy.id} value={pharmacy.id}>{pharmacy.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDonateClose}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleDonateSubmit}
            disabled={currentMed.status === 'available_for_donation' || currentMed.status === 'donated'}
          >
            {currentMed.status === 'available_for_donation' ? 'Available for Donation' : currentMed.status === 'donated' ? 'Donated' : 'Request Donation'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editOpen} onClose={handleEditClose}>
        <DialogTitle>Edit Medication</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="Dose"
            value={editData.dose}
            onChange={(e) => setEditData({ ...editData, dose: e.target.value })}
          />
          <TextField
            label="Quantity"
            type="number"
            value={editData.quantity}
            onChange={(e) => setEditData({ ...editData, quantity: Number(e.target.value) })}
          />
          <TextField
            label="Expiry Date"
            type="date"
            value={editData.expiryDate}
            onChange={(e) => setEditData({ ...editData, expiryDate: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose}>Cancel</Button>
          <Button variant="contained" onClick={handleEditSubmit}>Save</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};



