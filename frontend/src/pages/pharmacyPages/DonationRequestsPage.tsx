import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
} from "@mui/material";
import { SidebarPharmacy } from "../../components/pharmacyCompnents/SidebarPharmacy";
import { Header } from '../../components/UserAndPharmacyHeader';
import { donationRequestService } from "../../api/donationrequests";
import { medicationService } from "../../api/usermeds";
import type { RootState } from "../../redux/app/store";
import { useSelector } from "react-redux";

export const DonationRequestsPage = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { user } = useSelector((state: RootState) => state.auth);
  const pharmacyId = user?.id;

  const fetchRequests = async () => {
    try {
      setLoading(true);
      
      if (!pharmacyId) {
        console.error("Pharmacy ID is undefined");
        setRequests([]);
        return;
      }
      
      const res = await donationRequestService.getRequestsByPharmacy(pharmacyId); 
      setRequests(res.data.filter((r: any) => r.status === "pending"));
    } catch (err) {
      console.error("Failed to fetch donation requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pharmacyId) { 
      fetchRequests();
    }
  }, [pharmacyId]); 

  const handleAccept = async (id: number, userMedId: number) => {
    try {
      await donationRequestService.updateStatus(id, "accepted");
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err: any) {
      console.error("Error accepting request:", err);
      alert(err.message || 'Failed to accept request');
    }
  };

  const handleReject = async (id: number, userMedId: number) => {
    try {
      await donationRequestService.updateStatus(id, "rejected");
      await medicationService.updateStatus(userMedId, "active");
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err: any) {
      console.error("Error rejecting request:", err);
      alert(err.message || 'Failed to reject request');
    }
  };
  
  return (
    <Box display="flex" height="100vh" bgcolor="#f9fafc">
      <SidebarPharmacy activeItem="donation-requests" />

      <Box flexGrow={1} display="flex" flexDirection="column">
        <Header title="Donation Requests" subtitle="Pending donation requests"/>

        <Box p={4}>

          {loading ? (
            <Box display="flex" justifyContent="center" mt={4}>
              <CircularProgress />
            </Box>
          ) : requests.length === 0 ? (
            <Typography color="text.secondary" mt={3}>
              No pending donation requests at the moment.
            </Typography>
          ) : (
           <Box
            display="flex"
            flexWrap="wrap"
            gap={3}
            mt={2}
            >
            {requests.map((req) => (
                <Box
                key={req.id}
                flex="1 1 300px"
                maxWidth="400px"
                >
                <Card
                    sx={{
                    borderRadius: 2,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                    backgroundColor: "#fff",
                    }}
                >
                    <CardContent>
                    <Typography variant="h6" fontWeight={600} mb={1}>
                        {req.userMedication.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Type: {req.userMedication.type}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Dose: {req.userMedication.dose}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Quantity: {req.userMedication.quantity}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Expiry: {req.userMedication.expiryDate}
                    </Typography>

                    <Box mt={2}>
                        <Typography variant="subtitle2" fontWeight={600}>
                        Donor Info
                        </Typography>
                        <Typography variant="body2">{req.user.fullName}</Typography>
                        <Typography variant="body2">{req.user.email}</Typography>
                        <Typography variant="body2">
                        {req.user.phone || "No phone provided"}
                        </Typography>
                    </Box>
                    </CardContent>

                    <CardActions
                    sx={{
                        justifyContent: "space-between",
                        px: 2,
                        pb: 2,
                    }}
                    >
                    <Button
                        variant="contained"
                        color="success"
                        onClick={() => handleAccept(req.id, req.userMedication.id)}
                    >
                        Accept
                    </Button>
                    <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleReject(req.id, req.userMedication.id)}
                    >
                        Reject
                    </Button>
                    </CardActions>
                </Card>
                </Box>
            ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

