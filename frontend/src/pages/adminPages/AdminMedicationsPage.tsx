import { 
  Box, Paper, Typography, Button, 
  CircularProgress, Alert, Chip, TextField,
  InputAdornment, IconButton, Checkbox,
  Tooltip, Dialog,
  DialogTitle, DialogContent, DialogActions,
  DialogContentText
  } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DeleteIcon from "@mui/icons-material/Delete";
import RefreshIcon from "@mui/icons-material/Refresh";
import { SidebarAdmin } from "../../components/adminComponents/SidebarAdmin";
import { useState, useEffect } from "react";
import { adminApi } from "../../api/admin";
import { AdminHeader } from "../../components/adminComponents/AdminHeader";


interface Medication {
  id: number;
  name: string;
  type: string;
  dose: string;
  expiryDate: string;
  quantity: number;
  status: string;
  source: 'user' | 'pharmacy';
  user?: {
    id: number;
    fullName: string;
    email: string;
  };
  pharmacy?: {
    id: number;
    name: string;
    email: string;
  };
  createdAt: string;
  isExpired: boolean;
  isDuplicate: boolean;
  duplicateCount: number;
}

export default function AdminMedicationsPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");

  const loadMedications = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log("Loading medications with search:", search);
      const data = await adminApi.getAllMedications(search || undefined);
      console.log("Received medications data:", data);
      
      setMedications(Array.isArray(data) ? data : []);
      setSelectedIds([]);
    } catch (err: any) {
      console.error("Error loading medications:", err);
      setError(err.message || "Failed to load medications");
      setMedications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedications();
  }, []);

  const handleSelectAll = () => {
    if (selectedIds.length === medications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(medications.map(m => m.id));
    }
  };

  const handleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

 
  const handleDelete = async () => {
    try {
      const source = medications.find(m => m.id === selectedIds[0])?.source;
      
      if (!source) {
        throw new Error("Cannot determine medication source");
      }

      await adminApi.batchDeleteMedications(selectedIds, source, deleteReason);
      setDeleteDialogOpen(false);
      setDeleteReason("");
      await loadMedications();
    } catch (err: any) {
      setError(err.message || "Failed to delete medications");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'available':
        return 'success';
      case 'available_for_donation':
        return 'warning';
      case 'donated':
      case 'dispensed':
        return 'info';
      case 'expired':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>

      <Box sx={{ position: "sticky", top: 0, height: "100vh", zIndex: 1000 }}>
        <SidebarAdmin activeItem="medications" />
      </Box>

      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>

        <AdminHeader
          title="Medication Management"
          subtitle="Global inventory view, flag duplicates, and manage medications"
        />


        <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, backgroundColor: "#f8fafc", overflowY: "auto" }}>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Box sx={{ 
            display: "flex", 
            flexDirection: { xs: "column", sm: "row" }, 
            justifyContent: "space-between", 
            alignItems: { xs: "flex-start", sm: "center" },
            mb: 3, 
            gap: 2 
          }}>
            <Typography variant="h5" fontWeight={600}>
              Global Medication Inventory
            </Typography>

            <Box sx={{ display: "flex", gap: 1, width: { xs: "100%", sm: "auto" } }}>
              <TextField
                size="small"
                placeholder="Search medications..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadMedications()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={loadMedications}>
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ flexGrow: { xs: 1, sm: 0 }, minWidth: 250 }}
              />

              <Tooltip title="Refresh">
                <IconButton onClick={loadMedications}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

 
          {selectedIds.length > 0 && (
            <Paper sx={{ p: 2, mb: 2, display: "flex", alignItems: "center", gap: 2 }}>
              <Typography variant="body2">
                {selectedIds.length} medication(s) selected
              </Typography>
              
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => setDeleteDialogOpen(true)}
                size="small"
              >
                Delete
              </Button>
              
              <Button
                variant="outlined"
                onClick={() => setSelectedIds([])}
                size="small"
              >
                Clear Selection
              </Button>
            </Paper>
          )}

          <Paper sx={{ borderRadius: 2, boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)", overflow: "auto" }}>
            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
                <CircularProgress />
              </Box>
            ) : medications.length === 0 ? (
              <Box sx={{ p: 3, textAlign: "center" }}>
                <Typography color="text.secondary">
                  No medications found
                </Typography>
              </Box>
            ) : (
              <Box sx={{ overflow: "auto", maxHeight:"100vh "}}>
                <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ backgroundColor: "#eef2f7" }}>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>
                        <Checkbox
                          checked={selectedIds.length === medications.length}
                          indeterminate={selectedIds.length > 0 && selectedIds.length < medications.length}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Name</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Type</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Dose</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Quantity</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Status</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Source</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Owner</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Expiry</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {medications.map((med) => (
                      <tr 
                        key={`${med.source}-${med.id}`} 
                        style={{ 
                          borderBottom: "1px solid #e0e0e0",
                          backgroundColor: med.isExpired ? "#fff8e8" : "white"
                        }}
                      >
                        <td style={{ padding: "12px 16px" }}>
                          <Checkbox
                            checked={selectedIds.includes(med.id)}
                            onChange={() => handleSelect(med.id)}
                          />
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {med.name}
                            </Typography>
                            {med.isDuplicate && (
                              <Chip
                                label={`${med.duplicateCount} duplicates`}
                                size="small"
                                color="warning"
                                variant="outlined"
                                sx={{ mt: 0.5, fontSize: "0.7rem" }}
                              />
                            )}
                          </Box>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Typography variant="body2">{med.type}</Typography>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Typography variant="body2">{med.dose}</Typography>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Typography variant="body2">{med.quantity}</Typography>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Chip
                            label={med.status.replace(/_/g, ' ')}
                            color={getStatusColor(med.status)}
                            size="small"
                          />
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Chip
                            label={med.source}
                            color={med.source === 'user' ? 'primary' : 'secondary'}
                            size="small"
                            variant="outlined"
                          />
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Typography variant="body2">
                            {med.source === 'user' 
                              ? med.user?.fullName || 'Unknown'
                              : med.pharmacy?.name || 'Unknown'
                            }
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {med.source === 'user' 
                              ? med.user?.email
                              : med.pharmacy?.email
                            }
                          </Typography>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Box>
                            <Typography variant="body2">
                              {formatDate(med.expiryDate)}
                            </Typography>
                            {med.isExpired && (
                              <Chip
                                label="Expired"
                                size="small"
                                color="error"
                                sx={{ mt: 0.5, fontSize: "0.7rem" }}
                              />
                            )}
                          </Box>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <Box sx={{ display: "flex", gap: 0.5 }}>
                            <Tooltip title="Delete">
                              <IconButton 
                                size="small" 
                                color="error"
                                onClick={() => {
                                  setSelectedIds([med.id]);
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Box>
              </Box>
            )}
          </Paper>
        </Box>
      </Box>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Medications</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Are you sure you want to delete {selectedIds.length} medication(s)? 
            This action cannot be undone.
          </DialogContentText>
          <TextField
            autoFocus
            fullWidth
            label="Reason for deletion (optional)"
            value={deleteReason}
            onChange={(e) => setDeleteReason(e.target.value)}
            multiline
            rows={2}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setDeleteDialogOpen(false);
            setDeleteReason("");
          }}>
            Cancel
          </Button>
          <Button 
            onClick={handleDelete} 
            color="error" 
            variant="contained"
            disabled={selectedIds.length === 0}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}