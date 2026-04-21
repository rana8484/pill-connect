import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Pharmacy } from '../pharmacies/pharmacy.entity';

export enum PharmacyMedicationStatus {
  AVAILABLE = 'available',
  DISPENSED = 'dispensed',
  EXPIRED = 'expired',
}

@Entity('pharmacy_medications')
export class PharmacyMedication {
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

   @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ type: 'enum', enum: PharmacyMedicationStatus, default: PharmacyMedicationStatus.AVAILABLE })
  status: PharmacyMedicationStatus;   

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Pharmacy, (pharmacy) => pharmacy.medications, { onDelete: 'CASCADE' })
  pharmacy: Pharmacy;
}
