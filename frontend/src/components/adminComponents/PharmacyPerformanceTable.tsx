import { useState, useEffect } from 'react';
import {
  Table,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
  TableContainer,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Chip,
  Avatar,
  Tooltip,
} from "@mui/material";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import InventoryIcon from '@mui/icons-material/Inventory';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';
import { adminApi } from "../../api/admin";
import type { PharmacyPerformance } from '../../types/Dashboard';

export function PharmacyPerformanceTable() {
  const [pharmacies, setPharmacies] = useState<PharmacyPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminApi.getPharmacyPerformance();
      setPharmacies(data);
    } catch (err: any) {
      setError(err.message || "Failed to load pharmacy performance data");
      console.error("Error loading pharmacy performance:", err);
    } finally {
      setLoading(false);
    }
  };

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'info';
    if (percentage >= 40) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <TableContainer sx={{ maxHeight: 400 }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow sx={{ background: "#eef2f7" }}>
            <TableCell sx={{ fontWeight: 600 }}>
              <Box display="flex" alignItems="center" gap={1}>
                <LocalPharmacyIcon fontSize="small" />
                Pharmacy
              </Box>
            </TableCell>
            <TableCell align="center" sx={{ fontWeight: 600 }}>
              <Tooltip title="Accepted / Total Requests">
                <Box display="flex" alignItems="center" justifyContent="center" gap={0.5}>
                  <CheckCircleIcon fontSize="small" />
                  <span>Accepted</span>
                </Box>
              </Tooltip>
            </TableCell>
            <TableCell align="center" sx={{ fontWeight: 600 }}>
              <Tooltip title="Received / Total Requests">
                <Box display="flex" alignItems="center" justifyContent="center" gap={0.5}>
                  <InventoryIcon fontSize="small" />
                  <span>Received</span>
                </Box>
              </Tooltip>
            </TableCell>
            <TableCell align="center" sx={{ fontWeight: 600 }}>
              <Tooltip title="Rejected / Total Requests">
                <Box display="flex" alignItems="center" justifyContent="center" gap={0.5}>
                  <CancelIcon fontSize="small" />
                  <span>Rejected</span>
                </Box>
              </Tooltip>
            </TableCell>
            <TableCell align="center" sx={{ fontWeight: 600 }}>
              <Tooltip title="Dispensed / Received">
                <span>Dispensed</span>
              </Tooltip>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {pharmacies.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                <Typography color="text.secondary">
                  No pharmacy performance data available
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            pharmacies.map((pharmacy) => (
              <TableRow key={pharmacy.id} hover>
                <TableCell>
                  <Box display="flex" gap={1} alignItems="center">
                    <Avatar
                      sx={{
                        bgcolor: "primary.main",
                        width: 28,
                        height: 28,
                        fontSize: "0.75rem",
                      }}
                    >
                      {pharmacy.name?.[0]?.toUpperCase() || "P"}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={500} noWrap>
                        {pharmacy.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {pharmacy.totalDonationRequests} total requests
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                
                <TableCell align="center">
                  <Tooltip title={`${pharmacy.acceptedRequests} accepted / ${pharmacy.totalDonationRequests} total`}>
                    <Box>
                      <Chip
                        label={`${pharmacy.acceptedPercentage}%`}
                        color={getPercentageColor(pharmacy.acceptedPercentage)}
                        size="small"
                        variant="outlined"
                      />
                      <Typography variant="caption" color="text.secondary" display="block">
                        ({pharmacy.acceptedRequests})
                      </Typography>
                    </Box>
                  </Tooltip>
                </TableCell>
                
                <TableCell align="center">
                  <Tooltip title={`${pharmacy.receivedRequests} received / ${pharmacy.totalDonationRequests} total`}>
                    <Box>
                      <Chip
                        label={`${pharmacy.receivedPercentage}%`}
                        color={getPercentageColor(pharmacy.receivedPercentage)}
                        size="small"
                        variant="outlined"
                      />
                      <Typography variant="caption" color="text.secondary" display="block">
                        ({pharmacy.receivedRequests})
                      </Typography>
                    </Box>
                  </Tooltip>
                </TableCell>
                
                <TableCell align="center">
                  <Tooltip title={`${pharmacy.rejectedRequests} rejected / ${pharmacy.totalDonationRequests} total`}>
                    <Box>
                      <Chip
                        label={`${pharmacy.rejectedPercentage}%`}
                        color={getPercentageColor(pharmacy.rejectedPercentage)}
                        size="small"
                        variant="outlined"
                      />
                      <Typography variant="caption" color="text.secondary" display="block">
                        ({pharmacy.rejectedRequests})
                      </Typography>
                    </Box>
                  </Tooltip>
                </TableCell>
                
                <TableCell align="center">
                  <Tooltip title={`${pharmacy.dispensedMedications} dispensed / ${pharmacy.receivedRequests} received`}>
                    <Box>
                      <Chip
                        label={`${pharmacy.dispensedPercentage}%`}
                        color={getPercentageColor(pharmacy.dispensedPercentage)}
                        size="small"
                        variant="outlined"
                      />
                      <Typography variant="caption" color="text.secondary" display="block">
                        ({pharmacy.dispensedMedications})
                      </Typography>
                    </Box>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
