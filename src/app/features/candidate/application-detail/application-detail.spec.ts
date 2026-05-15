import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Application } from '../../../core/services/application';
import { ApplicationStatus } from '../../../core/models/application.model';
import { ApplicationDetail } from './application-detail';

describe('ApplicationDetail', () => {
  let routeId: string | null;
  let applicationService: {
    getApplicationById: ReturnType<typeof vi.fn>;
    withdrawApplication: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    routeId = 'app-1';
    applicationService = {
      getApplicationById: vi.fn(),
      withdrawApplication: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ApplicationDetail],
      providers: [
        provideRouter([]),
        { provide: Application, useValue: applicationService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => routeId
              }
            }
          }
        }
      ]
    }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('loads the application identified by the route param', () => {
    applicationService.getApplicationById.mockReturnValue(
      of({
        applicationId: 'app-1',
        status: 'SHORTLISTED'
      })
    );

    const fixture = TestBed.createComponent(ApplicationDetail);
    const component = fixture.componentInstance;
    component.ApplicationStatus = ApplicationStatus;

    fixture.detectChanges();

    expect(applicationService.getApplicationById).toHaveBeenCalledWith('app-1');
    expect(component.application?.applicationId).toBe('app-1');
    expect(component.isLoading).toBe(false);
  });

  it('shows a friendly error when the route param is missing', () => {
    routeId = null;

    const fixture = TestBed.createComponent(ApplicationDetail);
    const component = fixture.componentInstance;
    component.ApplicationStatus = ApplicationStatus;

    fixture.detectChanges();

    expect(component.errorMessage).toBe('Invalid Application ID');
    expect(applicationService.getApplicationById).not.toHaveBeenCalled();
    expect(component.isLoading).toBe(false);
  });

  it('withdraws the application after confirmation', () => {
    applicationService.getApplicationById.mockReturnValue(
      of({
        applicationId: 'app-1',
        status: 'SHORTLISTED'
      })
    );
    applicationService.withdrawApplication.mockReturnValue(
      of({
        applicationId: 'app-1',
        status: 'WITHDRAWN'
      })
    );
    vi.stubGlobal('confirm', vi.fn(() => true));

    const fixture = TestBed.createComponent(ApplicationDetail);
    const component = fixture.componentInstance;
    component.ApplicationStatus = ApplicationStatus;

    fixture.detectChanges();
    component.withdraw();

    expect(applicationService.withdrawApplication).toHaveBeenCalledWith('app-1');
    expect(component.application?.status).toBe('WITHDRAWN');
    expect(component.isWithdrawing).toBe(false);
  });

  it('alerts the user when withdrawing fails', () => {
    applicationService.getApplicationById.mockReturnValue(
      of({
        applicationId: 'app-1',
        status: 'SHORTLISTED'
      })
    );
    applicationService.withdrawApplication.mockReturnValue(
      throwError(() => ({ error: { message: 'Withdrawal failed' } }))
    );
    vi.stubGlobal('confirm', vi.fn(() => true));
    vi.stubGlobal('alert', vi.fn());

    const fixture = TestBed.createComponent(ApplicationDetail);
    const component = fixture.componentInstance;
    component.ApplicationStatus = ApplicationStatus;

    fixture.detectChanges();
    component.withdraw();

    expect(globalThis.alert).toHaveBeenCalledWith('Withdrawal failed');
    expect(component.isWithdrawing).toBe(false);
  });

  it('evaluates status progression and badge classes', () => {
    applicationService.getApplicationById.mockReturnValue(
      of({
        applicationId: 'app-1',
        status: 'REJECTED'
      })
    );

    const fixture = TestBed.createComponent(ApplicationDetail);
    const component = fixture.componentInstance;
    component.ApplicationStatus = ApplicationStatus;

    fixture.detectChanges();

    expect(component.isStatusReached('APPLIED')).toBe(true);
    expect(component.isStatusReached('OFFERED')).toBe(false);
    expect(component.getStatusClass('OFFERED')).toBe('bg-success');
    expect(component.getStatusClass('UNKNOWN')).toBe('bg-secondary');
  });
});
