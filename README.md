# HireConnect Frontend

A role-based job portal SPA built with **Angular 21**, **TypeScript 5.9**, and **Bootstrap 5**. The application serves three user roles — **Candidate**, **Recruiter**, and **Admin** — each with a dedicated layout and feature set. All API calls are routed through a single Spring Cloud API Gateway.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Angular 21 (standalone components) |
| Language | TypeScript 5.9 |
| Styling | SCSS + Bootstrap 5.3 |
| State | RxJS 7.8 (BehaviorSubjects, reactive streams) |
| HTTP | Angular HttpClient with functional interceptor |
| Testing | Vitest 4 + jsdom |
| Code Quality | Prettier, SonarQube |
| Build | Angular CLI 21, Node 18+ |
| Containerization | Multi-stage Docker (Node → Nginx) |

---

## Folder Structure

```text
src/
├── app/
│   ├── core/                          # Singletons shared across the entire app
│   │   ├── guards/                    # authGuard, roleGuard
│   │   ├── interceptors/              # authInterceptor (JWT + cookie + refresh)
│   │   ├── models/                    # TypeScript interfaces & enums per domain
│   │   ├── services/                  # API services (one per backend microservice)
│   │   └── utils/                     # Utility functions (e.g., resume-url helper)
│   │
│   ├── features/                      # Lazy-loaded feature modules by role
│   │   ├── admin/                     # Admin dashboard, users, jobs, applications,
│   │   │                                interviews, analytics, subscriptions, invoices,
│   │   │                                notifications, profile-detail
│   │   ├── auth/                      # Login, Register, OAuth Callback
│   │   ├── candidate/                 # Dashboard, profile, saved-jobs, applications,
│   │   │                                application-detail, interviews, notifications
│   │   ├── jobs/                      # Public job-list, job-detail (no auth required)
│   │   ├── public/                    # Landing page
│   │   └── recruiter/                 # Dashboard, profile, jobs, job-form,
│   │                                    job-applications, interviews, analytics,
│   │                                    subscriptions, invoices, notifications
│   │
│   ├── layouts/                       # Shell layouts with navbar + sidebar per role
│   │   ├── admin-layout/
│   │   ├── candidate-layout/
│   │   ├── public-layout/
│   │   └── recruiter-layout/
│   │
│   └── shared/                        # Cross-role reusable pieces
│       ├── components/                # navbar, footer, sidebars, loader,
│       │                                empty-state, confirm-dialog
│       ├── messages/                  # Candidate ↔ Recruiter messaging component
│       └── notifications-base/        # Base notification component
│
├── environments/                      # Environment config files
│   ├── environment.ts                 # Default (production)
│   ├── environment.development.ts     # Local dev
│   └── environment.prod.ts            # Explicit production
│
└── styles.scss                        # Global design system
```

---

## Role-Based Modules & Routes

### Public (No Authentication)

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | LandingPage | Marketing landing page |
| `/jobs` | JobList | Browse/search/filter open jobs |
| `/jobs/:id` | JobDetail | View job details |
| `/login` | Login | Email/password login form |
| `/register` | Register | Registration with role selection |
| `/auth/callback` | OauthCallback | GitHub OAuth redirect handler |

### Candidate (`/candidate/*`)

Protected by `authGuard` + `roleGuard` with `CANDIDATE` role.

| Route | Component | Description |
|-------|-----------|-------------|
| `/candidate/dashboard` | Dashboard | Summary stats + recent activity |
| `/candidate/profile` | Profile | View/edit profile, upload resume |
| `/candidate/saved-jobs` | SavedJobs | Bookmarked job listings |
| `/candidate/applications` | Applications | All submitted applications |
| `/candidate/applications/:id` | ApplicationDetail | Single application detail + status |
| `/candidate/interviews` | Interviews | Scheduled interviews, confirm/reschedule/cancel |
| `/candidate/notifications` | Notifications | In-app notification center |
| `/candidate/messages` | Messages | Direct messaging with recruiters |

### Recruiter (`/recruiter/*`)

Protected by `authGuard` + `roleGuard` with `RECRUITER` role.

| Route | Component | Description |
|-------|-----------|-------------|
| `/recruiter/dashboard` | Dashboard | Summary stats + quick actions |
| `/recruiter/profile` | Profile | View/edit recruiter profile |
| `/recruiter/jobs` | Jobs | Manage own job postings |
| `/recruiter/jobs/create` | JobForm | Create new job posting |
| `/recruiter/jobs/edit/:id` | JobForm | Edit existing job posting |
| `/recruiter/jobs/:id/applications` | JobApplications | Applications for a specific job |
| `/recruiter/applications` | JobApplications | All applications across own jobs |
| `/recruiter/interviews` | Interviews | Schedule/reschedule/complete/feedback |
| `/recruiter/analytics` | Analytics | Per-job and overall hiring analytics |
| `/recruiter/subscriptions` | Subscriptions | Manage plan (Free/Professional/Enterprise) |
| `/recruiter/invoices` | Invoices | Billing history |
| `/recruiter/notifications` | Notifications | In-app notification center |
| `/recruiter/messages` | Messages | Direct messaging with candidates |

