import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  ManyToOne, 
  JoinColumn,
  CreateDateColumn, 
  UpdateDateColumn
} from 'typeorm';
import { User } from '../users/user.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { UserMedication } from '../user-medications/user-medication.entity';

export enum DonationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  RECEIVED = 'received',
  CANCELLED = 'cancelled',
}

@Entity('donation_requests')
export class DonationRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Pharmacy, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pharmacy_id' })
  pharmacy: Pharmacy;

  @ManyToOne(() => UserMedication, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usermed_id' })
  userMedication: UserMedication;

  @Column({
    type: 'enum',
    enum: DonationStatus,
    default: DonationStatus.PENDING
  })
  status: DonationStatus;

  @CreateDateColumn({ nullable: true })
  createdAt?: Date; 

  @UpdateDateColumn({ nullable: true })
  updatedAt?: Date;
}
