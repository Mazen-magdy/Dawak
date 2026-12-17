# Database schema and Supabase resources

## Evidence and limits

The tracked SQL under `backend/sql` defines and alters the `admin` table, adds `pharmacy.admin_disabled`, configures admin row-level security, and creates two admin deletion functions. It does **not** define the complete schema for `patient`, `pharmacy`, `request`, or `response`. The fields below for those tables are therefore the fields read, written, or validated by repository code—not a complete DDL contract. Inferred ID links describe application usage; foreign-key constraints and column types are not established here unless stated explicitly.

```mermaid
flowchart LR
    AuthUsers[("Supabase Auth<br/>auth.users")]
    Admin[("admin")]
    Patient[("patient")]
    Pharmacy[("pharmacy")]
    Request[("request")]
    Response[("response")]
    PatientImages[("Storage bucket<br/>patient_images")]
    RequestImages[("Storage bucket<br/>request-image")]
    PharmacyDocs[("Storage bucket<br/>pharmacies-documents")]

    AuthUsers -->|id FK in tracked SQL| Admin
    AuthUsers -.->|same user id used by app| Patient
    AuthUsers -.->|same user id used by app| Pharmacy
    Patient -.->|request.patient_id| Request
    Request -.->|response.request_id| Response
    Pharmacy -.->|response.pharmacy_id| Response
    Patient --> PatientImages
    Patient --> RequestImages
    Pharmacy --> PatientImages
    Pharmacy --> PharmacyDocs
```

Dashed links represent ID references in application code, not verified database foreign keys. Storage buckets are not relational tables.

## Tables and fields observed in code

### `admin`

The DDL in [`backend/sql/admin_setup.sql`](../backend/sql/admin_setup.sql) declares:

| Column | SQL declaration |
| --- | --- |
| `id` | `uuid` primary key, references `auth.users(id)` with `ON DELETE CASCADE` |
| `name` | `text NOT NULL` |
| `email` | `text NOT NULL UNIQUE` |
| `phone` | `text` |
| `img` | `text` |
| `address` | `text` |
| `latitude`, `longitude` | `double precision` |
| `last_modified` | `timestamptz NOT NULL DEFAULT now()` |

The SQL enables RLS and creates authenticated-user SELECT and UPDATE policies requiring the row ID to equal `auth.uid()` and the JWT `app_metadata.account_type` to equal `admin`. It also defines `admin_delete_request(bigint)` and `admin_delete_pharmacy(uuid)` as `SECURITY INVOKER` functions, revokes execution from public/anon/authenticated, and grants execution to `service_role`.

### `patient`

Observed fields: `id`, `name`, `email`, `phone`, `img`, `address`, `latitude`, `longitude`, `last_modified`, and `status`. The profile endpoints select or update profile fields by `id = req.user.id`; successful email changes also update Auth and this table. Signup verification sets `status` to `active`.

### `pharmacy`

Observed fields: `id`, `name`, `email`, `description`, `image`, `phone`, `address`, `latitude`, `longitude`, `status`, `admin_disabled`, `links`, `legal_docs`, `created_at`, and `last_modified`. Profile, directory, request, response, admin, and account-authorization code reads subsets of these fields. The tracked SQL adds `admin_disabled boolean NOT NULL DEFAULT false`; pharmacy authorization and Socket.IO admission reject disabled or inactive pharmacies.

### `request`

Observed fields: `id`, `patient_id`, `created_at`, `name`, `image`, `status`, and `visited_pharmacies`. Request creation writes the supplied `name` and/or image URL, `patient_id` from the authenticated user, `status: "pending"`, and `visited_pharmacies: []`. Request IDs are treated as positive integers by response validation and admin deletion.

### `response`

Observed fields: `id`, `created_at`, `status`, `price`, `amount`, `notes`, `request_id`, and `pharmacy_id`. A response includes a request ID, price, amount, optional nullable notes, and optional boolean status; the Zod response schema defaults status to `true`. Response creation links the current pharmacy and request. The controller checks for an existing response for the same request/pharmacy pair before inserting.

### Supabase Storage

Code uploads to these buckets:

| Bucket | Usage seen |
| --- | --- |
| `request-image` | Patient prescription image uploads; object path is `<patient-id>/<random-uuid>.<jpg\|png\|webp>`, and the generated public URL is sent with request creation |
| `patient_images` | Patient and pharmacy profile-image uploads |
| `pharmacies-documents` | Pharmacy signup document PDF upload |

Bucket access rules are not defined in the tracked SQL reviewed here. Public URL generation in application code does not establish the bucket's access policy.

## Validation and query behavior

- `updatePatientProfileSchema` and `updatePharmacyProfileSchema` are strict Zod objects. Patient phone validation uses the Egyptian mobile-number pattern; both profile schemas bound coordinates to latitude/longitude ranges.
- Admin profile/status/password inputs use local strict Zod schemas in `adminController.js`.
- `createRequestSchema` is strict and requires at least one of a non-empty medicine `name` or URL `image`.
- `createResponseSchema` requires a positive integer `request_id`, nonnegative `price`, and positive integer `amount`.
- Auth Zod schemas validate login, password recovery, OTP, and reset-password operations. Signup schemas are exported in `auth.schema.js`, but the signup controllers perform their own required-field checks instead.
- Pharmacy-directory and request-list queries use pagination. Request “today” filters use the `Africa/Cairo` day boundary in `dataListsController.js`.

## Related code

- Queries: [`backend/Controllers/`](../backend/Controllers)
- Middleware account checks: [`backend/middlewares/authorizeAccountType.js`](../backend/middlewares/authorizeAccountType.js)
- Zod schemas: [`backend/schemas/`](../backend/schemas)
- Mobile direct Realtime subscriptions: [`mobile/lib/network/realtime_service.dart`](../mobile/lib/network/realtime_service.dart)
