import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { Admin } from '../../../core/services/admin';
import { AdminUserResponse } from '../../../core/models/admin.model';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users implements OnInit {
  private adminService = inject(Admin);

  users: AdminUserResponse[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.adminService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load users.';
        this.isLoading = false;
      }
    });
  }

  toggleStatus(user: AdminUserResponse): void {
    const action = user.active ? 'suspend' : 'activate';
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;

    const request = user.active ? 
      this.adminService.suspendUser(user.userId) : 
      this.adminService.activateUser(user.userId);

    request.subscribe({
      next: () => this.loadUsers(),
      error: (err) => alert(`Failed to ${action} user.`)
    });
  }
}
