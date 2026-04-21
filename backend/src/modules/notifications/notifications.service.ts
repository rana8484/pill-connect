import { Injectable, NotFoundException } from '@nestjs/common'; 
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType, NotificationStatus } from './notification.entity';
import { User } from '../users/user.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  async createUserMedicationExpiryNotification(
    user: User,
    medicationName: string,
    medicationId: number,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      type: NotificationType.MEDICATION_EXPIRED,
      title: 'Medication Expired',
      message: `Your medication "${medicationName}" has expired. Please dispose of it properly.`,
      userId: user.id,
      metadata: { medicationId, medicationName, type: 'user_medication' },
    });

    return await this.notificationRepository.save(notification);
  }

  async createPharmacyMedicationExpiryNotification(
    pharmacy: Pharmacy,
    medicationName: string,
    medicationId: number,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      type: NotificationType.MEDICATION_EXPIRED,
      title: 'Medication Expired',
      message: `Your medication "${medicationName}" has expired. Please update its status.`,
      pharmacyId: pharmacy.id,
      metadata: { medicationId, medicationName, type: 'pharmacy_medication' },
    });

    return await this.notificationRepository.save(notification);
  }

  async getUserNotifications(userId: number): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { userId, dismissed: false },
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }

  async getPharmacyNotifications(pharmacyId: number): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { pharmacyId, dismissed: false },
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }

  async dismissNotification(notificationId: number): Promise<void> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId }
    });
    if (!notification) throw new NotFoundException(`Notification not found`);

    notification.dismissed = true;
    await this.notificationRepository.save(notification);
  }

  async markAsRead(notificationId: number): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId }
    });
    
    if (!notification) {
      throw new NotFoundException(`Notification with id ${notificationId} not found`);
    }
    
    notification.status = NotificationStatus.READ;
    return await this.notificationRepository.save(notification);
  }

  async markAllAsRead(userId?: number, pharmacyId?: number): Promise<void> {
    const where: any = {};
    if (userId) {
      where.userId = userId;
    }
    if (pharmacyId) {
      where.pharmacyId = pharmacyId;
    }
    
    await this.notificationRepository.update(
      where,
      { status: NotificationStatus.READ }
    );
  }

  async getUnreadCount(userId?: number, pharmacyId?: number): Promise<number> {
    const where: any = { status: NotificationStatus.UNREAD };
    if (userId) {
      where.userId = userId;
    }
    if (pharmacyId) {
      where.pharmacyId = pharmacyId;
    }
    
    return this.notificationRepository.count({ where });
  }
}