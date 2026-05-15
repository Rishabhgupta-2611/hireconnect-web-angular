import { Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Admin } from '../../../core/services/admin';
import { AdminUserResponse } from '../../../core/models/admin.model';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, RouterLink, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users implements OnInit {
  private adminService = inject(Admin);

  users: AdminUserResponse[] = [];
  filteredUsers: AdminUserResponse[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';
  searchText = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.adminService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.filteredUsers = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load users.';
        this.isLoading = false;
      }
    });
  }

  filterUsers(): void {
    if (!this.searchText) {
      this.filteredUsers = this.users;
      return;
    }
    const lower = this.searchText.toLowerCase();
    this.filteredUsers = this.users.filter(u => 
      u.email.toLowerCase().includes(lower) || 
      u.role.toLowerCase().includes(lower) || 
      u.userId.toLowerCase().includes(lower)
    );
  }

  toggleStatus(user: AdminUserResponse): void {
    const action = user.active ? 'suspend' : 'activate';
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;

    const request = user.active ? 
      this.adminService.suspendUser(user.userId) : 
      this.adminService.activateUser(user.userId);

    request.subscribe({
      next: () => {
        this.successMessage = `User ${action}d successfully.`;
        this.errorMessage = '';
        this.loadUsers();
      },
      error: (err) => {
        this.errorMessage = `Failed to ${action} user.`;
        this.successMessage = '';
      }
    });
  }
}
