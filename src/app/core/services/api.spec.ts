import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Api } from './api';
import { environment } from '../../../environments/environment';

describe('Api', () => {
  let service: Api;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [Api, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(Api);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('adds withCredentials to GET requests', () => {
    service.get('/jobs', { params: { page: 1 } }).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/jobs?page=1`);
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBe(true);
    req.flush([]);
  });

  it('adds withCredentials to POST requests', () => {
    const body = { email: 'user@example.com' };

    service.post('/auth/login', body).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('adds withCredentials to PUT requests', () => {
    const body = { title: 'Updated' };

    service.put('/jobs/1', body).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/jobs/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(body);
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('adds withCredentials to PATCH requests', () => {
    service.patch('/jobs/1/status', { status: 'OPEN' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/jobs/1/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('adds withCredentials to DELETE requests', () => {
    service.delete('/jobs/1').subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/jobs/1`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('uploads files as multipart form data', () => {
    const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' });

    service.uploadFile('/profiles/resume', file).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/profiles/resume`);
    const formData = req.request.body as FormData;

    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBe(true);
    expect(formData.get('file')).toBe(file);
    req.flush({});
  });
});
