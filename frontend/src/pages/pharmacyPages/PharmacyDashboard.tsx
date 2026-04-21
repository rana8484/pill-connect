import { Box, Typography, CircularProgress } from "@mui/material";
import { SidebarPharmacy } from "../../components/pharmacyCompnents/SidebarPharmacy";
import { Header } from '../../components/UserAndPharmacyHeader';
import { PharmacyMedicationCard } from "../../components/pharmacyCompnents/PharmacyMedicationCard";
import { usePharmacyMedications } from "../../hooks/usePharmacyMedications";
import { AddPharmacyMedicationPage } from "./AddPharmacyMedicationPage"; 
import { type PharmacyMedication } from "../../types/PharmacyMedication";
import { useEffect, useState } from "react";
import { pharmacyMedicationService } from "../../api/pharmacymeds";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/app/store";

export const PharmacyDashboard = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const pharmacyId = user?.id; 

  const { medications, loading, deleteMedication, updateMedication, refetch } =
    usePharmacyMedications(pharmacyId || 0);

  useEffect(() => {
    if (pharmacyId) {
      const autoExpire = async () => {
        try {
          await pharmacyMedicationService.autoExpireMeds(pharmacyId);
          await refetch(); 
        } catch (err) {
          console.error('Auto-expire failed:', err);
        }
      };
      autoExpire();
    }
  }, [pharmacyId, refetch]);

  const handleAddClick = () => {
    setShowAddForm(true);
  };

  const handleAddComplete = async () => {
    await refetch();
    setShowAddForm(false);
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Box
        sx={{
          position: "sticky",
          top: 0,
          height: "100vh",
          flexShrink: 0,
        }}
      >
        <SidebarPharmacy
          activeItem="dashboard" 
          onItemClick={(item) => {
            if (item === "add-medication") handleAddClick();
          }}
        />
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
        <Header title="Medication Overview" subtitle="Manage dispensing of donated medications" />

        <Box sx={{ flexGrow: 1, p: 4, backgroundColor: "#fafbfc", overflowY: "auto" }}>
          {showAddForm ? (
            <AddPharmacyMedicationPage onAdd={handleAddComplete} />
          ) : (
            <>
              {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
                  <CircularProgress size={60} />
                </Box>
              ) : medications.length === 0 ? (
                <Typography sx={{ textAlign: "center", mt: 6, color: "#777", fontStyle: "italic" }}>
                  No medications available.
                </Typography>
              ) : (
                <Box className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {medications.map((m: PharmacyMedication) => (
                    <div key={m.id} className="flex justify-center">
                      <PharmacyMedicationCard
                        medication={m}
                        onDelete={deleteMedication}
                        onEdit={updateMedication}
                      />
                    </div>
                  ))}
                </Box>
              )}
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
};
