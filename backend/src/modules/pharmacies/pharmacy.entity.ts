import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { PharmacyMedication } from '../pharmacy-medications/pharmacy-medication.entity';
import { DonationRequest } from '../donation-requests/donation-request.entity';
import { Notification } from '../notifications/notification.entity';

@Entity('pharmacies')
export class Pharmacy {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  password: string;

  @Column('decimal', { precision: 10, scale: 7 })
  latitude: number;

  @Column('decimal', { precision: 10, scale: 7 })
  longitude: number;

  @Column({ unique: true, nullable: false, default: '0000000000' })
  phone: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'text', nullable: true })
  resetOtpHash: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  resetOtpExpiry: Date | null;

  @Column({ type: 'text', nullable: true })
  refreshToken: string | null; 

  @Column({ type: 'timestamptz', nullable: true })
  refreshTokenExpiry: Date | null; 

  @OneToMany(() => PharmacyMedication, (med) => med.pharmacy, { cascade: true })
  medications: PharmacyMedication[];

  @OneToMany(() => DonationRequest, (donation) => donation.pharmacy)
  donationRequests: DonationRequest[];

  @OneToMany(() => Notification, (notification) => notification.pharmacy, {
    cascade: true,
    onDelete: 'CASCADE'
  })
  notifications: Notification[];
}
