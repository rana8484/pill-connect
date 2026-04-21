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
import { useEffect, useState } from "react";
import { adminApi } from "../../api/admin";
import { EditUserModal } from "./EditUserModal";
import type { User } from "../../types/User";

export function UsersTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await adminApi.getUsers();
      console.log("Loaded users:", list);
      
      const transformedUsers = list.map(user => ({
        ...user,
        createdAt: user.createdAt instanceof Date 
          ? user.createdAt 
          : user.createdAt 
            ? new Date(user.createdAt) 
            : new Date(),
        dateOfBirth: user.dateOfBirth 
          ? String(user.dateOfBirth) 
          : undefined,
      }));
      
      setUsers(transformedUsers);
    } catch (err: any) {
      setError(err.message || "Failed to load users");
      console.error("Error loading users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (id: number) => {
    if (
      !confirm("Are you sure you want to delete this user? This action cannot be undone.")
    )
      return;

    try {
      await adminApi.deleteUser(id);
      await loadUsers();
    } catch (err: any) {
      alert("Failed to delete user: " + err.message);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "error";
      case "user":
        return "primary";
      default:
        return "default";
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
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Date of Birth</TableCell>
              <TableCell>Registered</TableCell>
              <TableCell>Role</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                  <Typography color="text.secondary">
                    No users found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const relativeTime = getRelativeTime(user.createdAt);
                
                return (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.id}</TableCell>

                    <TableCell>
                      <Box display="flex" gap={1} alignItems="center">
                        <Avatar
                          sx={{
                            bgcolor: user.role === "admin" ? "error.main" : "primary.main",
                            width: 36,
                            height: 36,
                            fontSize: "0.875rem",
                          }}
                        >
                          {user.fullName?.[0]?.toUpperCase() || "U"}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {user.fullName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {user.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{user.email}</Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">{user.phone || "-"}</Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(user.dateOfBirth)}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Tooltip title={formatDateTime(user.createdAt)} arrow>
                        <Box>
                          <Typography variant="body2">
                            {formatDate(user.createdAt)}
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

                    <TableCell>
                      <Chip
                        label={user.role.toUpperCase()}
                        color={getRoleColor(user.role)}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: "0.75rem",
                          minWidth: 70,
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <IconButton
                        onClick={() => setSelected(user)}
                        size="small"
                        title="Edit user"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>

                      {user.role !== "admin" && (
                        <IconButton
                          color="error"
                          onClick={() => handleDelete(user.id)}
                          size="small"
                          title="Delete user"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {selected && (
        <EditUserModal
          user={selected}
          handleClose={() => {
            setSelected(null);
            loadUsers();
          }}
        />
      )}
    </>
  );
}
