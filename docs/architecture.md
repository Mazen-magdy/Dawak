# Architecture

## System overview

Dawak has a Next.js web application, an Express API, Supabase Auth/Postgres/Storage, and a Flutter application. The browser generally calls Next.js Route Handlers, which forward requests to Express with the `access-token` cookie as a Bearer token. Patient and pharmacy signup forms are an exception: they submit directly to Express using the configured API URL. A few web handlers access Supabase Storage directly using the user's token. Flutter calls the Express API directly and also uses Supabase Storage and Realtime.

```mermaid
flowchart LR
    Browser["Next.js pages and client components"]
    Next["Next.js Route Handlers<br/>/app/api"]
    Flutter["Flutter app"]
    Express["Express API<br/>port 3001"]
    Auth["Supabase Auth"]
    DB[("Supabase Postgres")]
    Storage[("Supabase Storage")]
    Socket["Socket.IO"]
    Push["OneSignal"]
    Browser --> Next
    Next -->|Bearer token| Express
    Flutter -->|Bearer token| Express
    Express --> Auth
    Express --> DB
    Express --> Socket
    Express --> Push
    Next -->|authenticated uploads| Storage
    Flutter --> Storage
    Flutter -->|Postgres changes| DB
    Browser -->|Socket.IO client| Socket
    Flutter -->|Socket.IO client| Socket
```

### Backend composition

[`backend/main.js`](../backend/main.js) creates the Express HTTP server and Socket.IO server. It attaches `req.supabase` and `req.io`, enables JSON parsing and credentialed CORS for the configured web origins, and mounts:

| Express mount | Router / behavior |
| --- | --- |
| `/auth` | Signup, email verification, login, and password recovery |
| `/admin` | Admin profile, requests, responses, and pharmacy management |
| `/patient` | Authenticated patient profile operations |
| `/pharmacy` | Authenticated pharmacy profile operations |
| `/requests` | Authenticated request creation and pharmacy responses |
| `/data-lists` | Public pharmacy directory and authenticated request lists |

`authMiddleware` verifies the Bearer token with Supabase Auth and sets `req.user`. `authorizeAccountType` checks the user's account type; it also verifies admin provisioning and rejects inactive/disabled pharmacy records. Patient, pharmacy, and admin routers apply these middlewares to their protected operations. The `/requests` router allows both `patient` and `pharmacy` account types. The public pharmacy directory route has no auth middleware.

The API uses the Supabase service-role client in `main.js`; auth operations in `authController.js` also use a service-role client. Storage access from Next.js uses a publishable key with the user's access token. Do not treat the repository's client-side use of a publishable key as proof of Storage policy configuration.

### Express endpoint inventory

| Method and path | Access / behavior |
| --- | --- |
| `POST /auth/patient/signup`, `/auth/pharmacy/signup` | Signup; the Next.js signup forms call these directly |
| `POST /auth/resend-signup-otp`, `/auth/verify-signup-otp`, `/auth/login`, `/auth/forget-password`, `/auth/verify-otp`, `/auth/reset-password` | Auth and recovery |
| `GET /admin/profile`, `PATCH /admin/profile`, `/admin/profile/email`, `/admin/profile/password` | Authenticated admin |
| `GET /admin/requests`, `/admin/requests/:id`, `/admin/responses`, `/admin/pharmacies` | Authenticated admin; list routes are paginated |
| `DELETE /admin/requests/:id`, `/admin/responses/:id`, `/admin/pharmacies/:id`; `PATCH /admin/pharmacies/:id/status` | Authenticated admin |
| `GET /patient/profile`; `PATCH /patient/profile`, `/patient/profile/email`, `/patient/profile/password` | Authenticated patient |
| `GET /pharmacy/profile`; `PATCH /pharmacy/profile`, `/pharmacy/profile/email`, `/pharmacy/profile/password` | Authenticated active pharmacy |
| `POST /requests/create`, `/requests/response` | Authenticated; router allows patient or pharmacy accounts. Request creation uses the authenticated ID as `patient_id`; response creation looks up a matching pharmacy record |
| `GET /data-lists/pharmacies` | Public pharmacy directory |
| `GET /data-lists/requests`, `/data-lists/allrequests`, `/data-lists/request/:id` | Authenticated patient |
| `GET /data-lists/pharmacy-requests` | Authenticated active pharmacy |

