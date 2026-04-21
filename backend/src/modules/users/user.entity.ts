import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { UserMedication } from '../user-medications/user-medication.entity';
import { DonationRequest } from '../donation-requests/donation-request.entity';
import { Notification } from '../notifications/notification.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  fullName: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  password: string;

  @Column({ default: 'user' })
  role: string; 

  @Column({ unique: true })
  phone: string;

  @Column({ type: 'date', nullable: true })
  dateOfBirth: string;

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

  @OneToMany(() => UserMedication, (med) => med.user, { cascade: true })
  medications: UserMedication[];

  @OneToMany(() => DonationRequest, (donation) => donation.user)
  donationRequests: DonationRequest[];

  @OneToMany(() => Notification, (notification) => notification.user, {
    cascade: true,
    onDelete: 'CASCADE'
  })
  notifications: Notification[];
}

