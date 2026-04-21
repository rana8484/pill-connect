import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { ObjectType, Field, Int, registerEnumType, GraphQLISODateTime } from '@nestjs/graphql';
import { GraphQLJSON } from 'graphql-type-json';
import { User } from '../users/user.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';

export enum NotificationType {
  MEDICATION_EXPIRED = 'medication_expired',
  ANNOUNCEMENT = 'announcement',
}

export enum NotificationStatus {
  UNREAD = 'unread',
  READ = 'read',
}

registerEnumType(NotificationType, {
  name: 'NotificationType',
  description: 'Type of notification',
});

registerEnumType(NotificationStatus, {
  name: 'NotificationStatus',
  description: 'Status of notification',
});

@ObjectType()
@Entity('notifications')
export class Notification {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field(() => NotificationType)
  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Field()
  @Column()
  title: string;

  @Field()
  @Column('text')
  message: string;

  @Field(() => NotificationStatus)
  @Column({ type: 'enum', enum: NotificationStatus, default: NotificationStatus.UNREAD })
  status: NotificationStatus;

  @Column({ name: 'user_id', nullable: true })
  userId?: number;

  @Column({ name: 'pharmacy_id', nullable: true })
  pharmacyId?: number;

  @Field(() => Boolean)
  @Column({ type: 'boolean', default: false })
  dismissed: boolean;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Pharmacy, { nullable: true })
  @JoinColumn({ name: 'pharmacy_id' })
  pharmacy: Pharmacy;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ type: 'jsonb', nullable: true, default: {} })
  metadata: Record<string, any>; 

  @Field(() => GraphQLISODateTime)
  @CreateDateColumn()
  createdAt: Date;
}
