import { TestBed } from '@angular/core/testing';
import { TokenStorage } from './token-storage';

describe('TokenStorage', () => {
  let service: TokenStorage;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [TokenStorage]
    });

    service = TestBed.inject(TokenStorage);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('stores and reads the auth token', () => {
    service.saveToken('access-token');

    expect(service.getToken()).toBe('access-token');
  });

  it('stores and reads user details', () => {
    service.saveUser('ADMIN', 'admin@example.com', 'user-1');

    expect(service.getRole()).toBe('ADMIN');
    expect(service.getEmail()).toBe('admin@example.com');
    expect(service.getUserId()).toBe('user-1');
  });

  it('clears token and user details', () => {
    service.saveToken('access-token');
    service.saveUser('CANDIDATE', 'candidate@example.com', 'user-2');

    service.clear();

    expect(service.getToken()).toBeNull();
    expect(service.getRole()).toBeNull();
    expect(service.getEmail()).toBeNull();
    expect(service.getUserId()).toBeNull();
  });

  it('keeps refresh-token methods compatible with cookie auth', () => {
    expect(service.getRefreshToken()).toBeNull();

    service.saveRefreshToken('refresh-token');
    service.removeRefreshToken();

    expect(service.getRefreshToken()).toBeNull();
  });

  it('returns null for decodeTokenSafely', () => {
    expect(service.decodeTokenSafely()).toBeNull();
  });
});
