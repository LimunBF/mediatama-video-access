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
