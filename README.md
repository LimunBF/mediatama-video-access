# VideoAccess

VideoAccess adalah aplikasi Laravel dan React untuk mengelola akses ke video yang disimpan secara privat. Aplikasi ini dibuat untuk tes teknis programmer Mediatama.

Admin mengelola akun pelanggan dan video, meninjau unggahan, serta menyetujui atau menolak permintaan akses. Akses bisa langsung berlaku berdasarkan durasi atau dijadwalkan dalam rentang waktu tertentu. Pelanggan dapat menelusuri katalog, mengajukan akses, melihat riwayat, dan menonton selama periode akses berlaku.

## Tampilan aplikasi

| Masuk                                                    | Dashboard admin                                                                                  |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| ![Halaman masuk VideoAccess](docs/screenshots/login.png) | ![Dashboard admin dengan ringkasan koleksi dan permintaan](docs/screenshots/admin-dashboard.png) |

| Katalog video                                                     | Pemutaran terlindungi                                            |
| ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![Katalog video pelanggan](docs/screenshots/customer-catalog.png) | ![Pemutar video saat akses aktif](docs/screenshots/playback.png) |

Lihat juga tampilan [pengelolaan pelanggan](docs/screenshots/admin-customers.png), [pengelolaan video](docs/screenshots/admin-videos.png), dan [dialog persetujuan](docs/screenshots/admin-approval.png).

## Teknologi dan arsitektur

Versi terverifikasi mencakup PHP **8.4.11**, Composer **2.9.3**, Laravel **13.44.1**, Fortify **1.44.0**, MySQL **8.4.13**, Node **24.22.2**, npm **11.19.1**, Inertia Laravel **3.8.0**, Inertia React **3.11.0**, React **19.3.1**, TypeScript **5.9.3**, Tailwind CSS **4.3.5**, Vite Plus **1.8.0**, dan Pest **5.3.7**. Komponen shadcn/ui tersedia di repositori. Versi dependensi dikunci oleh `composer.lock` dan `package-lock.json`.

Laravel menangani sesi, otorisasi, validasi, dan penyimpanan data. Inertia merender halaman React. MySQL menyimpan pengguna, metadata video, permintaan, dan izin akses. Endpoint media memeriksa izin sebelum mengirim MP4 dari private storage. Lihat [arsitektur](docs/ARCHITECTURE.md) dan [skema database dan ERD](docs/DATABASE_SCHEMA.md).

<a id="local-installation"></a>

## Instalasi lokal

1. Siapkan PHP 8.4, Composer, serta ekstensi PDO MySQL, Fileinfo, dan Mbstring. Gunakan versi Node dan npm di atas serta MySQL 8.4. Pastikan PHP dapat menulis ke direktori unggahan sementara. Untuk batas 100 MiB, atur `upload_max_filesize=100M` dan `post_max_size=128M`.
2. Buat skema MySQL **kosong** dan akun dengan hak akses khusus untuk skema tersebut. Contoh konfigurasi menggunakan `mediatama_video_access` melalui TCP port `3307`. Sesuaikan dengan lingkungan lokal.
3. Jalankan perintah berikut dari root proyek.

    ```powershell
    composer install --no-interaction --prefer-dist
    npm ci
    Copy-Item .env.example .env
    php artisan key:generate --no-interaction
    ```

    Pada shell POSIX, gunakan `cp .env.example .env`. Di file `.env`, gunakan `APP_ENV=local`, `APP_LOCALE=id`, dan `APP_FALLBACK_LOCALE=en`. Sesuaikan `APP_URL` dengan alamat lokal serta isi `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` sesuai akun MySQL. Mailer `log` menulis tautan pengaturan ulang kata sandi ke log lokal. Untuk instalasi bersama, gunakan transport email tepercaya, nonaktifkan debug, dan pakai HTTPS serta cookie sesi aman.

4. Sebelum seeding, isi `DEMO_ADMIN_PASSWORD` dan `DEMO_CUSTOMER_PASSWORD` di `.env` lokal yang diabaikan Git. Gunakan dua kata sandi berbeda. Pilih **satu** jalur instalasi di bawah, lalu masuk sebagai `admin@example.test` atau `customer@example.test` dengan kata sandi masing-masing. Seeder hanya membuat akun demo pada lingkungan `local` atau `testing` jika kata sandinya diisi. Menjalankan seeder lagi tidak mengubah kata sandi akun yang sudah ada.

