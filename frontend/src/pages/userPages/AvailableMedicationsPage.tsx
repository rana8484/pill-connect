import { useState } from "react";
import { Box, TextField, CircularProgress, Typography } from "@mui/material";
import { Sidebar } from "../../components/userComponents/Sidebar";
import { useAvailableMedications } from "../../hooks/useAvailableMedications";
import AvailableMedicationsList from "../../components/userComponents/AvailableMedicationsList";
import { Header } from '../../components/UserAndPharmacyHeader';

export const AvailableMedicationsPage = () => {
  const { data, loading, error } = useAvailableMedications();
  const [search, setSearch] = useState("");

  const filteredData = data
    .map((pharmacy) => ({
      ...pharmacy,
      medications: (pharmacy.medications || []).filter((med) =>
        med.name.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((pharmacy) => (pharmacy.medications || []).length > 0);

  return (
  <Box sx={{ display: "flex", height: "100vh" }}>
    <Sidebar activeItem="available-medications" />

    <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
 
      <Header 
        title="Available Medications" 
        subtitle="Donated medications available at all pharmacies" 
      />

      <Box sx={{ flexGrow: 1, p: 4, overflowY: "auto" }}>
        <TextField
          label="Search Medication"
          variant="outlined"
          fullWidth
          sx={{ mb: 4 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : filteredData.length === 0 ? (
          <Typography>No available medications found.</Typography>
        ) : (
          filteredData.map((pharmacy) => (
            <AvailableMedicationsList
              key={pharmacy.id}
              pharmacyName={pharmacy.name}
              pharmacyEmail={pharmacy.email}
              pharmacyPhone={pharmacy.phone}
              medications={pharmacy.medications || []}
            />
          ))
        )}
      </Box>
    </Box>
  </Box>
  );
};
