import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Admin } from '../../../core/services/admin';
import { Users } from './users';

describe('Users', () => {
  let adminService: {
    getAllUsers: ReturnType<typeof vi.fn>;
    suspendUser: ReturnType<typeof vi.fn>;
    activateUser: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    adminService = {
      getAllUsers: vi.fn(),
      suspendUser: vi.fn(),
      activateUser: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Users],
      providers: [provideRouter([]), { provide: Admin, useValue: adminService }]
    }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('loads users on init', () => {
    adminService.getAllUsers.mockReturnValue(
      of([
        {
          userId: 'candidate-1',
          email: 'candidate@example.com',
          role: 'CANDIDATE',
          active: true,
          createdAt: '2026-01-01T00:00:00Z'
        }
      ])
    );

    const fixture = TestBed.createComponent(Users);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.users.length).toBe(1);
    expect(component.filteredUsers.length).toBe(1);
    expect(component.isLoading).toBe(false);
  });

  it('filters users by email, role, or user id', () => {
    adminService.getAllUsers.mockReturnValue(of([]));

    const fixture = TestBed.createComponent(Users);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.users = [
      {
        userId: 'candidate-1',
        email: 'candidate@example.com',
        role: 'CANDIDATE',
        active: true,
        createdAt: '2026-01-01T00:00:00Z'
      },
      {
        userId: 'recruiter-1',
        email: 'recruiter@example.com',
        role: 'RECRUITER',
        active: false,
        createdAt: '2026-01-01T00:00:00Z'
      }
    ] as never;

    component.searchText = 'recruiter';
    component.filterUsers();
    expect(component.filteredUsers).toHaveLength(1);

    component.searchText = '';
    component.filterUsers();
    expect(component.filteredUsers).toHaveLength(2);
  });

  it('does not change status when the confirmation is declined', () => {
    adminService.getAllUsers.mockReturnValue(of([]));
    vi.stubGlobal('confirm', vi.fn(() => false));

    const fixture = TestBed.createComponent(Users);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.toggleStatus({
      userId: 'candidate-1',
      email: 'candidate@example.com',
      role: 'CANDIDATE',
      active: true,
      createdAt: '2026-01-01T00:00:00Z'
    } as never);

    expect(adminService.suspendUser).not.toHaveBeenCalled();
    expect(adminService.activateUser).not.toHaveBeenCalled();
  });

  it('suspends active users and reloads the list on success', () => {
    adminService.getAllUsers.mockReturnValue(of([]));
    adminService.suspendUser.mockReturnValue(of({}));
    vi.stubGlobal('confirm', vi.fn(() => true));

    const fixture = TestBed.createComponent(Users);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    const loadUsersSpy = vi.spyOn(component, 'loadUsers');

    component.toggleStatus({
      userId: 'candidate-1',
      email: 'candidate@example.com',
      role: 'CANDIDATE',
      active: true,
      createdAt: '2026-01-01T00:00:00Z'
    } as never);

    expect(adminService.suspendUser).toHaveBeenCalledWith('candidate-1');
    expect(component.successMessage).toBe('User suspendd successfully.');
    expect(component.errorMessage).toBe('');
    expect(loadUsersSpy).toHaveBeenCalled();
  });

  it('surfaces errors when activating a user fails', () => {
    adminService.getAllUsers.mockReturnValue(of([]));
    adminService.activateUser.mockReturnValue(throwError(() => new Error('boom')));
    vi.stubGlobal('confirm', vi.fn(() => true));

    const fixture = TestBed.createComponent(Users);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    component.toggleStatus({
      userId: 'recruiter-1',
      email: 'recruiter@example.com',
      role: 'RECRUITER',
      active: false,
      createdAt: '2026-01-01T00:00:00Z'
    } as never);

    expect(component.errorMessage).toBe('Failed to activate user.');
    expect(component.successMessage).toBe('');
  });
});