`backend/main.js` also declares `GET /`, `GET /test`, and `POST /` diagnostic routes. `pharmacy.router.js` contains an additional `GET` declaration using the path string `"pharmacy/profile"` (without a leading slash), alongside the regular `GET /profile` route.

The controllers apply Zod schemas from `backend/schemas` for login, OTP/recovery, profile updates, request creation, and response creation; admin input schemas are local to `adminController.js`. Signup controllers use manual required-field and coordinate checks. `updatePatientProfileSchema` and `updatePharmacyProfileSchema` reject unknown keys, while `createRequestSchema` also requires a name or image.

### Web page routes

These are the file-based page routes under `frontend/app`:

| Route | Purpose indicated by the page/segment |
| --- | --- |
| `/` | Landing page |
| `/main`, `/main/explorePharmacies` | Main site and pharmacy exploration |
| `/login`, `/login/forgetPassword` | Login and recovery |
| `/signup`, `/signup/createAccount/[id]` | Signup and account creation |
| `/patient`, `/patient/pharmacies`, `/patient/profile`, `/patient/request/[id]`, `/patient/requests` | Patient home, pharmacy list, profile, request details, and request history |
| `/pharmacy`, `/pharmacy/pharmacies`, `/pharmacy/profile`, `/pharmacy/requests` | Pharmacy home, pharmacy directory, profile, and requests |
| `/admin`, `/admin/profile`, `/admin/requests/[id]` | Admin dashboard, profile, and request details |
| `/dashboard`, `/profile` | Additional top-level pages |

The patient and pharmacy layouts fetch their respective profiles and provide role-specific navigation; the patient layout also provides the patient request context. The admin layout loads the admin profile.

### Next.js Route Handlers

Handlers below are under `/api`; methods are taken from the exported handlers in `frontend/app/api`.

| Route group | Routes and methods |
| --- | --- |
| Auth | `POST /auth/login`, `/auth/forget-password`, `/auth/reset-password`, `/auth/verify-otp`, `/auth/verify-signup-otp`, `/auth/resend-signup-otp`, `/auth/signout`, `/auth/pharmacy_document_save` |
| Directory and requests | `GET /data-lists/pharmacies`; `POST /requests/getRequests` |
| Patient | `POST /patient/changeEmail`, `/patient/changeImg`, `/patient/changePassword`, `/patient/createRequest`, `/patient/request/[id]`, `/patient/updateProfile` |
| Pharmacy | `POST /pharmacy/changeEmail`, `/pharmacy/changeImg`, `/pharmacy/changePassword`, `/pharmacy/createResponse`, `/pharmacy/updateProfile`; `GET /pharmacy/getRequests` |
| Admin | `GET /admin/pharmacies`, `/admin/requests`, `/admin/responses`; `DELETE /admin/pharmacies/[id]`, `/admin/requests/[id]`, `/admin/responses/[id]`; `PATCH /admin/pharmacies/[id]/status`, `/admin/profile`, `/admin/profile/email`, `/admin/profile/password`; `GET /admin/profile`, `/admin/requests/[id]` |

`frontend/app/api/admin/proxy.ts` is a shared proxy helper, not a Route Handler itself. The login handler forwards credentials to Express and stores the returned access token in an HTTP-only `access-token` cookie. Auth recovery handlers forward requests through the shared auth proxy. Other authenticated handlers read the cookie and pass it upstream as `Authorization: Bearer ...`.

### Flutter client

`mobile/lib/network/api_endpoints.dart` lists the API paths, and `BaseApi` sends JSON to the local development URL (`10.0.2.2:3001` on Android and `localhost:3001` on iOS/macOS/Linux). The mobile app uses Supabase Auth initialization in `main.dart`, uploads images/documents through Supabase Storage, subscribes to Postgres changes for `request` and `response` in `RealtimeService`, and uses Socket.IO for request/response events.

## Source map

- Express routes and setup: [`backend/main.js`](../backend/main.js), [`backend/routers/`](../backend/routers)
- Validation: [`backend/schemas/`](../backend/schemas)
- Next.js route handlers: [`frontend/app/api/`](../frontend/app/api)
- Flutter API/realtime clients: [`mobile/lib/network/`](../mobile/lib/network)
