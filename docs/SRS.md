# Software Requirements Specification

## Source and scope

Source: MATERI TES PROGRAMMER(1).docx, Mediatama, Soal Test Web Developer. The assignment allows any framework, requires uploaded video files rather than URL insertion, two user levels (admin/customer), administrator CRUD for customers and videos, customer requests and time-limited approval, repeat requests after expiry, at least four tables, system and database on GitHub, submission by email or WhatsApp, three days. No deployment requirement is stated. The exact submission cutoff and AI policy are not confirmed.

## Functional acceptance criteria

| ID   | Requirement              | Acceptance criteria                                                                                                                                                            |
| ---- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR01 | Authentication and roles | Admin/customer can sign in; authenticated routes enforce role; guests cannot stream; no public registration (design decision).                                                 |
| FR02 | Customer CRUD            | Admin lists, creates, edits and deletes customer accounts; unique email, hashed password, no role escalation; customers cannot access these endpoints.                         |
| FR03 | Video CRUD               | Admin lists, creates with actual MP4 upload, edits metadata/replaces file and deletes video. File type and size validated; no URL-only creation.                               |
| FR04 | Request                  | Customer sees video catalog and requests one specific video; a pending request is persisted; no duplicate pending request or scheduled/active grant.                           |
| FR05 | Approval                 | Admin approves with an immediate positive duration or a valid WIB date range, or rejects the pending request. Approval creates one grant atomically. Only an admin can review. |
| FR06 | Playback                 | Authorized customer plays video during [starts_at, expires_at); guest, wrong customer or expired grant is denied at media endpoint.                                            |
| FR07 | Renewal                  | After expiry or rejection the customer can make a new request; original history remains available for nondeleted records.                                                      |
| FR08 | Database                 | Five business tables and explicit foreign keys; migration, demo seeder and synthetic SQL export.                                                                               |
| FR09 | Delivery                 | GitHub contains reproducible source and database; README includes setup, demo credentials, limitations and test commands. Candidate sends link manually.                       |

## Quality goals

Responsive desktop/mobile layout, accessible labels and keyboard controls, meaningful errors/loading/empty states, server-side validation, no credential leakage. No quantitative performance SLA supplied. Keep playback compatible with common MP4 (H.264/AAC); no transcoding. Use UTC for persisted timestamps, Asia/Jakarta for presentation. Default application language Indonesian, consistent labels (proposal).

## Explicitly optional

Revoke permission, dashboard counters, search/filter, countdown and upload progress are useful enhancements; countdown is strongly recommended for the expiry UX. Dark mode and charts are deferred. No payments, DRM, live streaming, cloud storage, video processing, email integration or separate REST API.
