# Business rules

BR01 Admin creates customer; public registration disabled, role forced to customer. Admin role seeded, never accepted from customer form. Email unique; hash password, never return password. Login redirects by role. Editing password optional and only applied when supplied.

BR02 Admin uploads actual MP4, validated type/size, not a URL. All customers can browse metadata; file is private. Admin can preview. Customers cannot create/edit/delete videos or users.

BR03 Customer requests own access for existing video. Deny duplicate pending request or valid active grant. New request allowed after expiry or rejection. Use transaction and stable lock per DATABASE_SCHEMA. Customer identity from session. Do not allow arbitrary customer ID or status from input.

BR04 Admin approves a pending request using integer duration in minutes (proposed range 1 to 10080; default 60; provide hour/day presets). Grant begins immediately at server time; expires_at = starts_at + duration. Set status and review metadata and create grant within one transaction. Approval twice is invalid. Optional reject records reviewer/time without grant. No future scheduling in MVP.

BR05 Access exists only when request approved, belongs to authenticated customer and specific video, grant not revoked, starts_at <= server_now AND server_now < expires_at. Expiration derived dynamically; no cron required. Store UTC; show WIB. Customer timer is UX only, not authorization. At expiry clear video src and show request again. Refresh/revalidate when tab regains focus; pass server time with expiry for clock-offset estimate. Server time authoritative.

BR06 Access status precedence: active, pending, expired/revoked/rejected (latest relevant request), not requested. Request state remains approved after expiry; do not rewrite history. Optional revoke timestamps grant; no customer revocation endpoint. No overlapping active grants. Use accurate button labels.

BR07 Guests redirected to login on web routes or denied media access; authenticated forbidden requests receive 403, missing records/files 404, invalid input uses Laravel validation errors, duplicate requests/approval rejected consistently with actionable message. Do not leak paths/credentials in UI.

BR08 Delete customer/video with explicit confirmation; hard delete cascading permissions and remove private file after commit. Existing buffered data cannot be recalled. Avoid unnecessary background jobs. Deletion and replacement cleanup behavior tested.

Proposed decisions beyond assignment: duration bounds, MP4-only, rejection/revocation, duplicate prevention, UTC, registration disabled, deletion semantics. Rejection/revocation may be deferred until mandatory flow passes.
