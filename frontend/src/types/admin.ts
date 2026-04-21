
export interface BackupResult {
  success: boolean;
  message: string;
  backupId: string;
  fileName: string;
  size: string;
  data: string;
  downloadUrl: string;
  timestamp: string;
  summary: {
    users: number;
    pharmacies: number;
    userMedications: number;
    pharmacyMedications: number;
    donationRequests: number;
    notifications: number;
  };
}

export interface RestoreResult {
  success: boolean;
  message: string;
  restoredAt: string;
  backupUsed: string;
  summary: {
    totalRestored: number;
    totalSkipped: number;
    totalErrors: number;
    details: {
      users: { restored: number; skipped: number; errors: string[] };
      pharmacies: { restored: number; skipped: number; errors: string[] };
      userMedications: { restored: number; skipped: number; errors: string[] };
      pharmacyMedications: { restored: number; skipped: number; errors: string[] };
      donationRequests: { restored: number; skipped: number; errors: string[] };
      notifications: { restored: number; skipped: number; errors: string[] };
    };
  };
}

export interface BackupListItem {
  id: string;
  name: string;
  date: string;
  size: string;
  records: {
    users: number;
    pharmacies: number;
    medications: number;
    donations: number;
  };
}