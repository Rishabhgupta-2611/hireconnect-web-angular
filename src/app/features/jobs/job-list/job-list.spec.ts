import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { JobStatus, JobType } from '../../../core/models/job.model';
import { Job } from '../../../core/services/job';
import { JobList } from './job-list';

describe('JobList', () => {
  let jobService: { getJobs: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    jobService = { getJobs: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [JobList],
      providers: [provideRouter([]), { provide: Job, useValue: jobService }]
    }).compileComponents();
  });

  it('loads public jobs with the default open-status filter on init', () => {
    jobService.getJobs.mockReturnValue(
      of({
        content: [{ jobId: 1, title: 'Angular Developer' }],
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
        page: 0
      })
    );

    const fixture = TestBed.createComponent(JobList);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(jobService.getJobs).toHaveBeenCalledWith(
      expect.objectContaining({
        status: JobStatus.OPEN,
        page: 0,
        size: 12,
        sortBy: 'postedAt',
        sortDirection: 'DESC'
      })
    );
    expect(component.jobs.length).toBe(1);
    expect(component.totalElements).toBe(1);
    expect(component.isLoading).toBe(false);
  });

  it('converts filter values and resets the page when searching', () => {
    jobService.getJobs.mockReturnValue(
      of({
        content: [],
        totalElements: 0,
        totalPages: 0,
        first: true,
        last: true,
        page: 0
      })
    );

    const fixture = TestBed.createComponent(JobList);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    jobService.getJobs.mockClear();

    component.currentPage = 3;
    component.filterForm.patchValue({
      title: 'Java',
      location: 'Bangalore',
      type: JobType.REMOTE,
      experienceRequired: '4',
      salaryMin: '1000000',
      salaryMax: '2000000'
    });

    component.onSearch();

    expect(component.currentPage).toBe(0);
    expect(jobService.getJobs).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Java',
        location: 'Bangalore',
        type: JobType.REMOTE,
        experienceRequired: 4,
        salaryMin: 1000000,
        salaryMax: 2000000,
        status: JobStatus.OPEN
      })
    );
  });

  it('resets filters and pagination before reloading jobs', () => {
    jobService.getJobs.mockReturnValue(
      of({
        content: [],
        totalElements: 0,
        totalPages: 0,
        first: true,
        last: true,
        page: 0
      })
    );

    const fixture = TestBed.createComponent(JobList);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    jobService.getJobs.mockClear();

    component.currentPage = 2;
    component.filterForm.patchValue({ title: 'Existing' });

    component.resetFilters();

    expect(component.currentPage).toBe(0);
    expect(component.filterForm.get('title')?.value).toBeNull();
    expect(jobService.getJobs).toHaveBeenCalled();
  });

  it('guards invalid page navigation and exposes a centered page window', () => {
    jobService.getJobs.mockReturnValue(
      of({
        content: [],
        totalElements: 0,
        totalPages: 10,
        first: false,
        last: false,
        page: 5
      })
    );

    const fixture = TestBed.createComponent(JobList);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    jobService.getJobs.mockClear();

    component.totalPages = 10;
    component.currentPage = 5;
    jobService.getJobs.mockReturnValueOnce(
      of({
        content: [],
        totalElements: 0,
        totalPages: 10,
        first: false,
        last: false,
        page: 2
      })
    );

    component.goToPage(-1);
    component.goToPage(10);
    expect(jobService.getJobs).not.toHaveBeenCalled();

    component.goToPage(2);
    expect(component.currentPage).toBe(2);
    expect(jobService.getJobs).toHaveBeenCalledTimes(1);

    component.currentPage = 5;
    expect(component.pageNumbers).toEqual([3, 4, 5, 6, 7]);
  });

  it('shows an error message when public jobs cannot be loaded', () => {
    jobService.getJobs.mockReturnValue(throwError(() => new Error('boom')));

    const fixture = TestBed.createComponent(JobList);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.errorMessage).toBe('Failed to load jobs. Please try again later.');
    expect(component.isLoading).toBe(false);
  });
});
