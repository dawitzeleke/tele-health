import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Notification } from '@prisma/client';

export interface CreateNotificationDto {
  message: string;
  url: string;
  sentForId: string;
}

@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new notification (not exposed in controller, used internally)
   */
  async create(dto: CreateNotificationDto): Promise<Notification> {
    return this.prisma.notification.create({
      data: {
        message: dto.message,
        url: dto.url,
        sentForId: dto.sentForId,
      },
    });
  }

  /**
   * Get all notifications for a specific user
   */
  async getAll(userId: string): Promise<Notification[]> {
    return this.prisma.notification.findMany({
      where: {
        sentForId: userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Delete a single notification by ID
   */
  async delete(notificationId: string, userId: string): Promise<{ message: string }> {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    // Check if the user owns this notification
    if (notification.sentForId !== userId) {
      throw new ForbiddenException('Not authorized to delete this notification');
    }

    await this.prisma.notification.delete({
      where: { id: notificationId },
    });

    return { message: 'Notification deleted successfully' };
  }

  /**
   * Delete all notifications for a specific user
   */
  async deleteAll(userId: string): Promise<{ message: string; count: number }> {
    const result = await this.prisma.notification.deleteMany({
      where: {
        sentForId: userId,
      },
    });

    return {
      message: 'All notifications deleted successfully',
      count: result.count,
    };
  }

  /**
   * Mark all notifications as seen for a specific user
   */
  async markAllAsSeen(userId: string): Promise<{ count: number }> {
    const result = await this.prisma.notification.updateMany({
      where: {
        sentForId: userId,
        isSeen: false,
      },
      data: {
        isSeen: true,
      },
    });

    return { count: result.count };
  }

  /**
   * Mark a single notification as seen
   */
  async markSingleAsSeen(notificationId: string, userId: string): Promise<Notification> {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    // Check if the user owns this notification
    if (notification.sentForId !== userId) {
      throw new ForbiddenException('Not authorized to update this notification');
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        isSeen: true,
      },
    });
  }
}
