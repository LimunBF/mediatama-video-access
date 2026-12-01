# Architecture

Single Laravel application and repository. Browser React pages render via Inertia; session/cookie authentication and CSRF via Laravel web middleware. No separate API required. Media endpoint returns a normal binary HTTP response, not an Inertia page. Database holds metadata and permission records; private disk holds actual video files.

```mermaid
flowchart TD
 A[Admin React portal] --> I[Inertia and Laravel web routes]
 C[Customer React portal] --> I
 I --> M[Authentication and role middleware]
 M --> P[Controllers and policies]
 P --> S[Approval service]
 S --> D[(MySQL)]
 P --> D
 C --> V[Protected media route]
 V --> G[Video watch policy]
 G --> D
 G --> F[Private filesystem]
 F --> C
```

Controllers: Admin/CustomerController, Admin/VideoController, Admin/AccessRequestController, Customer/VideoController, Customer/AccessRequestController, VideoStreamController. Names may follow actual scaffold. Form Requests for input, VideoPolicy and customer/request authorization, AccessService for request/approval transactions. Eloquent models Role, User, Video, AccessRequest, VideoAccess. No repository abstraction unless justified.

Routes (proposed): /admin/dashboard; /admin/customers resource; /admin/videos resource; /admin/access-requests list and POST /{request}/approve; /customer/dashboard; /customer/videos; /customer/videos/{video}; POST /customer/videos/{video}/requests; /customer/requests; GET /videos/{video}/stream (auth + policy). Optional reject/revoke POST/PATCH routes. Server-side pagination/filtering for lists. Use route model binding, server identity and policies, avoid trusting client role or user ID. No state changes on GET.

Private storage `storage/app/private/videos` with generated filenames, never public symlink for video files. Stream via Laravel response()->file on trusted local absolute path, verify file exists; set validated video Content-Type and private,no-store cache header. Symfony BinaryFileResponse handles byte range for local files; verify 206/416 in actual runtime. Authorize every request including Range/HEAD; frontend timer pauses and clears source on expiry. Already-delivered bytes and ongoing responses cannot be recalled; no DRM claim. A signed URL alone is not sufficient to enforce user-specific permission. Do not expose original storage paths in Inertia props. Admin preview allowed by policy.

Uploads: validate MP4 file and size, use generated filename; store new file before metadata transaction, remove new file on DB failure, remove old file only after successful commit. Log cleanup failures. Deletion removes metadata/access rows transactionally, then file cleanup after commit; deny stream immediately once row gone. Avoid deleting files before commit. Never run shell commands with user-supplied names.
