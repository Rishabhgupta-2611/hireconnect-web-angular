import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { DatePipe, NgClass, NgFor, NgIf } from '@angular/common';
import { NotificationService } from '../../../core/services/notification';
import {
  NotificationResponse,
  NotificationRequest,
  NotificationStatusUpdateRequest,
  NotificationStatus,
  NotificationChannel,
  NotificationType,
  EmailRequest,
  EmailDeliveryResponse
} from '../../../core/models/notification.model';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { UserDisplayService, UserDisplayOption } from '../../../core/services/user-display';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, ReactiveFormsModule, FormsModule],
  templateUrl: './notifications.html'
})
export class Notifications implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private fb = inject(FormBuilder);
  userDisplay = inject(UserDisplayService);
  private unreadSub?: Subscription;

  notifications: NotificationResponse[] = [];
  unreadCount = 0;
  isLoading = true;
  errorMessage = '';
  successMessage = '';

  // Admin functionality
  showCreateForm = false;
  createNotificationForm!: FormGroup;
  selectedFilterUserId = '';
  isSubmitting = false;

  /** Per-notification status tracking: notificationId → selected status */
  notifStatusMap: Record<string, NotificationStatus> = {};

  // Recipient type for create form
  recipientType: 'CANDIDATE' | 'RECRUITER' = 'CANDIDATE';

  notificationTypes = Object.values(NotificationType);
  notificationChannels = Object.values(NotificationChannel);
  notificationStatuses = Object.values(NotificationStatus);

  get selectedChannel(): NotificationChannel {
    return this.createNotificationForm?.get('channel')?.value;
  }

  get isEmailChannel(): boolean {
    return this.selectedChannel === NotificationChannel.EMAIL;
  }

  /** Current recipient options based on recipientType */
  get recipientOptions(): UserDisplayOption[] {
    return this.recipientType === 'CANDIDATE'
      ? this.userDisplay.candidateOptions
      : this.userDisplay.recruiterOptions;
  }

  ngOnInit(): void {
    this.initializeForms();
    this.loadNotifications();
    this.notificationService.refreshUnreadCount();
    this.unreadSub = this.notificationService.unreadCount$.subscribe(
      (count) => this.unreadCount = count
    );
    this.userDisplay.loadAll().subscribe();
  }

  ngOnDestroy(): void {
    this.unreadSub?.unsubscribe();
  }

  initializeForms(): void {
    this.createNotificationForm = this.fb.group({
      userId: [''],
      type: [NotificationType.SYSTEM_ALERT, [Validators.required]],
      channel: [NotificationChannel.IN_APP, [Validators.required]],
      title: ['', [Validators.required]],
      message: ['', [Validators.required]],
      // EMAIL-specific fields
      to: [''],
      subject: [''],
      body: ['']
    });

    // Set up dynamic validators based on channel selection
    this.createNotificationForm.get('channel')?.valueChanges.subscribe((channel: NotificationChannel) => {
      this.onChannelChange(channel);
    });

    // Initialize validators for default channel (IN_APP)
    this.onChannelChange(NotificationChannel.IN_APP);
  }

  onChannelChange(channel: NotificationChannel): void {
    const userId = this.createNotificationForm.get('userId')!;
    const title = this.createNotificationForm.get('title')!;
    const message = this.createNotificationForm.get('message')!;
    const to = this.createNotificationForm.get('to')!;
    const subject = this.createNotificationForm.get('subject')!;
    const body = this.createNotificationForm.get('body')!;

    if (channel === NotificationChannel.EMAIL) {
      // EMAIL: to, subject, body required; userId optional; title/message not used
      userId.clearValidators();
      title.clearValidators();
      message.clearValidators();
      to.setValidators([Validators.required, Validators.email]);
      subject.setValidators([Validators.required]);
      body.setValidators([Validators.required]);
    } else {
      // IN_APP: userId, title, message required; to/subject/body not used
      userId.setValidators([Validators.required]);
      title.setValidators([Validators.required]);
      message.setValidators([Validators.required]);
      to.clearValidators();
      subject.clearValidators();
      body.clearValidators();
    }

    // Update validity without emitting further events
    userId.updateValueAndValidity({ emitEvent: false });
    title.updateValueAndValidity({ emitEvent: false });
    message.updateValueAndValidity({ emitEvent: false });
    to.updateValueAndValidity({ emitEvent: false });
    subject.updateValueAndValidity({ emitEvent: false });
    body.updateValueAndValidity({ emitEvent: false });
  }

  /**
   * ISSUE 2 FIX: When a user is selected in the EMAIL channel's "Link to User" dropdown,
   * auto-fill the "To (Email)" field from the selected user's profile email.
   */
  onEmailUserSelected(userId: string): void {
    if (!userId) return; // "No user linked" selected

    // Look up the email from user display maps
    const candidate = this.userDisplay.candidateMap[userId];
    const recruiter = this.userDisplay.recruiterMap[userId];
    const email = candidate?.email || recruiter?.email || '';

    if (email) {
      this.createNotificationForm.patchValue({ to: email });
    }
  }

  /**
   * ISSUE 2 FIX (IN_APP): When a recipient is selected in IN_APP channel,
   * no email needed, but this method exists for symmetry with the email workflow.
   */
  onInAppRecipientSelected(userId: string): void {
    // No-op for IN_APP — userId binding is handled by formControlName
  }

  loadNotifications(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.notificationService.getMyNotifications().subscribe({
      next: (data) => {
        this.notifications = data;
        this.isLoading = false;
        this.initNotifStatusMap();
      },
      error: (err) => {
        if (err.status === 401) {
          this.errorMessage = 'Session expired. Please log in again.';
        } else if (err.status === 403) {
          this.errorMessage = 'You do not have permission to view notifications.';
        } else {
          this.errorMessage = 'Failed to load notifications.';
        }
        this.isLoading = false;
      }
    });
  }

  /** ISSUE 3 FIX: Initialize per-notification status map from current data */
  private initNotifStatusMap(): void {
    this.notifStatusMap = {};
    for (const n of this.notifications) {
      this.notifStatusMap[n.notificationId] = n.status;
    }
  }

  // User methods
  markAsRead(notificationId: string): void {
    this.notificationService.markAsRead(notificationId).subscribe({
      next: () => {
        this.loadNotifications();
      },
      error: (err) => console.error('Failed to mark as read', err)
    });
  }

  markAllAsRead(): void {
    if (this.unreadCount === 0) return;
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.loadNotifications();
      },
      error: (err) => console.error('Failed to mark all as read', err)
    });
  }

  deleteNotification(notificationId: string): void {
    this.notificationService.deleteNotification(notificationId).subscribe({
      next: () => {
        this.loadNotifications();
      },
      error: (err) => console.error('Failed to delete notification', err)
    });
  }

  isRead(notification: NotificationResponse): boolean {
    return !!notification.readAt;
  }

  getStatusBadgeClass(status: NotificationStatus): string {
    switch (status) {
      case NotificationStatus.DELIVERED:
        return 'bg-success';
      case NotificationStatus.PENDING:
        return 'bg-warning';
      case NotificationStatus.FAILED:
        return 'bg-danger';
      case NotificationStatus.SKIPPED:
        return 'bg-secondary';
      default:
        return 'bg-secondary';
    }
  }

  getChannelBadgeClass(channel: NotificationChannel): string {
    switch (channel) {
      case NotificationChannel.IN_APP:
        return 'bg-info';
      case NotificationChannel.EMAIL:
        return 'bg-primary';
      default:
        return 'bg-secondary';
    }
  }

  // Admin — create notification (routes to correct endpoint by channel)
  onCreateNotification(): void {
    if (this.createNotificationForm.invalid || this.isSubmitting) return;

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.isEmailChannel) {
      this.submitEmailNotification();
    } else {
      this.submitInAppNotification();
    }
  }

  private submitInAppNotification(): void {
    const formValue = this.createNotificationForm.value;
    const request: NotificationRequest = {
      userId: formValue.userId,
      type: formValue.type,
      channel: NotificationChannel.IN_APP,
      title: formValue.title,
      message: formValue.message
    };

    this.notificationService.createNotification(request).subscribe({
      next: () => {
        this.successMessage = 'IN_APP notification created successfully.';
        this.loadNotifications();
        this.resetCreateForm();
        this.isSubmitting = false;
      },
      error: (err) => {
        this.errorMessage = this.extractErrorMessage(err, 'Failed to create IN_APP notification.');
        this.isSubmitting = false;
      }
    });
  }

  private submitEmailNotification(): void {
    const formValue = this.createNotificationForm.value;
    const request: EmailRequest = {
      to: formValue.to,
      subject: formValue.subject,
      body: formValue.body,
      type: formValue.type,
      ...(formValue.userId ? { userId: formValue.userId } : {})
    };

    this.notificationService.sendEmail(request).subscribe({
      next: (response: EmailDeliveryResponse) => {
        if (response.status === 'DELIVERED') {
          this.successMessage = 'Email notification delivered successfully.';
        } else if (response.status === 'SKIPPED') {
          this.successMessage = 'Email accepted but delivery skipped (mail service disabled). Status: SKIPPED';
        } else {
          this.successMessage = `Email request processed. Status: ${response.status}. ${response.message || ''}`;
        }
        this.loadNotifications();
        this.resetCreateForm();
        this.isSubmitting = false;
      },
      error: (err) => {
        this.errorMessage = this.extractErrorMessage(err, 'Failed to send email notification.');
        this.isSubmitting = false;
      }
    });
  }

  private resetCreateForm(): void {
    this.showCreateForm = false;
    this.createNotificationForm.reset({
      type: NotificationType.SYSTEM_ALERT,
      channel: NotificationChannel.IN_APP
    });
    this.onChannelChange(NotificationChannel.IN_APP);
  }

  private extractErrorMessage(err: any, fallback: string): string {
    if (err?.error) {
      // Validation error format: { messages: { field: msg } }
      if (err.error.messages && typeof err.error.messages === 'object') {
        const msgs = Object.values(err.error.messages) as string[];
        return msgs.join('. ');
      }
      // Standard error format: { message: "..." }
      if (err.error.message) {
        return err.error.message;
      }
      // Plain string body
      if (typeof err.error === 'string') {
        return err.error;
      }
    }
    return fallback;
  }

  // Admin — load notifications for a specific user
  loadNotificationsByUser(): void {
    if (!this.selectedFilterUserId.trim()) return;
    this.isLoading = true;
    this.errorMessage = '';
    this.notificationService.getNotificationsByUser(this.selectedFilterUserId).subscribe({
      next: (data) => {
        this.notifications = data;
        this.isLoading = false;
        this.initNotifStatusMap();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load notifications for user.';
        this.isLoading = false;
      }
    });
  }

  /** ISSUE 3 FIX: Update notification status using per-notification tracked value */
  onUpdateStatus(notificationId: string): void {
    const selectedStatus = this.notifStatusMap[notificationId];
    if (!selectedStatus) return;

    const request: NotificationStatusUpdateRequest = { status: selectedStatus };
    this.notificationService.updateStatus(notificationId, request).subscribe({
      next: () => {
        this.successMessage = `Notification status updated to ${selectedStatus}.`;
        this.loadNotifications();
      },
      error: (err) => {
        this.errorMessage = 'Failed to update notification status.';
        console.error('Failed to update status', err);
      }
    });
  }

  // Admin — retry failed notification
  onRetry(notificationId: string): void {
    this.notificationService.retryNotification(notificationId).subscribe({
      next: () => this.loadNotifications(),
      error: (err) => console.error('Failed to retry notification', err)
    });
  }
}
