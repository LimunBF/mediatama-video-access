# Database schema

Five business tables, excluding framework tables. Use unsigned bigint IDs, UTC datetime/timestamps consistently, InnoDB and utf8mb4. All FK types match. Use PHP backed enums or validated constants for states. No mutable stored 'expired' flag.

```mermaid
erDiagram
 ROLES ||--o{ USERS : assigns
 USERS ||--o{ VIDEOS : uploads
 USERS ||--o{ ACCESS_REQUESTS : requests
 USERS o|--o{ ACCESS_REQUESTS : reviews
 VIDEOS ||--o{ ACCESS_REQUESTS : concerns
 ACCESS_REQUESTS ||--o| VIDEO_ACCESSES : grants
```

| Table           | Fields and constraints                                                                                                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| roles           | id PK, name unique (admin/customer), timestamps                                                                                                                                                            |
| users           | id PK, role_id FK restrict, name, email unique, password hash, remember_token nullable, starter auth fields as needed, timestamps                                                                          |
| videos          | id PK, uploaded_by FK users restrict, title varchar(255), description text nullable, file_path unique, original_filename, mime_type, file_size unsigned bigint, timestamps                                 |
| access_requests | id PK, customer_id FK users cascade, video_id FK videos cascade, status (pending/approved/rejected), reviewed_by FK users nullable restrict, reviewed_at nullable, timestamps (created_at is request time) |
| video_accesses  | id PK, access_request_id unique FK access_requests cascade, starts_at, expires_at, revoked_at nullable, timestamps; CHECK expires_at > starts_at if supported in migration                                 |

Indexes: access_requests(customer_id, video_id, status), access_requests(status, created_at), video_accesses(expires_at). Use unique grant/request constraint. Store grant timestamps using a UTC MySQL connection and derive scheduled/active/expired without additional columns. Keep reviewer ID on request rather than duplicating approver in grant. Hard delete customer or video cascades dependent requests/grants; historical data for deleted entities is intentionally removed for MVP. Confirm destructive action in UI. Admin account deletion is not offered. No audit retention requirement in source.

Concurrency: serialize request creation and approval on a stable customer row via SELECT FOR UPDATE inside a transaction (customer, shared video lock, then request when reviewing). Recheck customer role, video existence, pending requests and unrevoked, unexpired grants, including scheduled grants, under lock. Approval also locks request and verifies pending; unique access_request_id guards duplicate grants. Handle concurrent deletion/FK errors gracefully. Do not rely on an unprotected exists() check to prevent duplicates.

Seed roles, synthetic admin and customer accounts, optional metadata only if matching demo media exists. Export synthetic DB using explicit `D:\MySQL\bin\mysqldump.exe` with local credentials prompt or DBeaver. Do not export any old schema or real data. SQL dump plus migrations/seeders; README describes alternative setup paths, not both sequentially.
