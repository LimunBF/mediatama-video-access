# Testing plan

Use Pest feature tests and isolated MySQL test schema (or compatible SQLite for simple tests; MySQL-specific constraints/concurrency must be checked in MySQL). Assert target is test schema before RefreshDatabase or destructive commands. Storage::fake for upload unit/feature tests; actual tiny MP4 for playback/manual range tests. Freeze server time for expiry tests. Do not test with real customer data.

| ID  | Scenario                                                   | Expected                                                                     |
| --- | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| T01 | Admin/customer login; guest routes                         | correct redirect; guest blocked                                              |
| T02 | Public registration endpoint                               | disabled                                                                     |
| T03 | Customer direct admin CRUD/approval URL                    | forbidden; no data change                                                    |
| T04 | Admin create/update/delete customer                        | validated, hashed password, forced customer role                             |
| T05 | Duplicate email/invalid password                           | validation error                                                             |
| T06 | Valid MP4 upload and metadata edit                         | private file and DB row exist                                                |
| T07 | Invalid type, oversized upload, URL only                   | rejected                                                                     |
| T08 | Replace/delete video                                       | metadata consistent; old file cleanup; grants inaccessible after delete      |
| T09 | Request access as customer                                 | pending own request                                                          |
| T10 | Duplicate pending/scheduled/active request                 | rejected, no duplicate row                                                   |
| T11 | Approve with a valid duration or WIB date range            | approved + exactly one grant, correct times                                  |
| T12 | Invalid duration, past/invalid range or repeated review    | rejected, no extra grant                                                     |
| T13 | Unapproved/wrong customer/wrong video direct media request | 403                                                                          |
| T14 | Valid grant before expiry                                  | 200 or 206, private/no-store                                                 |
| T15 | At exact expiry and later                                  | 403, renewal possible                                                        |
| T16 | Guest media URL                                            | denied, no video bytes                                                       |
| T17 | Missing private file                                       | 404 without path leakage                                                     |
| T18 | Authorized Range bytes=0-99                                | 206, Content-Range and correct bytes; invalid range 416 where applicable     |
| T19 | Expired Range request                                      | denied before binary response                                                |
| T20 | Optional rejected/revoked access                           | cannot play; request again allowed                                           |
| T21 | Concurrent requests/approval                               | one pending/grant; verify two MySQL connections contend on the customer lock |
| T22 | Cascade delete customer                                    | dependent grants gone; cannot authenticate/stream                            |

Manual browser: admin creates customer and uploads playable MP4; customer requests; admin approves for 1 minute; customer plays and seeks; wait until boundary; player clears, fresh media request denied, repeat request works. Verify direct URL in private window and second customer. Check responsive layout, keyboard navigation, upload errors and progress. Browser buffering may contain already delivered data; disclose this limitation. Check PHP upload limits with a real upload. Test fresh installation using a separate disposable schema. Run build, typecheck/lint scripts, feature tests; record actual results and remaining limitations.

Delivery checks: no .env, secrets, real database, private videos, vendor/node_modules, or large media committed; only synthetic SQL and sample credentials. Include reproducible media demo instructions or appropriately licensed tiny sample. Verify GitHub link access before manual submission.

## Phase 7.3 verification

| Scope                                    | Evidence                                                                                                                                                                                                                                                                                 |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR01–FR03 Authentication, roles and CRUD | Authentication, Foundation, AdminCustomer and AdminVideo feature tests. Chromium verified both roles, customer create/edit/delete, a real MP4 upload, admin preview, video metadata update and video deletion.                                                                           |
| FR04–FR05 Requests and review            | AccessWorkflow tests cover ownership, invalid inputs, duplicates, transactional rollback and MySQL lock contention. Chromium verified request, rejection and renewal, immediate approval, WIB scheduling and duplicate denials.                                                          |
| FR06–FR07 Playback and renewal           | ProtectedPlayback tests cover GET, HEAD, ranges, exact start and expiry, and denied requests for wrong video, role or customer. Chromium decoded an H.264 MP4, sought to 55 seconds, stopped and cleared the player at expiry, denied fresh Range and HEAD requests and allowed renewal. |
| FR08 Database                            | Confirmed the five business tables and foreign keys on the dedicated development database. Foundation tests cover constraints, cascades and synthetic seeds. The SQL export is a Phase 8 deliverable.                                                                                    |
| FR09 Delivery                            | Reproducible packaging, fresh setup and manual submission remain Phase 8 deliverables.                                                                                                                                                                                                   |

Full isolated MySQL Pest suite passed with 88 tests, 660 assertions and three existing two-factor skips. Production frontend build, TypeScript, frontend lint and formatting, Pint, PHPStan and git diff checks passed. Composer and npm reported zero advisories. Chromium verified the mobile approval dialog's Escape and focus behavior. The synthetic customer and video were deleted and the private video directory was empty afterward.
