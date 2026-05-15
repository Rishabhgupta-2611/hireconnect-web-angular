import { environment } from '../../../environments/environment';

/**
 * Converts a resume URL (which may be a relative API path like /api/v1/profiles/resumes/...)
 * into a full absolute URL routed through the API gateway.
 *
 * This prevents the Angular dev server from intercepting the request
 * (which would cause "Cannot GET /uploads/..." or "Cannot GET /api/v1/..." errors).
 *
 * Also handles legacy /uploads/... paths by routing them through the gateway.
 */
export function getResumeUrl(resumeUrl: string | null | undefined): string {
  if (!resumeUrl || !resumeUrl.trim()) {
    return '';
  }

  const url = resumeUrl.trim();

  // Already an absolute URL (http:// or https://) — return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // Relative API path like /api/v1/profiles/resumes/... — prepend gateway base
  // environment.apiGatewayUrl = 'http://localhost:8080'
  const gatewayBase = (environment as any).apiGatewayUrl || environment.apiBaseUrl.replace('/api/v1', '');

  // Legacy /uploads/... paths — route through gateway
  if (url.startsWith('/uploads/')) {
    return gatewayBase + url;
  }

  // New /api/v1/profiles/resumes/... paths — route through gateway
  if (url.startsWith('/api/')) {
    return gatewayBase + url;
  }

  // Fallback: prepend gateway base
  return gatewayBase + (url.startsWith('/') ? url : '/' + url);
}
