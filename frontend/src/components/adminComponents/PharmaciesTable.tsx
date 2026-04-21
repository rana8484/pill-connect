import {
  Table,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
  TableContainer,
  IconButton,
  Avatar,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Chip,
  Tooltip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { useEffect, useState } from "react";
import { adminApi } from "../../api/admin";
import { EditPharmacyModal } from "./EditPharmacyModal";
import type { Pharmacy } from "../../types/Pharmacy";

export function PharmaciesTable() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [selected, setSelected] = useState<Pharmacy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPharmacies = async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await adminApi.getPharmacies();
      console.log("Loaded pharmacies:", list);
      
      const transformedPharmacies = list.map(pharmacy => ({
        ...pharmacy,
        createdAt: pharmacy.createdAt instanceof Date 
          ? pharmacy.createdAt 
          : pharmacy.createdAt 
            ? new Date(pharmacy.createdAt) 
            : new Date(),
      }));
      
      setPharmacies(transformedPharmacies);
    } catch (err: any) {
      setError(err.message || "Failed to load pharmacies");
      console.error("Error loading pharmacies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPharmacies();
  }, []);

  const handleDelete = async (id: number) => {
    if (
      !confirm("Are you sure you want to delete this pharmacy? This action cannot be undone.")
    )
      return;

    try {
      await adminApi.deletePharmacy(id);
      await loadPharmacies();
    } catch (err: any) {
      alert("Failed to delete pharmacy: " + err.message);
    }
  };

  const formatDate = (dateInput?: Date | string): string => {
    if (!dateInput) return "-";
    
    try {
      const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
      
      if (isNaN(date.getTime())) {
        return "Invalid date";
      }
      
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (error) {
      console.error("Error formatting date:", dateInput, error);
      return "Invalid date";
    }
  };

  const formatDateTime = (dateInput?: Date | string): string => {
    if (!dateInput) return "-";
    
    try {
      const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
      
      if (isNaN(date.getTime())) {
        return "Invalid date";
      }
      
      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      return "Invalid date";
    }
  };

  const getDaysSinceCreation = (dateInput?: Date | string): number | null => {
    if (!dateInput) return null;
    
    try {
      const created = dateInput instanceof Date ? dateInput : new Date(dateInput);
      
      if (isNaN(created.getTime())) {
        return null;
      }
      
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - created.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    } catch (error) {
      return null;
    }
  };

  const getRelativeTime = (dateInput?: Date | string): string => {
    const daysSince = getDaysSinceCreation(dateInput);
    
    if (daysSince === null) return "";
    if (daysSince === 0) return "Today";
    if (daysSince === 1) return "Yesterday";
    if (daysSince < 7) return `${daysSince} days ago`;
    if (daysSince < 30) {
      const weeks = Math.floor(daysSince / 7);
      return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    }
    if (daysSince < 365) {
      const months = Math.floor(daysSince / 30);
      return `${months} month${months > 1 ? 's' : ''} ago`;
    }
    
    const years = Math.floor(daysSince / 365);
    return `${years} year${years > 1 ? 's' : ''} ago`;
  };

  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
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
    <>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow sx={{ background: "#eef2f7" }}>
              <TableCell>ID</TableCell>
              <TableCell>Pharmacy</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Registered</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {pharmacies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  <Typography color="text.secondary">
                    No pharmacies found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              pharmacies.map((pharmacy) => {
                const relativeTime = getRelativeTime(pharmacy.createdAt);
                
                return (
                  <TableRow key={pharmacy.id} hover>
                    <TableCell>{pharmacy.id}</TableCell>

                    <TableCell>
                      <Box display="flex" gap={1} alignItems="center">
                        <Avatar
                          sx={{
                            bgcolor: "primary.main",
                            width: 36,
                            height: 36,
                            fontSize: "0.875rem",
                          }}
                        >
                          {pharmacy.name?.[0]?.toUpperCase() || "P"}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {pharmacy.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {pharmacy.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{pharmacy.email}</Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{pharmacy.phone || "-"}</Typography>
                    </TableCell>

                    <TableCell>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <LocationOnIcon fontSize="small" color="action" />
                        <Tooltip title={`Lat: ${pharmacy.latitude}, Lng: ${pharmacy.longitude}`}>
                          <Typography variant="body2" sx={{ cursor: "help" }}>
                            {formatCoordinates(pharmacy.latitude, pharmacy.longitude)}
                          </Typography>
                        </Tooltip>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Tooltip title={formatDateTime(pharmacy.createdAt)} arrow>
                        <Box>
                          <Typography variant="body2">
                            {formatDate(pharmacy.createdAt)}
                          </Typography>
                          {relativeTime && (
                            <Typography 
                              variant="caption" 
                              color="text.secondary"
                              sx={{ display: 'block' }}
                            >
                              {relativeTime}
                            </Typography>
                          )}
                        </Box>
                      </Tooltip>
                    </TableCell>

                    <TableCell align="right">
                      <IconButton
                        onClick={() => setSelected(pharmacy)}
                        size="small"
                        title="Edit pharmacy"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>

                      <IconButton
                        color="error"
                        onClick={() => handleDelete(pharmacy.id)}
                        size="small"
                        title="Delete pharmacy"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {selected && (
        <EditPharmacyModal
          pharmacy={selected}
          handleClose={() => {
            setSelected(null);
            loadPharmacies();
          }}
        />
      )}
    </>
  );
}
