import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private api: ApiService) {}

  getNotifications(params?: any) {
    return this.api.get<any>('notifications', params);
  }

  markAsRead(id: string) {
    return this.api.put<any>(`notifications/${id}/read`, {});
  }

  markAllAsRead() {
    return this.api.put<any>('notifications/read-all', {});
  }

  loadUnreadCount() {
    this.api.get<any>('notifications', { isRead: false, limit: 1 }).subscribe({
      next: (res: any) => {
        this.unreadCountSubject.next(res.unreadCount || 0);
      },
    });
  }

  setUnreadCount(count: number) {
    this.unreadCountSubject.next(count);
  }
}
