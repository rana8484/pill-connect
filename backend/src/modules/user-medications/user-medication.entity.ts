import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { DonationRequest } from '../donation-requests/donation-request.entity';

export enum MedicationStatus {
  ACTIVE = 'active',
  AVAILABLE_FOR_DONATION = 'available_for_donation',
  DONATED = 'donated',
  EXPIRED = 'expired', 
}

@Entity('user_medications')
export class UserMedication {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  type: string; 

  @Column()
  dose: string;

  @Column({ type: 'date' })
  expiryDate: string;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ type: 'enum', enum: MedicationStatus, default: MedicationStatus.ACTIVE })
  status: MedicationStatus; 

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.medications, { onDelete: 'CASCADE' })
  user: User;

  @OneToMany(() => DonationRequest, (donation) => donation.userMedication)
  donationRequests: DonationRequest[];
}

