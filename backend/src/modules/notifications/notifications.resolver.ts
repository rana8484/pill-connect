import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Notification } from './notification.entity';
import { NotificationService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt/jwt-auth.guard'; 

@Resolver(() => Notification)
export class NotificationResolver {
  constructor(private readonly notificationService: NotificationService) {}

  @Query(() => [Notification], {
    description: 'Get notifications for user or pharmacy',
  })
  @UseGuards(JwtAuthGuard)
  async notifications(
    @Args('userId', { type: () => Int, nullable: true }) userId?: number,
    @Args('pharmacyId', { type: () => Int, nullable: true }) pharmacyId?: number,
  ) {
    if (userId) {
      return this.notificationService.getUserNotifications(userId);
    }
    if (pharmacyId) {
      return this.notificationService.getPharmacyNotifications(pharmacyId);
    }
    return [];
  }

  @Query(() => Int, {
    description: 'Get count of unread notifications',
  })
  @UseGuards(JwtAuthGuard)
  async unreadNotificationCount(
    @Args('userId', { type: () => Int, nullable: true }) userId?: number,
    @Args('pharmacyId', { type: () => Int, nullable: true }) pharmacyId?: number,
  ) {
    return this.notificationService.getUnreadCount(userId, pharmacyId);
  }

  @Mutation(() => Notification, {
    description: 'Mark a notification as read',
  })
  @UseGuards(JwtAuthGuard)
  async markNotificationAsRead(@Args('id', { type: () => Int }) id: number) {
    return this.notificationService.markAsRead(id);
  }

  @Mutation(() => Boolean, {
    description: 'Mark all notifications as read',
  })
  @UseGuards(JwtAuthGuard)
  async markAllNotificationsAsRead(
    @Args('userId', { type: () => Int, nullable: true }) userId?: number,
    @Args('pharmacyId', { type: () => Int, nullable: true }) pharmacyId?: number,
  ) {
    await this.notificationService.markAllAsRead(userId, pharmacyId);
    return true;
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async dismissNotification(@Args('id', { type: () => Int }) id: number) {
    await this.notificationService.dismissNotification(id);
    return true;
  }

}

