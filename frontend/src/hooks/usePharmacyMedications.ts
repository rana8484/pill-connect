import { useState, useEffect, useCallback } from 'react';
import { pharmacyMedicationService } from '../api/pharmacymeds';
import { type PharmacyMedication } from '../types/PharmacyMedication';

export const usePharmacyMedications = (pharmacyId: number | undefined) => {
  const [medications, setMedications] = useState<PharmacyMedication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMedications = useCallback(async () => {
    if (!pharmacyId || pharmacyId <= 0) {
      setMedications([]);
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const res = await pharmacyMedicationService.getMedicationsByPharmacyId(pharmacyId);
      setMedications(res.data || []);
    } catch (err) {
      console.error('Error fetching medications:', err);
      setError('Failed to load medications.');
      setMedications([]);
    } finally {
      setLoading(false);
    }
  }, [pharmacyId]);

  const addMedication = useCallback(
    async (data: Omit<PharmacyMedication, 'id' | 'createdAt' | 'pharmacy'>) => {
      if (!pharmacyId) {
        setError('No pharmacy ID available');
        return;
      }
      try {
        await pharmacyMedicationService.addPharmacyMedication({
          ...data,
          pharmacyId,
        });
        await fetchMedications();
      } catch (err) {
        console.error('Error adding medication:', err);
        setError('Failed to add medication.');
      }
    },
    [fetchMedications, pharmacyId]
  );

  const updateMedication = useCallback(
    async (id: number, data: Partial<PharmacyMedication>) => {
      try {
        await pharmacyMedicationService.updatePharmacyMedication(id, data);
        await fetchMedications();
      } catch (err) {
        console.error('Error updating medication:', err);
        setError('Failed to update medication.');
      }
    },
    [fetchMedications]
  );

  const deleteMedication = useCallback(
    async (id: number) => {
      try {
        await pharmacyMedicationService.deletePharmacyMedication(id);
        setMedications(prev => prev.filter(med => med.id !== id));
      } catch (err) {
        console.error('Error deleting medication:', err);
        setError('Failed to delete medication.');
      }
    },
    []
  );

  useEffect(() => {
    fetchMedications();
  }, [fetchMedications]);

  return {
    medications,
    loading,
    error,
    addMedication,
    updateMedication,
    deleteMedication,
    refetch: fetchMedications,
  };
};
