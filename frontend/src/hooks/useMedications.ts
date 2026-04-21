import { useState, useEffect } from 'react';
import { type UserMedication, type MedicationStatus } from '../types/UserMedication';
import { medicationService } from '../api/usermeds';

export const useMedications = (userId?: number) => {
  const [medications, setMedications] = useState<UserMedication[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMedications = async () => {
    setLoading(true);
    try {
      
      if (!userId) {
        console.error('User ID not found. Please log in first.');
        setMedications([]);
        return;
      }

      const res = await medicationService.getActiveAndAvailableByUser(Number(userId));
      setMedications(res.data);

    } catch (err) {
      console.error('Error fetching user medications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchMedications();
    }
  }, [userId]); 

  const handleDonate = async (id: number) => {
    try {
      await medicationService.donateMedication(id);
      setMedications((prev) =>
        prev.map((med) =>
          med.id === id ? { ...med, status: 'available_for_donation' as MedicationStatus } : med
        )
      );
    } catch (err) {
      console.error('Failed to donate medication:', err);
    }
  };

  const handleRemove = async (id: number) => {
    try {
      await medicationService.deleteMedication(id);
      setMedications((prev) => prev.filter((med) => med.id !== id));
    } catch (err) {
      console.error('Failed to remove medication:', err);
    }
  };

  const handleEdit = (id: number, updatedData: Partial<UserMedication>) => {
    setMedications((prev) =>
      prev.map((med) => (med.id === id ? { ...med, ...updatedData } : med))
    );
  };

  return {
    medications,
    loading,
    handleDonate, 
    handleRemove,
    refetch: fetchMedications,
    handleEdit,
  };
};

