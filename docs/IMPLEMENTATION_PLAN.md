# Implementation plan and phase gates

Time budget: three days per assignment, exact cutoff not confirmed. Estimate 16–22 effective hours including testing; not a guarantee. Prioritize vertical slice over polish. Each phase requires explicit review before proceeding.

| Phase             | Tasks                                                                                                                              | Exit gate                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 0 Environment     | User verified runtimes and service                                                                                                 | Ready per reported outputs; DB app connection still pending                               |
| 1 Planning        | Review docs and assumptions                                                                                                        | Candidate accepts scope and schema                                                        |
| 2 Bootstrap       | Create project with official React kit, verify versions and lockfiles, Git init, safe isolated schemas, .env.example, install deps | App loads; DB connection and baseline tests pass                                          |
| 3 Foundation      | Migrations, roles, demo seeds, auth, disable registration, role routes/policies                                                    | Both users login; forbidden route tests pass                                              |
| 4 Admin CRUD      | Customer CRUD; video CRUD/upload/preview; private storage                                                                          | Valid upload and CRUD work; invalid upload denied                                         |
| 5 Access workflow | Customer catalog, transactional request/review, immediate and scheduled grants, dynamic expiry                                     | Immediate and scheduled grants activate/expire on server time; renewal and rejection work |
| 6 Playback        | Protected media route, byte ranges, countdown, history                                                                             | Unauthorized/expired access denied; allowed MP4 plays/seeks                               |
| 7 UI/QA           | Responsive layout, errors, optional rejection/revoke, automated tests, manual browser checks                                       | Core acceptance criteria all pass                                                         |
| 8 Delivery        | SQL export synthetic data, README, screenshots, fresh setup verification, secret scan, git review                                  | Reproducible submission; candidate manually pushes and submits                            |

Day 1: phases 2–4. Day 2: phases 5–6 plus core tests. Day 3: phases 7–8. If behind schedule, drop optional features (charts, dark mode, animated UI, revoke) rather than reducing authorization or testing. No deployment unless employer explicitly asks.

Bootstrap example (PowerShell, only after path approval):

```
New-Item -ItemType Directory -Force D:\Development\Projects
Set-Location D:\Development\Projects
laravel new mediatama-video-access
```

Choose React, built-in auth, MySQL, Pest; avoid automatic migrations against wrong database. If installer prompts differ, report choices. Configure dedicated schema before running migrations. Check `php artisan --version`, `composer show`, `npm ls --depth=0`. Do not force package upgrades. Copy planning AGENTS.md and docs into project root AFTER scaffold creation (installer may require empty target). Keep planning docs private locally if they contain environment details or agent notes; decide what to publish. README public should be concise and reproducible.

At every phase run relevant checks (`php artisan test`, `npm run build`, installed lint/typecheck scripts); confirm actual scripts via package.json. Review diff and git status. Never run destructive commands on existing databases. Commit suggestions: chore bootstrap; feat auth and schema; feat admin CRUD; feat access workflow; feat secure playback; test security; docs delivery. Candidate approves commits/pushes.