### Admin (`/admin/*`)

Protected by `authGuard` + `roleGuard` with `ADMIN` role.

| Route | Component | Description |
|-------|-----------|-------------|
| `/admin/dashboard` | Dashboard | Platform-wide overview |
| `/admin/users` | Users | Manage users (suspend/activate) |
| `/admin/jobs` | Jobs | View/moderate all job postings |
| `/admin/applications` | AdminApplications | View all applications |
| `/admin/interviews` | AdminInterviews | View all interviews, filter by status/date |
| `/admin/analytics` | Analytics | Platform-wide analytics summary |
| `/admin/subscriptions` | Subscriptions | View all recruiter subscriptions |
| `/admin/invoices` | Invoices | View all invoices |
| `/admin/notifications` | Notifications | Send notifications, manage delivery |
| `/admin/profile-detail/:role/:userId` | ProfileDetail | View any user's profile |

---

## Auth Flow

### Login / Register

1. User submits credentials via `/api/v1/auth/login` or `/api/v1/auth/register`.
2. Backend returns an `AuthResponse` containing `token`, `refreshToken`, `userId`, `email`, and `role`.
3. Backend also sets `access_token` and `refresh_token` as HttpOnly cookies.
4. Frontend stores the JWT token in `localStorage` (via `TokenStorage.saveToken()`).
5. Frontend stores user metadata (`role`, `email`, `userId`) in `localStorage` (via `TokenStorage.saveUser()`).

### GitHub OAuth

1. User clicks "Login with GitHub" → redirected to GitHub authorization page.
2. GitHub redirects back to `/auth/callback` with an authorization code.
3. `OauthCallback` component exchanges the code with the backend.
4. Backend handles the OAuth flow and returns the same `AuthResponse`.

### Token Handling

- **Authorization Header**: The `authInterceptor` reads the token from `TokenStorage.getToken()` and attaches it as a `Bearer` header on all API requests.
- **Cookie Backup**: All requests include `withCredentials: true`, allowing the backend's HttpOnly cookies to be sent as a fallback.
- **Token Refresh**: On a `401` response, the interceptor automatically calls `/api/v1/auth/refresh`, stores the new token, and replays the failed request transparently.
- **Logout**: Calls `/api/v1/auth/logout`, clears localStorage, and backend clears cookies.

### Route Guards

- **`authGuard`**: Checks `Auth.isLoggedIn()` (based on `localStorage` role). Redirects unauthenticated users to `/login` with a `returnUrl` query parameter.
- **`roleGuard`**: Reads `data.roles` from the route config and checks the user's role. Redirects unauthorized roles to `/`.

---

## API Gateway Integration

All HTTP calls go through the `Api` service, which prepends the `apiBaseUrl` from the environment config:

```typescript
// Api service (core/services/api.ts)
private baseUrl = environment.apiBaseUrl;

get<T>(path: string, options?): Observable<T> {
  return this.http.get<T>(`${this.baseUrl}${path}`, { ...options, withCredentials: true });
}
```

The `apiBaseUrl` points to the Spring Cloud Gateway, which routes to the appropriate microservice:

| API Path Prefix | Routed To |
|----------------|-----------|
| `/api/v1/auth/**` | auth-service |
| `/api/v1/profiles/**` | profile-service |
| `/api/v1/jobs/**` | job-service |
| `/api/v1/applications/**` | application-service |
| `/api/v1/interviews/**` | interview-service |
| `/api/v1/notifications/**` | notification-service (includes messaging) |
| `/api/v1/subscriptions/**` | subscription-service |
| `/api/v1/invoices/**` | subscription-service |
| `/api/v1/analytics/**` | analytics-service |

---

## Environment Configuration

Three environment files exist, all currently pointing to local development:

```typescript
// src/environments/environment.development.ts (used by `ng serve`)
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api/v1',
  apiGatewayUrl: 'http://localhost:8080'
};
```

```typescript
// src/environments/environment.prod.ts (used by production build)
export const environment = {
  production: true,
  apiBaseUrl: 'http://localhost:8080/api/v1',   // ⚠️ Update for deployment
  apiGatewayUrl: 'http://localhost:8080'         // ⚠️ Update for deployment
};
```

> **Note:** Before deploying to production, update `environment.prod.ts` with your actual API gateway URL (e.g., `https://api.yourdomain.com/api/v1`).

---

## Development Setup

### Prerequisites

