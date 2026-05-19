export type NotificationType =
  | 'task.created'
  | 'task.updated'
  | 'task.completed'
  | 'calendar.created'
  | 'calendar.reminder'
  | 'property.date.reminder'
  | 'alert.overdue.payment'
  | 'alert.contract.expiring'
  | 'alert.maintenance.scheduled'
  | 'ai_post.completed'
  | 'ai_post.failed'
  | 'social.publish.completed'
  | 'social.publish.failed';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}
