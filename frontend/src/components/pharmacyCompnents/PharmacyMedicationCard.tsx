import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
} from "@mui/material";
import {
  type ExpiryStatus,
  type PharmacyMedication,
} from "../../types/PharmacyMedication";
import MedicationIcon from "@mui/icons-material/Medication";
import OpacityIcon from "@mui/icons-material/Opacity";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import {
  formatDate,
  getExpiryStatus,
  getExpiryMessage,
} from "../../utils/dateUtils";

interface Props {
  medication: PharmacyMedication;
  onDelete: (id: number) => void;
  onEdit: (id: number, data: Partial<PharmacyMedication>) => void;
}

const getStatusColors = (status: ExpiryStatus): { bg: string; border: string; text: string } => {
  const colors: Record<
    ExpiryStatus,
    { bg: string; border: string; text: string }
  > = {
    green: { bg: "#e8f5e9", border: "#4caf50", text: "#2e7d32" },
    orange: { bg: "#fff3e0", border: "#ff9800", text: "#e65100" },
    red: { bg: "#ffebee", border: "#f44336", text: "#c62828" },
    grey: { bg: "#f5f5f5", border: "#9e9e9e", text: "#616161" },
  };
  return colors[status];
};

const getTypeIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case "pills":
      return <MedicationIcon fontSize="small" color="primary" />;
    case "liquid":
      return <OpacityIcon fontSize="small" color="info" />;
    case "gel":
      return <Inventory2Icon fontSize="small" color="secondary" />;
    default:
      return <Inventory2Icon fontSize="small" color="action" />;
  }
};

export const PharmacyMedicationCard = ({ medication, onDelete, onEdit }: Props) => {
  const [currentMed, setCurrentMed] = React.useState(medication);

  const [now, setNow] = React.useState(new Date());
  React.useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const expiryStatus = getExpiryStatus(currentMed.expiryDate, now);
  const expiryMessage = getExpiryMessage(currentMed.expiryDate, now);
  const statusColors = getStatusColors(expiryStatus);

  const isDispensed = currentMed.status === "dispensed";

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderLeft: `4px solid ${statusColors.border}`,
        backgroundColor: statusColors.bg,
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": { transform: "translateY(-4px)", boxShadow: 4 },
      }}
    >
      <CardContent
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box display="flex" alignItems="center" gap={1}>
            <Box sx={{ color: statusColors.text }}>
              {getTypeIcon(currentMed.type)}
            </Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: statusColors.text }}
            >
              {currentMed.name}
            </Typography>
          </Box>
          <Chip
            label={currentMed.type.toUpperCase()}
            size="small"
            sx={{
              backgroundColor: statusColors.border,
              color: "white",
              fontWeight: 500,
              fontSize: "0.7rem",
            }}
          />
        </Box>

        <Box display="flex" flexDirection="column" gap={0.5} mt={1}>
          <Typography variant="body2" color="text.secondary">
            Dose: <strong>{currentMed.dose}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Quantity: <strong>{currentMed.quantity}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Expiry: <strong>{formatDate(currentMed.expiryDate)}</strong>
          </Typography>
        </Box>

        <Box
          sx={{
            mt: 1,
            p: 1,
            backgroundColor: "white",
            borderRadius: 1,
            border: `1px solid ${statusColors.border}`,
          }}
        >
          <Typography
            variant="body2"
            fontWeight={600}
            textAlign="center"
            sx={{ color: statusColors.text }}
          >
            {expiryMessage}
          </Typography>
        </Box>

        <Box display="flex" gap={1} mt={1}>
          {!isDispensed && expiryStatus !== "grey" && (
            <Button
              variant="contained"
              fullWidth
              onClick={() =>
                onEdit(currentMed.id, { status: "dispensed" })
              }
              sx={{
                backgroundColor: statusColors.border,
                "&:hover": { backgroundColor: statusColors.text },
              }}
            >
              Dispense
            </Button>
          )}
          <Button
            variant="outlined"
            fullWidth
            onClick={() => onDelete(currentMed.id)}
            sx={{
              borderColor: statusColors.border,
              color: statusColors.text,
              "&:hover": {
                borderColor: statusColors.text,
                backgroundColor: "rgba(0,0,0,0.05)",
              },
            }}
          >
            Delete
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PharmacyMedicationCard;