- **Node.js** 18+ and **npm** 11+
- Backend services running (at minimum: API Gateway on port 8080)

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm start
```

Navigate to `http://localhost:4200/`. The app auto-reloads on source changes.

### Production Build

```bash
npm run build
```

Build artifacts are written to `dist/hireconnect-web-angular/browser/`.

### Run Tests

```bash
npm test
```

Tests run with **Vitest** and **jsdom**. Coverage reports are generated in `coverage/`.

### Docker Build

The project includes a multi-stage Dockerfile:

```bash
docker build -t hireconnect-web .
docker run -p 80:80 hireconnect-web
```

Stage 1 builds the Angular app with `npm run build --configuration=production`.  
Stage 2 serves the built assets via **Nginx** with SPA routing support (`try_files → index.html`).

### SonarQube Analysis

```bash
npx sonar-scanner
```

Ensure SonarQube server is running locally on `http://localhost:9000`. Configuration is in `sonar-project.properties`.

---

## Frontend Features Summary

### Candidate Features

- **Job Search**: Browse, filter by title/category/location/type/salary/experience, paginated results
- **Job Detail**: View full description, skills, salary range; apply directly
- **Job Application**: Submit with resume URL and cover letter; withdraw applications
- **Application Tracking**: View status pipeline (APPLIED → SHORTLISTED → INTERVIEW_SCHEDULED → OFFERED/REJECTED)
- **Resume**: Upload PDF resume via profile page; parsed for profile auto-fill
- **Profile Management**: Edit personal details, skills, education, experience, address
- **Saved Jobs**: Bookmark/unbookmark job listings
- **Interviews**: View scheduled interviews; confirm, reschedule, or cancel
- **Notifications**: In-app notification feed with read/unread, mark-all-as-read
- **Messaging**: Direct conversation threads with recruiters

### Recruiter Features

- **Job Management**: Create, edit, pause, close, delete job postings
- **Application Pipeline**: View applications per job; shortlist, reject, or advance candidates
- **Interview Scheduling**: Schedule interviews with mode (video/in-person), meeting link, notes
- **Interview Management**: Reschedule, complete, cancel interviews; add feedback
- **Analytics Dashboard**: Per-job metrics (applications, views) and overall summary with date filters
- **Subscriptions**: View/change plan (Free → Professional → Enterprise), cancel, renew
- **Invoices**: View billing history and payment details
- **Profile Management**: Edit company info, designation, bio
- **Notifications**: In-app notification center
- **Messaging**: Direct conversation threads with candidates

### Admin Features

- **Dashboard**: Platform-wide statistics aggregated from all services
- **User Management**: List all users; suspend/activate accounts
- **Job Moderation**: View all jobs; change status; delete postings
- **Application Oversight**: View all applications across the platform
- **Interview Oversight**: View all interviews; filter by status and date range
- **Platform Analytics**: Total jobs, applications pipeline, top categories, hiring rate
- **Subscription Management**: View all recruiter subscriptions
- **Invoice Management**: View all invoices
- **Notification Management**: Create/send notifications (in-app + email); update delivery status; retry failed notifications
- **Profile Viewer**: View detailed candidate or recruiter profile by user ID

---

## Troubleshooting

### CORS Errors

Ensure the backend API Gateway's `CORS_ALLOWED_ORIGIN_PATTERNS` includes your frontend origin:

```
CORS_ALLOWED_ORIGIN_PATTERNS=http://localhost,http://localhost:*,http://127.0.0.1,http://127.0.0.1:*
```

### 401 Unauthorized

- Check that the API Gateway and Auth Service are running.
- Verify `localStorage` contains `user_role`, `user_email`, and `user_id` (DevTools → Application → Local Storage).
- The `auth_token` key should contain a valid JWT.
- If the token has expired, the interceptor should automatically refresh it. If refresh also fails, you'll be redirected to `/login`.

### 403 Forbidden

- The logged-in user's role doesn't match the route's required role.
- Check the `user_role` in localStorage matches what the route expects (`CANDIDATE`, `RECRUITER`, or `ADMIN`).
- Backend `@PreAuthorize` annotations may also reject the request if the role doesn't match.

### Angular Build Errors

```bash
# Clear caches and rebuild
rm -rf node_modules .angular dist
npm install
npm run build
```

### Environment File Not Picked Up

- `ng serve` uses `environment.development.ts` by default.
- `ng build` uses `environment.ts` (production default).
- `ng build --configuration=production` uses `environment.prod.ts` if configured in `angular.json`.
- Ensure `fileReplacements` in `angular.json` maps correctly.

### Resume Upload / View Issues

- Resume uploads go to `/api/v1/profiles/resume` (profile-service).
- Resume viewing uses the `getResumeUrl()` utility in `core/utils/resume-url.ts` to resolve relative paths through the API gateway.
- Ensure the profile-service's upload directory is correctly mounted (Docker volume `profile_service_uploads`).
