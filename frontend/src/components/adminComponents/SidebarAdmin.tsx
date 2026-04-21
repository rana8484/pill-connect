import { 
  Box, List, ListItem, ListItemIcon, ListItemText, Divider, IconButton 
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import BusinessIcon from "@mui/icons-material/Business";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import type { AppDispatch } from '../../redux/app/store'; 
import { logout } from "../../redux/features/authSlice"; 

interface SidebarProps {
  activeItem?: string;
}

export const SidebarAdmin = ({ activeItem = "dashboard" }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>(); 

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <DashboardIcon fontSize="small" /> },
    { id: "users", label: "User Management", icon: <PeopleIcon fontSize="small" /> },
    { id: "pharmacies", label: "Pharmacies", icon: <BusinessIcon fontSize="small" /> },
    { id: "medications", label: "Medications", icon: <Inventory2Icon fontSize="small" /> },
    { id: "analyticsdonations", label: "Donation Requests", icon: <AssessmentIcon fontSize="small" /> },
    { id: "settings", label: "System Settings", icon: <SettingsIcon fontSize="small" /> },
  ];

  const handleItemClick = (itemId: string) => {
    navigate(`/admin/${itemId}`);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <Box
      sx={{
        width: isOpen ? 256 : 80,
        height: "100vh",
        backgroundColor: "#f0f4f8",
        borderRight: "1px solid #d0dae8",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.3s ease",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          p: 2,
          borderBottom: "1px solid #d0dae8",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {isOpen && <strong>Pill Connect Admin</strong>}
        <IconButton onClick={() => setIsOpen(!isOpen)} size="small">
          {isOpen ? <ChevronLeftIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
        </IconButton>
      </Box>

      <List sx={{ flexGrow: 1, px: 1, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem
            key={item.id}
            onClick={() => handleItemClick(item.id)}
            sx={{
              borderRadius: 1,
              mb: 0.5,
              cursor: "pointer",
              justifyContent: isOpen ? "flex-start" : "center",
              backgroundColor: activeItem === item.id ? "#e8eef8" : "transparent",
              "&:hover": { backgroundColor: "#e8eef8" },
              px: isOpen ? 2 : 1,
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: isOpen ? 40 : 0,
                justifyContent: "center",
              }}
            >
              {item.icon}
            </ListItemIcon>
            {isOpen && <ListItemText primary={item.label} />}
          </ListItem>
        ))}
      </List>

      <Divider />

      <List sx={{ px: 1, py: 2 }}>
        <ListItem
          onClick={handleLogout}
          sx={{
            borderRadius: 1,
            cursor: "pointer",
            justifyContent: isOpen ? "flex-start" : "center",
            "&:hover": { backgroundColor: "#e8eef8" },
            px: isOpen ? 2 : 1,
          }}
        >
          <ListItemIcon sx={{ minWidth: isOpen ? 40 : 0, justifyContent: "center" }}>
            <LogoutIcon fontSize="small" color="error" />
          </ListItemIcon>
          {isOpen && <ListItemText primary="Logout" />}
        </ListItem>
      </List>
    </Box>
  );
};


