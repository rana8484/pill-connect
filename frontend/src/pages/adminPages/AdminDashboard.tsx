import { Box, Paper, Typography, CircularProgress, Alert } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import BusinessIcon from "@mui/icons-material/Business";
import InventoryIcon from "@mui/icons-material/Inventory";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import { SidebarAdmin } from "../../components/adminComponents/SidebarAdmin";
import { StatsCard } from "../../components/adminComponents/StatsCard";
import { DonationActivityChart } from "../../components/adminComponents/charts/DonationActivityChart";
import { TopMedicationsChart } from "../../components/adminComponents/charts/TopMedicationsChart";
import { SystemActivityChart } from "../../components/adminComponents/charts/SystemActivityChart";
import { PharmacyPerformanceTable } from "../../components/adminComponents/PharmacyPerformanceTable";
import { useState, useEffect } from "react";
import { adminApi } from "../../api/admin";
import { AdminHeader } from "../../components/adminComponents/AdminHeader";

interface DashboardStats {
  totalUsers: number;
  totalPharmacies: number;
  dailyDonations: number;
  pendingRequests: number;
  totalDonations: number;
  systemActivity: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminApi.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error loading dashboard:", err);
    } finally {
      setLoading(false);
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
        <SidebarAdmin activeItem="dashboard" />
      </Box>

      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "auto",
          backgroundColor: "#f8fafc",
        }}
      >
        <AdminHeader title="Admin Dashboard" subtitle="System Overview & Analytics" />

        <Box sx={{ 
          flexGrow: 1, 
          p: { xs: 2, md: 3 }, 
          overflowY: "auto" 
        }}>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ 
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(4, 1fr)'
            },
            gap: 2, 
            mb: 3 
          }}>
            <Box>
              <StatsCard
                label="Total Users"
                value={loading ? "..." : stats?.totalUsers || 0}
                trend={2.5}
                loading={loading}
                icon={<PeopleIcon />}
                color="primary"
              />
            </Box>
            <Box>
              <StatsCard
                label="Pharmacies"
                value={loading ? "..." : stats?.totalPharmacies || 0}
                trend={1.2}
                loading={loading}
                icon={<BusinessIcon />}
                color="secondary"
              />
            </Box>
            <Box>
              <StatsCard
                label="Donations Today"
                value={loading ? "..." : stats?.dailyDonations || 0}
                trend={12.3}
                loading={loading}
                icon={<InventoryIcon />}
                color="success"
              />
            </Box>
            <Box>
              <StatsCard
                label="Pending Requests"
                value={loading ? "..." : stats?.pendingRequests || 0}
                trend={-3.2}
                loading={loading}
                icon={<PendingActionsIcon />}
                color="warning"
              />
            </Box>
          </Box>

          <Box sx={{ 
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: '2fr 1fr'
            },
            gap: 2, 
            mb: 3 
          }}>
            <Box>
              <Paper sx={{ 
                p: { xs: 1.5, md: 2 },
                height: { xs: 300, md: 350 },
                borderRadius: 2,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
              }}>
                <SystemActivityChart />
              </Paper>
            </Box>
            <Box>
              <Paper sx={{ 
                p: { xs: 1.5, md: 2 },
                height: { xs: 300, md: 350 },
                borderRadius: 2,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
              }}>
                <TopMedicationsChart />
              </Paper>
            </Box>
          </Box>

          <Box sx={{ 
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              lg: '1fr 1fr'
            },
            gap: 2, 
            mb: 3 
          }}>
            <Box>
              <Paper sx={{ 
                p: { xs: 1.5, md: 2 },
                height: { xs: 300, md: 350 },
                borderRadius: 2,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
              }}>
                <DonationActivityChart />
              </Paper>
            </Box>
            <Box>
              <Paper sx={{ 
                p: { xs: 1.5, md: 2 },
                height: { xs: 300, md: 350 },
                borderRadius: 2,
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
                display: 'flex',
                flexDirection: 'column'
              }}>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                  Pharmacy Performance
                </Typography>
                <Box sx={{ 
                  flexGrow: 1, 
                  height: { xs: 240, md: 280 }, 
                  overflow: 'auto',
                  '&::-webkit-scrollbar': {
                    width: '6px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: '#f1f1f1',
                    borderRadius: '3px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: '#888',
                    borderRadius: '3px',
                  },
                  '&::-webkit-scrollbar-thumb:hover': {
                    background: '#555',
                  }
                }}>
                  <PharmacyPerformanceTable />
                </Box>
              </Paper>
            </Box>
          </Box>

          {stats && (
            <Box sx={{ 
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)'
              },
              gap: 2
            }}>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}


