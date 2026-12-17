# Request and response flows

## Authentication and browser session

The browser login form posts to the Next.js `/api/auth/login` handler. That handler forwards credentials to Express `/auth/login`; Express validates them with `signinSchema` and calls Supabase Auth. On success, Next.js sets the returned access token as an HTTP-only `access-token` cookie. Authenticated web handlers read this cookie and forward it as a Bearer token. Patient and pharmacy signup forms call Express `/auth/patient/signup` and `/auth/pharmacy/signup` directly using the configured API URL; signup OTP and password-recovery actions use Next.js `/api/auth` handlers.

```mermaid
sequenceDiagram
    actor User
    participant Web as Next.js browser
    participant Next as Next.js Route Handler
    participant API as Express /auth/login
    participant Auth as Supabase Auth
    User->>Web: Submit email and password
    Web->>Next: POST /api/auth/login
    Next->>API: POST /auth/login
    API->>API: Validate signinSchema
    API->>Auth: signInWithPassword
    Auth-->>API: user and session
    API-->>Next: session access token
    Next-->>Web: user response + HTTP-only access-token cookie
```

Signup is exposed through `/auth` on Express. Signup OTP verification/resend and password recovery are exposed through Express `/auth` endpoints and corresponding Next.js `/api/auth` handlers. Signup verification calls Supabase Auth, then updates the matching `patient` or `pharmacy` row's status to `active`.

## Patient request creation

The patient UI submits an optional medicine name and/or prescription image to `POST /api/patient/createRequest` as form data. The Next handler requires the session cookie, accepts JPG/PNG/WebP images up to 10 MiB, obtains the patient's ID from `/patient/profile`, uploads an image when present, then forwards the name and/or resulting public URL to Express. If request creation fails after upload, the handler attempts to remove that uploaded object.

Express authenticates the Bearer token, applies the request router's account-type middleware, validates the body with `createRequestSchema`, and inserts a pending `request`. It then queries active pharmacies, emits `new_request` to their Socket.IO rooms, and calls the OneSignal pharmacy notification service.

```mermaid
sequenceDiagram
    actor Patient
    participant Web as Patient UI
    participant Next as POST /api/patient/createRequest
    participant API as Express
    participant Auth as Supabase Auth
    participant Storage as Supabase Storage
    participant DB as Supabase Postgres
    participant Socket as Socket.IO
    participant Push as OneSignal

    Patient->>Web: Enter name and/or attach image
    Web->>Next: Multipart form + access-token cookie
    Next->>API: GET /patient/profile (Bearer token)
    API->>Auth: Verify token
    API->>DB: Read patient profile
    DB-->>Next: Patient ID
    opt Image attached
        Next->>Storage: Upload to request-image/<patient-id>/<uuid>.<ext>
        Storage-->>Next: Object path
        Next->>Next: Build public image URL
    end
    Next->>API: POST /requests/create (name and/or image URL)
    API->>Auth: Verify token
    API->>API: Validate createRequestSchema
    API->>DB: Insert pending request
    API->>DB: Read active pharmacy IDs
    API->>Socket: Emit new_request to pharmacy_<id> rooms
    API->>Push: Notify pharmacies
    API-->>Next: Created request
    Next-->>Web: Forward API result
```

## Pharmacy response

The pharmacy UI sends the request ID, price, quantity/amount, notes, and optional status through `POST /api/pharmacy/createResponse`. The Next handler normalizes `quantity` to `amount` and `note` to `notes`, then forwards the request to Express `/requests/response`.

The Express controller validates `createResponseSchema`, loads the authenticated pharmacy and target request, checks for an existing response from that pharmacy for the request, and inserts the response. It emits `new_response` to the patient's Socket.IO room and sends a OneSignal notification.

```mermaid
sequenceDiagram
    actor Pharmacy
    participant Web as Pharmacy UI
    participant Next as POST /api/pharmacy/createResponse
    participant API as Express
    participant DB as Supabase Postgres
    participant Socket as Socket.IO
    participant Push as OneSignal
    Pharmacy->>Web: Submit offer
    Web->>Next: Request ID, price, amount, notes
    Next->>API: POST /requests/response (Bearer token)
    API->>API: Authenticate and validate createResponseSchema
    API->>DB: Load pharmacy and request
    API->>DB: Check for existing pharmacy response
    API->>DB: Insert response
    API->>Socket: Emit new_response to patient_<id>
    API->>Push: Notify patient
    API-->>Next: Created response
    Next-->>Web: Forward API result
```

## Live updates and retrieval

The Express Socket.IO authentication middleware verifies the handshake token with Supabase Auth and admits patient or pharmacy accounts; pharmacy status is checked before connection. The server joins the user's private `<account-type>_<user-id>` room. New request and response events are emitted to pharmacy and patient rooms respectively. The Flutter app also subscribes directly to Postgres `request` and `response` changes using Supabase Realtime.

For patient request lists, `/data-lists/requests` loads the authenticated patient's paginated requests, then their responses, then pharmacy summaries; it groups the results before returning them. Pharmacy request lists use `/data-lists/pharmacy-requests` and include whether the pharmacy has responded and whether its response marked the request unavailable. Both use `Africa/Cairo` date boundaries for “today” filters.

## Related handlers

- Express creation and notification logic: [`backend/Controllers/requestController.js`](../backend/Controllers/requestController.js)
- Request retrieval: [`backend/Controllers/dataListsController.js`](../backend/Controllers/dataListsController.js)
- Socket authentication and room setup: [`backend/middlewares/socketAuthMiddleware.js`](../backend/middlewares/socketAuthMiddleware.js), [`backend/main.js`](../backend/main.js)
- Patient UI request list: [`frontend/app/components/patientComponents/latestRequestsComponents/LatestRequests.tsx`](../frontend/app/components/patientComponents/latestRequestsComponents/LatestRequests.tsx)
