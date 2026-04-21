import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  CircularProgress,
} from "@mui/material";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/app/store"; 
import { donationRequestService } from "../../api/donationrequests";
import { pharmacyMedicationService } from "../../api/pharmacymeds";
import { SidebarPharmacy } from "../../components/pharmacyCompnents/SidebarPharmacy";
import { Header } from '../../components/UserAndPharmacyHeader';
import { medicationService } from "../../api/usermeds";

export const ReceivedMedicationsPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const pharmacyId = user?.id; 
  
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await donationRequestService.getRequestsByPharmacy(Number(pharmacyId));
      const accepted = res.data.filter((r: any) => r.status === "accepted");
      setRequests(accepted);
    } catch (err) {
      console.error("Error loading donation requests", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReceived = async (req: any) => {
    try {
      await donationRequestService.updateStatus(req.id, "received");
      
      await pharmacyMedicationService.addPharmacyMedication({
        name: req.userMedication.name,
        type: req.userMedication.type,
        dose: req.userMedication.dose,
        expiryDate: req.userMedication.expiryDate,
        quantity: req.userMedication.quantity,
        pharmacyId: Number(pharmacyId),
        status: "available",
      });

      setRequests((prev) => prev.filter((r) => r.id !== req.id));
    } catch (err: any) {
      console.error("Failed to mark as received", err);
      alert(err.message || 'Failed to mark as received');
    }
  };

  const handleCancel = async (req: any) => {
    try {
      await donationRequestService.updateStatus(req.id, "cancelled");

      setRequests((prev) => prev.filter((r) => r.id !== req.id));
    } catch (err: any) {
      console.error("Failed to cancel donation request", err);
      alert(err.message || 'Failed to cancel request');
    }
  };

  useEffect(() => {
    if (pharmacyId) {
      fetchRequests();
    }
  }, [pharmacyId]);

  if (loading)
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
      >
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ display: "flex", backgroundColor: "#f4f6f8", minHeight: "100vh" }}>

      <SidebarPharmacy activeItem="received-medications" />

      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
        <Header title="Received Medications" subtitle="Accepted Donation Requests"/>

        <Box sx={{ p: 4 }}>
          {requests.length === 0 ? (
            <Typography color="text.secondary">No accepted requests yet.</Typography>
          ) : (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              {requests.map((req) => (
                <Box
                  key={req.id}
                  sx={{
                    flex: "1 1 300px",
                    maxWidth: "360px",
                  }}
                >
                  <Card
                    sx={{
                      borderRadius: 2,
                      boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <CardContent>
                      <Typography variant="h6" color="#1a3d7c">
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
                      <Typography variant="subtitle2" mt={1}>
                        Donor: {req.user.fullName} ({req.user.email})
                      </Typography>
                    </CardContent>

                    <CardActions
                      sx={{ justifyContent: "space-between", px: 2, pb: 2 }}
                    >
                      <Button
                        variant="contained"
                        color="success"
                        onClick={() => handleReceived(req)}
                      >
                        Received
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleCancel(req)}
                      >
                        Cancel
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

