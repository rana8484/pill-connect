import { Box, Paper, Typography, Button } from "@mui/material";
import { SidebarAdmin } from "../../components/adminComponents/SidebarAdmin";
import { PharmaciesTable } from "../../components/adminComponents/PharmaciesTable";
import AddIcon from "@mui/icons-material/Add";
import { useState } from "react";
import { CreatePharmacyModal } from "../../components/adminComponents/CreatePharmacyModel";
import { AdminHeader } from "../../components/adminComponents/AdminHeader";

export default function AdminPharmaciesPage() {
  const [openCreate, setOpenCreate] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCloseCreateModal = (shouldRefresh = false) => {
    setOpenCreate(false);
    if (shouldRefresh) {
      setRefreshKey(prev => prev + 1);
    }
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Box
        sx={{
          position: "sticky",
          top: 0,
          height: "100vh",
          zIndex: 1000,
        }}
      >
        <SidebarAdmin activeItem="pharmacies" />
      </Box>

      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "auto",
        }}
      >
        <AdminHeader
          title="Pharmacy Management"
          subtitle="View, manage, and register pharmacy accounts"
        />

        <Box sx={{ 
          flexGrow: 1, 
          p: { xs: 2, md: 3 }, 
          backgroundColor: "#f8fafc", 
          overflowY: "auto" 
        }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              mb: 3,
              gap: { xs: 2, sm: 0 },
            }}
          >
            <Typography variant="h5" fontWeight={600}>
              Registered Pharmacies
            </Typography>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenCreate(true)}
              sx={{ 
                textTransform: "none",
                width: { xs: "100%", sm: "auto" }
              }}
            >
              New Pharmacy
            </Button>
          </Box>

          <Paper sx={{ 
            p: { xs: 1.5, md: 2 },
            borderRadius: 2,
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
            overflow: "auto"
          }}>
            <PharmaciesTable key={refreshKey} />
          </Paper>
        </Box>
      </Box>

      <CreatePharmacyModal 
        open={openCreate} 
        handleClose={handleCloseCreateModal}
      />
    </Box>
  );
}