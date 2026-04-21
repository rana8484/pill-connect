import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Chip,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  type SelectChangeEvent,
  IconButton,
  Tooltip,
  Alert,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
} from '@mui/material';
import { 
  FilterList,
  Clear,
  PendingActions,
  CheckCircleOutline,
  HighlightOff,
  Archive,
  Block,
  Search,
  Refresh,
} from '@mui/icons-material';
import { adminApi } from '../../api/admin';
import { SidebarAdmin } from '../../components/adminComponents/SidebarAdmin';
import type { DonationRequestQL, DonationStats } from '../../types/DonationRequest';
import { AdminHeader } from '../../components/adminComponents/AdminHeader';

interface AnalyticsAdminProps {
  activeTab?: string;
}

interface DonationAction {
  label: string;
  status: string;
  color: 'success' | 'error' | 'info' | 'warning' | 'primary' | 'secondary';
}

export const AnalyticsAdmin = (props: AnalyticsAdminProps) => {
  const { activeTab = 'overview' } = props;
  
  const [donationRequests, setDonationRequests] = useState<DonationRequestQL[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const [stats, setStats] = useState<DonationStats>({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    received: 0,
    cancelled: 0,
  });
  
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filteredRequests, setFilteredRequests] = useState<DonationRequestQL[]>([]);
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log("Fetching donation requests via GraphQL...");
      
      const requests = await adminApi.getAllDonationRequests();
      
      console.log(`Fetched ${requests.length} donation requests:`, requests);
      
      if (requests.length > 0) {
        console.log("Sample request data:", requests[0]);
      }
      
      setDonationRequests(requests);
      
      const newStats: DonationStats = {
        total: requests.length,
        pending: requests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'pending').length,
        accepted: requests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'accepted').length,
        rejected: requests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'rejected').length,
        received: requests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'received').length,
        cancelled: requests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'cancelled').length,
      };
      
      console.log("Calculated stats:", newStats);
      setStats(newStats);
      
      if (requests.length === 0) {
        console.log("No donation requests found in the system");
        setError("No donation requests found. Create some donation requests first.");
      }
      
    } catch (error: any) {
      console.error('Error fetching donation requests:', error);
      
      let errorMessage = 'Failed to load donation requests. ';
      
      if (error.message && error.message.includes('Authentication failed')) {
        errorMessage += 'Please login again.';
        localStorage.clear();
        setTimeout(() => window.location.href = '/login', 2000);
      } else if (error.message && error.message.includes('GraphQL')) {
        errorMessage += 'GraphQL error. Check console for details.';
      } else {
        errorMessage += error.message || 'Unknown error occurred.';
      }
      
      setError(errorMessage);
      
      setDonationRequests([]);
      setStats({
        total: 0,
        pending: 0,
        accepted: 0,
        rejected: 0,
        received: 0,
        cancelled: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = donationRequests;
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => 
        request.status?.toLowerCase() === statusFilter.toLowerCase()
      );
    }
    
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(request =>
        request.medicationName.toLowerCase().includes(term) ||
        request.medicationType.toLowerCase().includes(term) ||
        request.medicationDose.toLowerCase().includes(term) ||
        request.userName.toLowerCase().includes(term) ||
        request.pharmacyName.toLowerCase().includes(term)
      );
    }
    
    setFilteredRequests(filtered);
    setPage(0);
  }, [donationRequests, statusFilter, searchTerm]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleStatusUpdate = async (requestId: number, newStatus: string) => {
    try {
      setError(null);
      
      console.log(`Updating donation request ${requestId} to status: ${newStatus}`);
      
      const result = await adminApi.updateDonationRequestStatus(
        requestId, 
        newStatus, 
        `Admin updated status to ${newStatus}`,
        true
      );
      
      if (result.success) {
        setDonationRequests(prev => 
          prev.map(request => 
            request.id === requestId 
              ? { ...request, status: newStatus }
              : request
          )
        );
        
        const updatedRequests = donationRequests.map(request => 
          request.id === requestId 
            ? { ...request, status: newStatus }
            : request
        );
        
        const newStats: DonationStats = {
          total: updatedRequests.length,
          pending: updatedRequests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'pending').length,
          accepted: updatedRequests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'accepted').length,
          rejected: updatedRequests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'rejected').length,
          received: updatedRequests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'received').length,
          cancelled: updatedRequests.filter((r: { status: string; }) => r.status?.toLowerCase() === 'cancelled').length,
        };
        
        setStats(newStats);
        
        setSuccessMessage(`Successfully updated donation request #${requestId} to ${newStatus}`);
        
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        throw new Error('Failed to update status');
      }
      
    } catch (error: any) {
      console.error('Error updating donation status:', error);
      
      let errorMessage = 'Failed to update status';
      if (error.message) {
        if (error.message.includes('Invalid status transition')) {
          errorMessage = `Cannot change status to ${newStatus} from current status`;
        } else if (error.message.includes('GraphQL')) {
          errorMessage = 'Server error. Please try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      
      setTimeout(() => fetchAllData(), 1000);
    }
  };

  const getStatusColor = (status: string): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
    if (!status) return 'default';
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'pending':
        return 'warning';
      case 'accepted':
        return 'success';
      case 'rejected':
        return 'error';
      case 'received':
        return 'info';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    if (!status) return <PendingActions />;
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'pending':
        return <PendingActions />;
      case 'accepted':
        return <CheckCircleOutline />;
      case 'rejected':
        return <HighlightOff />;
      case 'received':
        return <Archive />;
      case 'cancelled':
        return <Block />;
      default:
        return <PendingActions />;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid Date';
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setSearchTerm('');
  };

  const getAvailableActions = (status: string): DonationAction[] => {
    if (!status) return [];
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'pending':
        return [
          { label: 'Accept', status: 'ACCEPTED', color: 'success' },
          { label: 'Reject', status: 'REJECTED', color: 'error' }
        ];
      case 'accepted':
        return [
          { label: 'Mark Received', status: 'RECEIVED', color: 'info' },
          { label: 'Cancel', status: 'CANCELLED', color: 'secondary' }
        ];
      case 'rejected':
        return [
          { label: 'Reopen', status: 'PENDING', color: 'warning' }
        ];
      default:
        return [];
    }
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedRequests = filteredRequests.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <Box sx={{ position: "sticky", top: 0, height: "100vh", zIndex: 1000 }}>
          <SidebarAdmin activeItem="analyticsdonations" />
        </Box>
  
        <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>
          <AdminHeader
            title="Donation Requests Management" 
            subtitle="View and manage all donation requests in the system"
          />

        <Snackbar 
          open={!!error} 
          autoHideDuration={6000} 
          onClose={() => setError(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Snackbar>
        
        <Snackbar 
          open={!!successMessage} 
          autoHideDuration={3000} 
          onClose={() => setSuccessMessage(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert severity="success" onClose={() => setSuccessMessage(null)}>
            {successMessage}
          </Alert>
        </Snackbar>

        <Box sx={{ 
          flexGrow: 1, 
          p: 3, 
          backgroundColor: '#fafbfc',
          overflowY: 'auto',
          height: 'calc(100vh - 120px)',
        }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
              Donation Request Statistics
            </Typography>
            
            <Box sx={{ 
              display: 'flex', 
              flexWrap: 'wrap', 
              gap: 2,
              mb: 3,
            }}>
              {[
                { label: 'Total', value: stats.total, color: '#1976d2' },
                { label: 'Pending', value: stats.pending, color: '#ed6c02' },
                { label: 'Accepted', value: stats.accepted, color: '#2e7d32' },
                { label: 'Rejected', value: stats.rejected, color: '#d32f2f' },
                { label: 'Received', value: stats.received, color: '#0288d1' },
                { label: 'Cancelled', value: stats.cancelled, color: '#757575' },
              ].map((stat, index) => (
                <Card 
                  key={index}
                  sx={{ 
                    flex: '1 1 150px',
                    minWidth: '150px',
                    borderLeft: `4px solid ${stat.color}`,
                  }}
                >
                  <CardContent sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="body2" color="textSecondary">
                      {stat.label}
                    </Typography>
                    <Typography 
                      variant="h4" 
                      sx={{ 
                        color: stat.color,
                        fontWeight: 700,
                      }}
                    >
                      {stat.value}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>

          <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <FilterList sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="subtitle1" fontWeight={600}>
                  Filters
                </Typography>
              </Box>
              
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e: SelectChangeEvent) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="accepted">Accepted</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="received">Received</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
              
              <TextField
                size="small"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ flexGrow: 1, maxWidth: 300 }}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'action.active' }} />,
                }}
              />
              
              <Button
                variant="outlined"
                onClick={clearFilters}
                startIcon={<Clear />}
                size="small"
              >
                Clear
              </Button>
              
              <Tooltip title="Refresh">
                <IconButton 
                  onClick={fetchAllData} 
                  color="primary"
                  disabled={loading}
                >
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Box>
          </Paper>

          {loading ? (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              py: 8,
            }}>
              <CircularProgress />
            </Box>
          ) : filteredRequests.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <Typography variant="h6" color="textSecondary">
                No donation requests found
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                {donationRequests.length === 0 
                  ? 'No donation requests exist in the system.'
                  : 'No requests match your current filters.'}
              </Typography>
              {donationRequests.length > 0 && (
                <Button
                  variant="outlined"
                  onClick={clearFilters}
                  sx={{ mt: 2 }}
                >
                  Clear Filters
                </Button>
              )}
            </Paper>
          ) : (
            <>
              <Typography variant="subtitle1" sx={{ mb: 2 }}>
                Showing {filteredRequests.length} donation requests
              </Typography>
              
              <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableCell><strong>ID</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                      <TableCell><strong>Medication</strong></TableCell>
                      <TableCell><strong>Donor</strong></TableCell>
                      <TableCell><strong>Pharmacy</strong></TableCell>
                      <TableCell><strong>Quantity</strong></TableCell>
                      <TableCell><strong>Expiry Date</strong></TableCell>
                      <TableCell><strong>Created</strong></TableCell>
                      <TableCell><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedRequests.map((request) => {
                      const availableActions = getAvailableActions(request.status || '');
                      
                      return (
                        <TableRow 
                          key={request.id}
                          hover
                          sx={{ 
                            '&:hover': { backgroundColor: '#fafafa' },
                            borderLeft: `3px solid ${
                              getStatusColor(request.status) === 'success' ? '#4caf50' :
                              getStatusColor(request.status) === 'warning' ? '#ff9800' :
                              getStatusColor(request.status) === 'error' ? '#f44336' :
                              getStatusColor(request.status) === 'info' ? '#2196f3' :
                              '#9e9e9e'
                            }`
                          }}
                        >
                          <TableCell>#{request.id}</TableCell>
                          <TableCell>
                            <Chip 
                              icon={getStatusIcon(request.status)}
                              label={request.status.toUpperCase()}
                              color={getStatusColor(request.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {request.medicationName || 'N/A'}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {request.medicationType || 'N/A'} • {request.medicationDose || 'N/A'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{request.userName}</Typography>
                            <Typography variant="caption" color="textSecondary">{request.userEmail}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{request.pharmacyName}</Typography>
                            <Typography variant="caption" color="textSecondary">{request.pharmacyEmail}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{request.medicationQuantity}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{formatDate(request.medicationExpiryDate)}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{formatDate(request.createdAt)}</Typography>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              {availableActions.map((action) => (
                                <Button
                                  key={action.label}
                                  variant="contained"
                                  color={action.color}
                                  size="small"
                                  onClick={() => handleStatusUpdate(request.id, action.status)}
                                  sx={{ minWidth: 120 }}
                                >
                                  {action.label}
                                </Button>
                              ))}
                              {availableActions.length === 0 && (
                                <Typography variant="caption" color="textSecondary">
                                  No actions
                                </Typography>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              
              <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={filteredRequests.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </>
          )}
          
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Button 
              variant="outlined" 
              onClick={fetchAllData}
              startIcon={<Refresh />}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AnalyticsAdmin;