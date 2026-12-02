# Technology and local setup

The verified runtime and dependency versions are listed in the [README](../README.md#stack-and-architecture). The Laravel and npm lockfiles define the installed dependency graph. shadcn/ui components live in the JavaScript source tree.

Use MySQL 8.4 with dedicated application and testing schemas and schema-scoped accounts. The project examples use TCP `127.0.0.1:3307`. The test bootstrap requires that host and port and checks the actual MySQL account and schema before destructive test setup. The app schema, unlike the test connection, can be configured for a different local port.

Verify upload settings in the PHP runtime used by the HTTP server. The local example uses a 100 MiB application limit, `upload_max_filesize=100M`, `post_max_size=128M`, and `memory_limit=256M`. The upload temporary directory and private storage directory must be writable. For local setup, dependency installation, both database paths, and the demo workflow, follow the [README](../README.md#local-installation).
