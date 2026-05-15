import { Component, inject, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Application } from '../../../core/services/application';
import { Interview } from '../../../core/services/interview';
import { NotificationService } from '../../../core/services/notification';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private applicationService = inject(Application);
  private interviewService = inject(Interview);
  private notificationService = inject(NotificationService);
  public auth = inject(Auth);

  totalApplications = 0;
  upcomingInterviews = 0;
  unreadNotifications = 0;
  
  isLoading = true;

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    let loaded = 0;
    const checkLoaded = () => {
      loaded++;
      if (loaded === 3) this.isLoading = false;
    };

    this.applicationService.getMyApplications().subscribe({
      next: (apps) => {
        this.totalApplications = apps.length;
        checkLoaded();
      },
      error: () => checkLoaded()
    });

    this.interviewService.getMyInterviews().subscribe({
      next: (ivs) => {
        this.upcomingInterviews = ivs.filter(i => i.status === 'SCHEDULED' || i.status === 'CONFIRMED').length;
        checkLoaded();
      },
      error: () => checkLoaded()
    });

    this.notificationService.getUnreadCount().subscribe({
      next: (count) => {
        this.unreadNotifications = count;
        checkLoaded();
      },
      error: () => checkLoaded()
    });
  }
}
