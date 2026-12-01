# Technology and local environment

Windows, Laravel Herd 1.25.0, PHP 8.4.11 NTS, Composer 2.9.3, Laravel Installer 5.24.0, FNM Node 24.22.2, npm 11.19.1, Git 2.56.1.windows.1, MySQL Community 8.4.13 LTS (Windows service MySQL84 running), DBeaver 26.3.0. These are user-reported verified terminal outputs; installer version is not framework version. PHP extensions previously checked. PHP config `C:\Users\lenovo\.config\herd\bin\php84\php.ini`.

Target Laravel 13.x with official React starter kit (verify resolved Laravel/PHP compatibility), Inertia, React TypeScript, shadcn/ui, Tailwind, Vite, Fortify, Eloquent, Pest. Use Lucide, Sonner, TanStack Table only where needed. HTML5 video first; no extra player required. Keep lockfiles.

Proposed root `D:\Development\Projects\mediatama-video-access`; if actual path differs, use current workspace. npm cache `D:\Development\npm-cache`. MySQL `127.0.0.1:3307`, data `D:\MySQL\data`, executable `D:\MySQL\bin\mysql.exe`, config `D:\MySQL\data\my.ini`. Do not invoke ambiguous mysql PATH (may resolve to XAMPP MariaDB). Legacy stacks must remain untouched. MySQL data directory permissions not independently verified.

Create dedicated schemas `mediatama_video_access` and `mediatama_video_access_test` and least-privilege local app/test users through DBeaver or explicit MySQL executable. Do not reuse real passwords or commit them. Example `.env` keys: DB_CONNECTION=mysql, DB_HOST=127.0.0.1, DB_PORT=3307, DB_DATABASE=mediatama_video_access, DB_USERNAME=mediatama_app, DB_PASSWORD=(local secret). APP_URL=http://127.0.0.1:8000; APP_TIMEZONE=UTC if wired into config. Set test DB explicitly via phpunit.xml or .env.testing; confirm actual connection. Avoid inherited SQLite defaults if testing MySQL-specific constraints.

Run `composer run dev` if starter kit provides it; otherwise separate `php artisan serve` and `npm run dev`. Verify upload limits for CLI PHP used by artisan server, not Apache. Suggested max upload 100 MiB, PHP upload_max_filesize >=100M, post_max_size > upload limit. Do not change global config without approval; use project-specific launch flags if necessary and document them.

References (consult installed-version docs): https://laravel.com/docs/starter-kits ; https://github.com/laravel/react-starter-kit ; https://inertiajs.com/ ; https://ui.shadcn.com/ ; https://symfony.com/doc/current/components/http_foundation.html ; https://laravel.com/docs/authorization ; https://laravel.com/docs/filesystem ; https://laravel.com/docs/http-tests .