### A. Migration dan seeder

```sh
php artisan migrate --no-interaction
php artisan db:seed --no-interaction
```

### B. Impor SQL dan seeder

Impor ke skema aplikasi yang kosong. Ekspor membuat tabel, mencatat empat migration, dan menambahkan dua peran. Data akun, sesi, dan video dibuat secara lokal. [Ekspor SQL](database/exports/videoaccess.sql)

```sh
mysql --host=127.0.0.1 --port=3307 --user=YOUR_APP_USER --password YOUR_APP_SCHEMA
```

Masukkan kata sandi saat diminta. Dari klien MySQL yang dibuka di root proyek, jalankan perintah berikut.

```sql
SELECT DATABASE(), CURRENT_USER(), @@port;
SOURCE database/exports/videoaccess.sql;
EXIT;
```

Jalankan `php artisan migrate:status --no-interaction` untuk memastikan migration tercatat, lalu jalankan `php artisan db:seed --no-interaction` untuk membuat akun demo. Jika ada migration yang ditambahkan setelah ekspor dibuat, jalankan migration itu seperti biasa.

### Menjalankan aplikasi

```sh
npm run build
php artisan serve --host=127.0.0.1 --port=8000 --no-interaction
```

Buka alamat yang ditampilkan Laravel. Saat mengembangkan frontend, jalankan `npm run dev` di terminal terpisah. File video tetap berada di private storage dan disajikan melalui rute dengan autentikasi.

## Alur penggunaan

1. Masuk sebagai admin. Buat akun pelanggan jika perlu, lalu unggah MP4 dari menu **Video**. Untuk membuat contoh sintetis, gunakan `ffmpeg -f lavfi -i testsrc2=size=320x180:rate=24 -t 10 -c:v libx264 -pix_fmt yuv420p -movflags +faststart demo.mp4`.
2. Di sesi browser lain, masuk sebagai pelanggan. Buka video dalam **Katalog video** dan pilih **Ajukan akses**.
3. Sebagai admin, buka **Permintaan akses** dan pilih **Berdasarkan durasi** atau **Rentang waktu** dalam WIB.
4. Sebagai pelanggan, putar video dan geser posisi putar selama akses aktif. Setelah akses kedaluwarsa atau permintaan ditolak, pelanggan dapat memilih **Ajukan ulang**.

## Pengujian

Siapkan skema terpisah `mediatama_video_access_test` pada `127.0.0.1:3307` dan akun `mediatama_test@127.0.0.1` yang haknya terbatas pada skema tersebut. Buat `.env.testing` dari `.env.example`, atur `APP_ENV=testing` dan nilai `DB_*` akun testing, lalu jalankan `php artisan key:generate --env=testing --no-interaction`. Bootstrap pengujian memeriksa konfigurasi dan identitas MySQL sebelum migration. Gunakan hanya database testing.

```sh
php artisan test --compact
npm run types:check
npm run check
vendor/bin/pint --dirty --format agent
vendor/bin/phpstan analyse --memory-limit=512M --no-progress
```

Build frontend sebelum menjalankan tes agar halaman Inertia dapat dirender. Cakupan persyaratan dan bukti pengujian browser tersedia dalam [rencana pengujian](docs/TESTING_PLAN.md).

## Keamanan dan keterbatasan

Fortify menangani autentikasi sesi. Pendaftaran publik dinonaktifkan. Middleware peran dan policy membatasi tindakan admin, akses ke permintaan, dan akses media. Permintaan GET, HEAD, dan HTTP Range untuk pemutaran memeriksa akun, video, dan izin aktif sebelum membuka file. Respons media menggunakan cache `private, no-store`. Simpan file environment, unggahan, dan log lokal di luar Git.

Dukungan codec MP4 dan bahasa kontrol pemutar bawaan bergantung pada browser. Server menolak permintaan baru saat izin kedaluwarsa. Pembatasan timer pada tab latar belakang dapat menunda pembaruan hitung mundur. Data video yang sudah dikirim dan respons yang tengah dikirim tidak dapat ditarik kembali. Kontrol pencabutan izin berada di luar cakupan. Database menyimpan waktu dalam UTC dan antarmuka menampilkannya dalam WIB, sesuai rentang timestamp yang didukung MySQL.
