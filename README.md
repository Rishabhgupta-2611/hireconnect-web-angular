# HireConnect Angular Frontend

<p align="center">
  <strong>A modern, high-performance SPA providing specialized portals for Candidates, Recruiters, and Admins.</strong>
</p>

## 📖 Project Overview

HireConnect Web is the official frontend interface for the HireConnect Microservices ecosystem. It relies on Angular 17+ Standalone Components and aggressively implements **Lazy Loading** to ensure extremely fast payload deliveries.

The platform elegantly routes users to role-specific layouts while utilizing a centralized HTTP Interceptor system to interface securely with the backend API Gateway.

---

## 🏗️ Architecture & Interaction Diagram

```mermaid
graph LR
    User([End User]) --> |Browser| Angular[Angular SPA]
    
    subgraph HireConnect Frontend
        Angular --> AuthGuard[Route Guards]
        Angular --> JWT[JWT Interceptor]
        Angular --> Lazy[Lazy Loaded Modules]
    end
    
    subgraph Spring Boot Backend
        API[API Gateway :8080]
        Microservices[(Microservices)]
    end

    JWT -->|Bearer Token| API
    Lazy -->|HTTP Requests| API
    API --> Microservices
```

---

## 🛠️ Tech Stack

- **Framework**: Angular 17+ (Standalone Components, No NgModules)
- **Styling**: Bootstrap 5, Bootstrap Icons, SCSS
- **State & HTTP**: RxJS Observables, `HttpClient`, Reactive Forms
- **Performance**: Asynchronous Lazy Loading chunks via Webpack
- **Deployment**: Nginx (via Docker)

---

## 📁 Folder Structure

```
src/
├── app/
│   ├── core/         
│   │   ├── guards/       # AuthGuard, RoleGuard (Protects UI routes)
│   │   ├── interceptors/ # Injects JWT Bearer tokens
│   │   ├── models/       # TypeScript strict interfaces mapped to Backend DTOs
│   │   └── services/     # Singleton API connectors
│   ├── features/     
│   │   ├── admin/        # [LAZY LOADED] Platform management
│   │   ├── candidate/    # [LAZY LOADED] Application & Profile
│   │   ├── recruiter/    # [LAZY LOADED] Job creation & Interview scheduling
│   │   ├── auth/         # Login & Registration
│   │   └── public/       # Landing page & Job Board
│   ├── layouts/      # Structural UI wrappers (Navbars/Sidebars)
│   ├── shared/       # Reusable UI elements
│   ├── app.config.ts # Global application config
│   └── app.routes.ts # Master route definitions
├── environments/     # Configs (Local vs Prod API URLs)
└── styles.scss       # Global style tokens
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- Angular CLI (`npm i -g @angular/cli`)
- HireConnect Backend Services (API Gateway running on port `8080`)

### 1. Install & Run Locally
```bash
npm install
npm start  # Runs on http://localhost:4200
```
*Note: The app expects the API Gateway at `http://localhost:8080/api/v1`. Change this in `environments/environment.ts` if needed.*
For local backend OAuth callback and cookie redirects, `FRONTEND_URL` should be set to `http://localhost:4200`.

### 2. Docker Production Build
A multi-stage `Dockerfile` is provided which compiles the production bundle and serves it instantly via Nginx.
```bash
docker build -t hireconnect-web-angular .
docker run -p 80:80 hireconnect-web-angular
```

---

## 🔐 Security Note

Currently, the frontend uses `localStorage` to persist the JWT across sessions via the `TokenStorageService`. 

> ⚠️ **Production Security Standard**: Storing JWTs in LocalStorage exposes the application to Cross-Site Scripting (XSS) token theft. Before launching into production, coordinate with the backend to transition to `HttpOnly, SameSite=Strict` cookies. The Angular Interceptor can be modified to simply pass `withCredentials: true`.

---

## 🌐 API Interactions & Examples

All API calls are affixed with the `environment.apiBaseUrl` and injected with the `auth-interceptor`.

**Example Service Call (`job.ts`):**
```typescript
getJobs(filters: any): Observable<JobResponse[]> {
  let params = new HttpParams();
  Object.keys(filters).forEach(key => {
    if (filters[key]) params = params.set(key, filters[key]);
  });
  // Hits http://localhost:8080/api/v1/jobs
  return this.api.get<JobResponse[]>('/jobs', { params });
}
```

---

## ❓ Common Troubleshooting

- **Login Failing (401/403)**: Ensure your backend `auth-service` and PostgreSQL database are properly booted. Check the browser Network tab.
- **CORS Errors**: The API Gateway must have `http://localhost:4200` explicitly listed in its `CORS_ALLOWED_ORIGIN_PATTERNS`.
- **Production CORS**: Replace local-only origins with your deployed frontend origin(s) in deployment environment variables/secrets.
- **404 on Refresh (Production Docker)**: The provided `nginx.conf` solves SPA routing by falling back to `index.html`. If you deploy outside Docker (e.g., S3/CloudFront), ensure SPA fallback routing is configured.
# hireconnect-web-angular
