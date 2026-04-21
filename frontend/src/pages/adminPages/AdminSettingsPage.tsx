import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  CardActions,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormControlLabel,
  Switch,
  Alert,
  Snackbar,
  CircularProgress,
  Tabs,
  Tab,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  LinearProgress,
} from '@mui/material';
import {
  Send,
  Save,
  Warning,
  Info,
  Email,
  Notifications,
  Settings as SettingsIcon,
  Backup,
  Restore,
  CheckCircle,
  Person,
  Business,
  Download,
  Upload,
  History,
  Medication as MedicationIcon,
} from '@mui/icons-material';
import { SidebarAdmin } from '../../components/adminComponents/SidebarAdmin';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../redux/app/store';
import { adminApi } from '../../api/admin';
import { AdminHeader } from '../../components/adminComponents/AdminHeader';
import type { BackupListItem, BackupResult, RestoreResult } from '../../types/admin';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export const SystemSettingsAdmin = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const [announcement, setAnnouncement] = useState({
    title: '',
    message: '',
    priority: 'normal',
    target: 'all' as 'all' | 'users' | 'pharmacies' | 'admins',
    sendPush: true,
  });
  
  const [emailBroadcast, setEmailBroadcast] = useState({
    subject: '',
    body: '',
    recipientType: 'all',
  });
  
  const [systemConfig, setSystemConfig] = useState({
    maintenanceMode: false,
    allowNewRegistrations: true,
    allowDonations: true,
  });
  
  const [sendAnnouncementDialog, setSendAnnouncementDialog] = useState(false);
  const [sendEmailDialog, setSendEmailDialog] = useState(false);
  const [backupDialog, setBackupDialog] = useState(false);
  const [restoreDialog, setRestoreDialog] = useState(false);
  
  const [backupStep, setBackupStep] = useState(0);
  const [backupProgress, setBackupProgress] = useState(0);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);

  const [backupData, setBackupData] = useState<BackupResult | null>(null);
  const [backupHistory, setBackupHistory] = useState<BackupListItem[]>([]);
  
  useEffect(() => {
    if (tabValue === 3) {
      loadBackupHistory();
    }
  }, [tabValue]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  useEffect(() => {
    loadSystemConfig();
  }, []);
  
  const loadSystemConfig = async () => {
    try {
      setLoading(true);
      const config = await adminApi.getSystemConfig();
      setSystemConfig(config);
    } catch (error) {
      console.error('Error loading system config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendAnnouncement = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!announcement.title.trim() || !announcement.message.trim()) {
        throw new Error('Title and message are required');
      }
      
      const announcementPayload = {
        title: announcement.title,
        message: announcement.message,
        priority: announcement.priority,
        target: announcement.target,
      };
      
      await adminApi.sendAnnouncementNotification(announcementPayload);
      
      setSuccessMessage(`Announcement sent as notification to ${announcement.target}!`);
      setAnnouncement({
        title: '',
        message: '',
        priority: 'normal',
        target: 'all',
        sendPush: true,
      });
      setSendAnnouncementDialog(false);
      
    } catch (error: any) {
      setError(error.message || 'Failed to send announcement');
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmailBroadcast = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!emailBroadcast.subject.trim()) {
        throw new Error('Subject is required');
      }
      
      if (!emailBroadcast.body.trim()) {
        throw new Error('Email body is required');
      }
      
      const response = await adminApi.sendEmailBroadcast({
        subject: emailBroadcast.subject,
        body: emailBroadcast.body,
        recipientType: emailBroadcast.recipientType as 'all' | 'users' | 'pharmacies' | 'admins',
      });
      
      setSuccessMessage(
        `✅ Email broadcast initiated successfully!
        Sent to: ${response.summary.successfullySent} recipients
        Failed: ${response.summary.failedToSend} recipients
        Total: ${response.summary.totalRecipients} recipients`
      );
      
      setEmailBroadcast({
        subject: '',
        body: '',
        recipientType: 'all',
      });
      
      setSendEmailDialog(false);
      
    } catch (error: any) {
      console.error('Email broadcast error:', error);
      setError(error.message || 'Failed to send email broadcast');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSaveSystemConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await adminApi.updateSystemConfig(systemConfig);
      
      if (result.success) {
        setSuccessMessage('System configuration saved successfully!');
      } else {
        setError('Failed to save configuration');
      }
      
    } catch (error: any) {
      setError(error.message || 'Failed to save system configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleStartBackup = async () => {
  try {
    setBackupStep(1);
    setBackupProgress(0);
    
    const progressInterval = setInterval(() => {
      setBackupProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 300);
    
    const result = await adminApi.createBackup();
    
    clearInterval(progressInterval);
    setBackupProgress(100);
    setBackupStep(2);
    setBackupData(result);
    
    loadBackupHistory();
    
    setTimeout(() => {
      setSuccessMessage(`Backup created successfully! ${result.summary.users} users, ${result.summary.pharmacies} pharmacies, ${result.summary.userMedications + result.summary.pharmacyMedications} medications`);
    }, 500);
    
  } catch (error: any) {
    setError(`Backup failed: ${error.message}`);
    setBackupStep(0);
    setBackupProgress(0);
  }
};

const handleRestore = async () => {
  if (!restoreFile) {
    setError('Please select a backup file');
    return;
  }
  
  try {
    setLoading(true);
    
    if (!window.confirm(`⚠️ CRITICAL WARNING\n\nThis will merge backup data with existing system data. Current data will be preserved.\n\nAre you absolutely sure you want to restore from: ${restoreFile.name}?`)) {
      setLoading(false);
      return;
    }
    
    const result: RestoreResult = await adminApi.restoreBackup(restoreFile);
    
    if (result.success) {
      const summary = result.summary;
      setSuccessMessage(
        `✅ System restored successfully!\n` +
        `Restored: ${summary.totalRestored} records\n` +
        `Skipped: ${summary.totalSkipped} records\n` +
        `Errors: ${summary.totalErrors}`
      );
      setRestoreDialog(false);
      setRestoreFile(null);
    } else {
      setError(`Restore failed: ${result.message}`);
    }
    
  } catch (error: any) {
    setError(`Restore failed: ${error.message}`);
  } finally {
    setLoading(false);
  }
};

const loadBackupHistory = async () => {
  try {
    const history = await adminApi.getBackupList();
    setBackupHistory(history.backups || []);
  } catch (error) {
    console.error('Error loading backup history:', error);
  }
};

const downloadBackup = () => {
  if (!backupData || !backupData.data) {
    setError('No backup data available to download');
    return;
  }
  
  try {
    const dataStr = backupData.data;
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', backupData.fileName || `pill-connect-backup-${new Date().toISOString()}.json`);
    linkElement.click();
    
    setSuccessMessage(`Backup downloaded: ${backupData.fileName}`);
    setBackupDialog(false);
    setBackupStep(0);
    setBackupProgress(0);
    setBackupData(null);
    
  } catch (error) {
    setError('Failed to download backup');
  }
};
  
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <SidebarAdmin activeItem="settings" />
      
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        flexGrow: 1,
        width: 'calc(100vw - 256px)',
        height: '100vh',
        overflow: 'hidden',
      }}>
        <Box sx={{ 
          backgroundColor: 'white',
          borderBottom: '1px solid #e0e0e0',
        }}>
          <AdminHeader 
            title="System Settings" 
            subtitle="Manage system-wide configurations and announcements"
          />
        </Box>
        
        <Box sx={{ borderBottom: 1, borderColor: 'divider', backgroundColor: 'white' }}>
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ px: 2 }}
          >
            <Tab 
              icon={<Notifications />} 
              iconPosition="start" 
              label="Announcements" 
            />
            <Tab 
              icon={<Email />} 
              iconPosition="start" 
              label="Email Broadcast" 
            />
            <Tab 
              icon={<SettingsIcon />} 
              iconPosition="start" 
              label="System Configurations" 
            />
            <Tab 
              icon={<Backup />} 
              iconPosition="start" 
              label="Backup/Restore" 
            />
          </Tabs>
        </Box>
        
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
          autoHideDuration={4000} 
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
          height: 'calc(100vh - 180px)',
        }}>
          
          <TabPanel value={tabValue} index={0}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
              <Box sx={{ flex: 1 }}>
                <Card sx={{ height: '100%' }}>
                  <CardHeader 
                    title="Create Announcement"
                    subheader="Send alerts to all or specific user groups"
                    avatar={<Notifications color="primary" />}
                  />
                  <CardContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <TextField
                        fullWidth
                        label="Title"
                        value={announcement.title}
                        onChange={(e) => setAnnouncement({...announcement, title: e.target.value})}
                        placeholder="Important system update"
                        required
                      />
                      
                      <TextField
                        fullWidth
                        label="Message"
                        value={announcement.message}
                        onChange={(e) => setAnnouncement({...announcement, message: e.target.value})}
                        multiline
                        rows={4}
                        placeholder="Enter announcement details..."
                        required
                      />
                      
                      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                        
                        <FormControl sx={{ flex: 1 }}>
                          <InputLabel>Target Audience</InputLabel>
                          <Select
                            value={announcement.target}
                            label="Target Audience"
                            onChange={(e) => setAnnouncement({...announcement, target: e.target.value})}
                          >
                            <MenuItem value="all">All Users</MenuItem>
                            <MenuItem value="users">Patients Only</MenuItem>
                            <MenuItem value="pharmacies">Pharmacies Only</MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                    </Box>
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button
                      variant="contained"
                      startIcon={<Send />}
                      onClick={() => setSendAnnouncementDialog(true)}
                      disabled={!announcement.title.trim() || !announcement.message.trim()}
                      fullWidth
                    >
                      Send Announcement
                    </Button>
                  </CardActions>
                </Card>
              </Box>
            </Box>
          </TabPanel>
          
          <TabPanel value={tabValue} index={1}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
              <Box sx={{ flex: 2 }}>
                <Card sx={{ height: '100%' }}>
                  <CardHeader 
                    title="Email Broadcast"
                    subheader="Send emails to all users or specific groups"
                    avatar={<Email color="primary" />}
                  />
                  <CardContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <TextField
                        fullWidth
                        label="Subject"
                        value={emailBroadcast.subject}
                        onChange={(e) => setEmailBroadcast({...emailBroadcast, subject: e.target.value})}
                        placeholder="Important update from Pill Connect"
                        required
                      />
                      
                      <FormControl fullWidth>
                        <InputLabel>Recipient Type</InputLabel>
                        <Select
                          value={emailBroadcast.recipientType}
                          label="Recipient Type"
                          onChange={(e) => setEmailBroadcast({...emailBroadcast, recipientType: e.target.value})}
                        >
                          <MenuItem value="all">All Users</MenuItem>
                          <MenuItem value="users">Patients Only</MenuItem>
                          <MenuItem value="pharmacies">Pharmacies Only</MenuItem>
                          <MenuItem value="admins">Admins Only</MenuItem>
                        </Select>
                      </FormControl>
                      
                      <TextField
                        fullWidth
                        label="Email Body"
                        value={emailBroadcast.body}
                        onChange={(e) => setEmailBroadcast({...emailBroadcast, body: e.target.value})}
                        multiline
                        rows={8}
                        placeholder="Dear user,..."
                        required
                      />
                    </Box>
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button
                      variant="contained"
                      startIcon={<Send />}
                      onClick={() => setSendEmailDialog(true)}
                      disabled={!emailBroadcast.subject.trim() || !emailBroadcast.body.trim()}
                      fullWidth
                    >
                      Send Email Broadcast
                    </Button>
                  </CardActions>
                </Card>
              </Box>
            </Box>
          </TabPanel>
          
          <TabPanel value={tabValue} index={2}>
            <Card>
              <CardHeader 
                title="System Configuration"
                subheader="Configure system-wide settings"
                avatar={<SettingsIcon color="primary" />}
                action={
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={handleSaveSystemConfig}
                    disabled={loading}
                  >
                    Save Changes
                  </Button>
                }
              />
              <CardContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Warning /> System Status
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                      <Box sx={{ minWidth: 200 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={systemConfig.allowNewRegistrations}
                              onChange={(e) => setSystemConfig({
                                ...systemConfig, 
                                allowNewRegistrations: e.target.checked
                              })}
                            />
                          }
                          label="Allow New Registrations"
                        />
                        <Typography variant="caption" color="text.secondary" display="block">
                          Allow new users to create accounts
                        </Typography>
                      </Box>
                      
                      <Box sx={{ minWidth: 200 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={systemConfig.allowDonations}
                              onChange={(e) => setSystemConfig({
                                ...systemConfig, 
                                allowDonations: e.target.checked
                              })}
                            />
                          }
                          label="Allow Donations"
                        />
                        <Typography variant="caption" color="text.secondary" display="block">
                          Allow medication donations system-wide
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  
                  <Box sx={{ 
                    p: 2, 
                    backgroundColor: '#f5f5f5', 
                    borderRadius: 1,
                    border: '1px solid #e0e0e0'
                  }}>
                    <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Info color="info" fontSize="small" /> Configuration Info
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Changes to system configuration will affect all users immediately. 
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </TabPanel>
 
          <TabPanel value={tabValue} index={3}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
              <Box sx={{ flex: 1 }}>
                <Card sx={{ height: '100%' }}>
                  <CardHeader 
                    title="System Backup"
                    subheader="Create a backup of all system data"
                    avatar={<Backup color="primary" />}
                  />
                  <CardContent>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <Person />
                        </ListItemIcon>
                        <ListItemText 
                          primary="User Data" 
                          secondary="All user accounts, profiles, and medications"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <Business />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Pharmacy Data" 
                          secondary="Pharmacy accounts and inventory"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <MedicationIcon />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Medication Data" 
                          secondary="All medications and donation history"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <History />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Transaction Logs" 
                          secondary="Donation requests and notifications"
                        />
                      </ListItem>
                    </List>
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button
                      variant="contained"
                      startIcon={<Backup />}
                      onClick={() => setBackupDialog(true)}
                      fullWidth
                    >
                      Create Backup
                    </Button>
                  </CardActions>
                </Card>
              </Box>
              
              <Box sx={{ flex: 1 }}>
                <Card sx={{ height: '100%' }}>
                  <CardHeader 
                    title="System Restore"
                    subheader="Restore from a backup file"
                    avatar={<Restore color="primary" />}
                  />
                  <CardContent>
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        ⚠️ IMPORTANT
                      </Typography>
                      <Typography variant="body2">
                        Restoring will merge backup data with existing data. Duplicate records will be skipped.
                      </Typography>
                    </Alert>
                    
                    <Box 
                      sx={{ 
                        border: '2px dashed #ccc', 
                        borderRadius: 1, 
                        p: 3, 
                        textAlign: 'center',
                        backgroundColor: restoreFile ? '#f0fff0' : '#fafafa',
                        minHeight: 200,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = '#1976d2';
                        e.currentTarget.style.backgroundColor = '#e3f2fd';
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.currentTarget.style.borderColor = '#ccc';
                        e.currentTarget.style.backgroundColor = restoreFile ? '#f0fff0' : '#fafafa';
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const files = e.dataTransfer.files;
                        if (files.length > 0) {
                          const file = files[0];
                          if (file.type === 'application/json' || file.name.endsWith('.json')) {
                            setRestoreFile(file);
                          } else {
                            setError('Please select a JSON backup file');
                          }
                        }
                        e.currentTarget.style.borderColor = '#ccc';
                        e.currentTarget.style.backgroundColor = '#f0fff0';
                      }}
                    >
                      {restoreFile ? (
                        <Box>
                          <CheckCircle color="success" sx={{ fontSize: 48, mb: 1 }} />
                          <Typography variant="body1" gutterBottom>
                            {restoreFile.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {(restoreFile.size / 1024 / 1024).toFixed(2)} MB • 
                            Last modified: {new Date(restoreFile.lastModified).toLocaleDateString()}
                          </Typography>
                          <Button 
                            variant="outlined" 
                            size="small" 
                            sx={{ mt: 1 }}
                            onClick={() => setRestoreFile(null)}
                          >
                            Remove File
                          </Button>
                        </Box>
                      ) : (
                        <Box>
                          <Upload sx={{ fontSize: 48, mb: 1, color: 'text.secondary' }} />
                          <Typography variant="body1" gutterBottom>
                            Drag & drop backup file
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                            or click to browse (JSON format only)
                          </Typography>
                          <input
                            type="file"
                            accept=".json"
                            style={{ display: 'none' }}
                            id="restore-file"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.type === 'application/json' || file.name.endsWith('.json')) {
                                  setRestoreFile(file);
                                } else {
                                  setError('Please select a JSON backup file');
                                }
                              }
                            }}
                          />
                          <label htmlFor="restore-file">
                            <Button variant="outlined" component="span" sx={{ mt: 1 }}>
                              Select Backup File
                            </Button>
                          </label>
                        </Box>
                      )}
                    </Box>
                    
                    <Box sx={{ mt: 2, p: 1.5, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        <strong>File Requirements:</strong> JSON format, created by Pill Connect backup system
                      </Typography>
                    </Box>
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button
                      variant="contained"
                      color="warning"
                      startIcon={<Restore />}
                      onClick={() => setRestoreDialog(true)}
                      disabled={!restoreFile}
                      fullWidth
                    >
                      Restore System
                    </Button>
                  </CardActions>
                </Card>
              </Box>
            </Box>
          </TabPanel>
        </Box>
      </Box>
      
      <Dialog open={sendAnnouncementDialog} onClose={() => setSendAnnouncementDialog(false)}>
        <DialogTitle>Confirm Announcement</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to send this announcement?
            This announcement will be saved to the notification system and delivered to {announcement.target}.
            Users will see this in their notification feed.
          </DialogContentText>
          <Box sx={{ mt: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
            <Typography variant="subtitle1" gutterBottom>
              {announcement.title}
            </Typography>
            <Typography variant="body2">
              {announcement.message}
            </Typography>
            <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={`Target: ${announcement.target}`} size="small" />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSendAnnouncementDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleSendAnnouncement} 
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Send Announcement'}
          </Button>
        </DialogActions>
      </Dialog>
      
      <Dialog open={sendEmailDialog} onClose={() => setSendEmailDialog(false)}>
        <DialogTitle>Confirm Email Broadcast</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will send an email to all {emailBroadcast.recipientType} users.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSendEmailDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleSendEmailBroadcast} 
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Send Emails'}
          </Button>
        </DialogActions>
      </Dialog>
      
      <Dialog 
        open={backupDialog} 
        onClose={() => {
          if (backupStep !== 1) {
            setBackupDialog(false);
            setBackupStep(0);
            setBackupProgress(0);
            setBackupData(null);
          }
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>System Backup</DialogTitle>
        <DialogContent>
          <Stepper activeStep={backupStep} orientation="vertical">
            <Step>
              <StepLabel>Preparing backup</StepLabel>
              <StepContent>
                <Typography variant="body2">
                  Gathering all system data for backup...
                </Typography>
                <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CircularProgress size={20} />
                  <Typography variant="caption">
                    Initializing backup process
                  </Typography>
                </Box>
              </StepContent>
            </Step>
            <Step>
              <StepLabel>Creating backup</StepLabel>
              <StepContent>
                <Box sx={{ mt: 2 }}>
                  <LinearProgress variant="determinate" value={backupProgress} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Typography variant="caption">
                      {backupProgress}% complete
                    </Typography>
                    <Typography variant="caption">
                      {backupProgress < 100 ? 'Processing...' : 'Complete!'}
                    </Typography>
                  </Box>
                  {backupStep === 1 && backupProgress > 0 && (
                    <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
                      Collecting data from all tables...
                    </Typography>
                  )}
                </Box>
              </StepContent>
            </Step>
            <Step>
              <StepLabel>Backup complete</StepLabel>
              <StepContent>
                {backupData ? (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      ✅ Backup created successfully!
                    </Typography>
                    <Typography variant="body2">
                      <strong>File:</strong> {backupData.fileName}<br />
                      <strong>Size:</strong> {backupData.size}<br />
                      <strong>Records:</strong> {backupData.summary?.users || 0} users, {backupData.summary?.pharmacies || 0} pharmacies
                    </Typography>
                  </Alert>
                ) : (
                  <Alert severity="info">
                    Backup completed, preparing download...
                  </Alert>
                )}
              </StepContent>
            </Step>
          </Stepper>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {backupStep === 0 && (
            <>
              <Button onClick={() => setBackupDialog(false)}>Cancel</Button>
              <Button onClick={handleStartBackup} variant="contained">
                Start Backup
              </Button>
            </>
          )}
          {backupStep === 1 && (
            <Button disabled>
              Creating Backup... {backupProgress}%
            </Button>
          )}
          {backupStep === 2 && (
            <>
              <Button onClick={() => {
                setBackupDialog(false);
                setBackupStep(0);
                setBackupProgress(0);
                setBackupData(null);
              }}>
                Close
              </Button>
              <Button 
                variant="contained" 
                startIcon={<Download />}
                onClick={downloadBackup}
                disabled={!backupData}
              >
                Download Backup
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
      
      <Dialog open={restoreDialog} onClose={() => setRestoreDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirm System Restore</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              ⚠️ CRITICAL WARNING
            </Typography>
            <Typography variant="body2">
              This will merge backup data with existing system data. 
              Duplicate records (based on email/ID) will be skipped.
            </Typography>
          </Alert>
          
          <DialogContentText>
            Are you sure you want to restore from this backup file?
            This operation cannot be undone.
          </DialogContentText>
          
          {restoreFile && (
            <Box sx={{ mt: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Backup File Details
              </Typography>
              <Typography variant="body2">
                <strong>File:</strong> {restoreFile.name}
              </Typography>
              <Typography variant="body2">
                <strong>Size:</strong> {(restoreFile.size / 1024 / 1024).toFixed(2)} MB
              </Typography>
              <Typography variant="body2">
                <strong>Type:</strong> {restoreFile.type || 'JSON'}
              </Typography>
              <Typography variant="body2">
                <strong>Modified:</strong> {new Date(restoreFile.lastModified).toLocaleString()}
              </Typography>
            </Box>
          )}
          
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Note:</strong> The restore process will preserve existing passwords and tokens.
              It will only add new records that don't already exist.
            </Typography>
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setRestoreDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleRestore} 
            variant="contained" 
            color="warning"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Confirm Restore'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SystemSettingsAdmin;