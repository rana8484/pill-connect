import { Box, List, ListItem, ListItemIcon, ListItemText, Typography, Divider, IconButton } from '@mui/material';
import PersonIcon from "@mui/icons-material/Person";
import AddIcon from "@mui/icons-material/Add";
import BusinessIcon from "@mui/icons-material/Business";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import LogoutIcon from "@mui/icons-material/Logout";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DashboardIcon from "@mui/icons-material/Dashboard";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/features/authSlice'; 
import type { AppDispatch } from '../../redux/app/store';

interface SidebarProps {
  activeItem?: string;
  onItemClick?: (item: string) => void;
}

export const Sidebar = ({ activeItem = 'dashboard', onItemClick }: SidebarProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>(); 

  const menuItems = [
    { id: "profile", label: "Profile", icon: <PersonIcon fontSize="small" /> },
    { id: "dashboard", label: "Dashboard", icon: <DashboardIcon fontSize="small" /> },
    { id: "add-medication", label: "Add Medication", icon: <AddIcon fontSize="small" /> },
    { id: "pharmacies", label: "Pharmacies", icon: <BusinessIcon fontSize="small" /> },
    { id: "available-medications", label: "Available Medications", icon: <Inventory2Icon fontSize="small" /> },
    { id: "accepted-donations", label: "Accepted for Donation", icon: <CheckCircleIcon fontSize="small" /> },
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  const handleItemClick = (itemId: string) => {
    if (itemId === 'dashboard') {
      navigate('/userdashboard');
    } else if (itemId === 'profile') {
      navigate('/profile');
    } else if (itemId === 'add-medication') {
      navigate('/addmedication'); 
    } else if (itemId === 'pharmacies') {
      navigate('/pharmacies');
    } else if (itemId === 'available-medications') {
      navigate('/availablemedications');
    } else if (itemId === 'accepted-donations') {
      navigate('/accepteddonations');
    } else if (onItemClick) {
      onItemClick(itemId);
    }
  };

  return (
    <Box
      sx={{
        width: isOpen ? 256 : 80,
        height: '100vh',
        backgroundColor: '#f0f4f8',
        borderRight: '1px solid #d0dae8',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        overflow: 'hidden'
      }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid #d0dae8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {isOpen && (
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Pill Connect
            </Typography>
          </Box>
        )}
        <IconButton
          onClick={() => setIsOpen(!isOpen)}
          size="small"
          sx={{ ml: "auto" }}
        >
          {isOpen ? <ChevronLeftIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
        </IconButton>
      </Box>

      <List sx={{ flexGrow: 1, px: 1, py: 2 }}>
        {menuItems.map((item) => (
          <ListItem
            key={item.id}
            onClick={() => handleItemClick(item.id)}
            title={!isOpen ? item.label : undefined}
            sx={{
              borderRadius: 1,
              mb: 0.5,
              cursor: 'pointer',
              justifyContent: isOpen ? 'flex-start' : 'center',
              backgroundColor: activeItem === item.id ? '#e8eef8' : 'transparent',
              '&:hover': {
                backgroundColor: '#e8eef8'
              },
              px: isOpen ? 2 : 1
            }}
          >
            <ListItemIcon sx={{ minWidth: isOpen ? 40 : 0, justifyContent: 'center' }}>
              {item.icon}
            </ListItemIcon>
            {isOpen && <ListItemText primary={item.label} />}
          </ListItem>
        ))}
      </List>

      <Divider />

      <List sx={{ px: 1, py: 2 }}>
        <ListItem
          title={!isOpen ? 'Logout' : undefined}
          onClick={handleLogout}
          sx={{
            borderRadius: 1,
            cursor: 'pointer',
            justifyContent: isOpen ? 'flex-start' : 'center',
            '&:hover': {
              backgroundColor: '#e8eef8'
            },
            px: isOpen ? 2 : 1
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

