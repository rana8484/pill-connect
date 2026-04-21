import { useState, type FormEvent } from 'react';
import { Box, Container, Paper, TextField, Select, MenuItem, FormControl, InputLabel, Button, Alert } from '@mui/material';
import { SidebarPharmacy } from '../../components/pharmacyCompnents/SidebarPharmacy';
import { Header } from '../../components/UserAndPharmacyHeader';
import type { PharmacyMedicationFormData, MedicationType } from '../../types/PharmacyMedication';
import { pharmacyMedicationService } from '../../api/pharmacymeds';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/app/store';

const medicationTypes: MedicationType[] = ['Tablet','Capsule','Liquid','Injection','Cream','Inhaler','Other'];

interface AddPharmacyMedicationPageProps {
  onAdd?: () => Promise<void>;
}

export const AddPharmacyMedicationPage = ({ onAdd }: AddPharmacyMedicationPageProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const pharmacyId = user?.id; 
  
  const [formData, setFormData] = useState<PharmacyMedicationFormData>({
    name: '', type: '', dose: '', expiryDate: '', quantity: 1
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleChange = (field: keyof PharmacyMedicationFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pharmacyId) {
      setShowError(true);
      return;
    } 

    setIsSubmitting(true);
    setShowSuccess(false);
    setShowError(false);

    try {
      await pharmacyMedicationService.addPharmacyMedication({
        ...formData,
        pharmacyId: Number(pharmacyId), 
        status: 'available',
      });

      setFormData({ name: '', type: '', dose: '', expiryDate: '', quantity: 1 });
      setShowSuccess(true);

      if (onAdd) await onAdd(); 

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      setShowError(true);
      setTimeout(() => setShowError(false), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f0f4f8' }}>
      <SidebarPharmacy activeItem="add-medication" />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Header title="Add Medication" subtitle="Add a new medication"/>
        <Container maxWidth="md" sx={{ py: 4 }}>
          <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #d0dae8', backgroundColor: 'white' }}>

            {showSuccess && <Alert severity="success" sx={{ mb: 2 }}>Medication added successfully!</Alert>}
            {showError && <Alert severity="error" sx={{ mb: 2 }}>Failed to add medication. Please try again.</Alert>}

            <form onSubmit={handleSubmit}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField
                  label="Medication Name"
                  value={formData.name}
                  onChange={e => handleChange('name', e.target.value)}
                  required
                  fullWidth
                  autoComplete="off"
                />
                <FormControl fullWidth required>
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={formData.type}
                    label="Type"
                    onChange={e => handleChange('type', e.target.value)}
                  >
                    <MenuItem value=""><em>Select type</em></MenuItem>
                    {medicationTypes.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField
                  label="Dose"
                  value={formData.dose}
                  onChange={e => handleChange('dose', e.target.value)}
                  required
                  fullWidth
                />
                <TextField
                  label="Expiry Date"
                  type="date"
                  value={formData.expiryDate}
                  onChange={e => handleChange('expiryDate', e.target.value)}
                  required
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
                <TextField
                  label="Quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={e => handleChange('quantity', parseInt(e.target.value, 10))}
                  required
                  fullWidth
                  inputProps={{ min: 1 }}
                />
                <Button 
                  type="submit" 
                  variant="contained" 
                  disabled={isSubmitting} 
                  sx={{
                    backgroundColor: '#7ba5cc',
                    color: 'white',
                    fontWeight: 500, 
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      backgroundColor: '#5a7a9b'
                    }
                  }} 
                  fullWidth
                >
                  {isSubmitting ? 'Adding...' : 'Add Medication'}
                </Button>
              </Box>
            </form>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
};

