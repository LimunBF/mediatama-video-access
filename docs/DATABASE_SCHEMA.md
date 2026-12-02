# Skema database

Aplikasi menggunakan lima tabel bisnis di luar tabel framework. ID menggunakan bigint unsigned, tipe foreign key mengikuti kolom yang dirujuk, dan tabel memakai InnoDB serta utf8mb4. Waktu disimpan dalam UTC dan tampil dalam Asia/Jakarta (WIB). Status izin kedaluwarsa dihitung dari waktu akses.

```mermaid
erDiagram
 ROLES ||--o{ USERS : ditetapkan
 USERS ||--o{ VIDEOS : mengunggah
 USERS ||--o{ ACCESS_REQUESTS : mengajukan
 USERS o|--o{ ACCESS_REQUESTS : meninjau
 VIDEOS ||--o{ ACCESS_REQUESTS : diminta
 ACCESS_REQUESTS ||--o| VIDEO_ACCESSES : menghasilkan
```

| Tabel           | Kolom dan constraint                                                                                                                                                                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| roles           | `id` PK, `name` unik (`admin`/`customer`), timestamp                                                                                                                                                                                                                 |
| users           | `id` PK, `role_id` FK dengan restrict, `name`, `email` unik, hash `password`, `remember_token` opsional, kolom autentikasi bawaan, timestamp                                                                                                                         |
| videos          | `id` PK, `uploaded_by` FK ke users dengan restrict, `title` varchar(255), `description` text opsional, `file_path` unik, `original_filename`, `mime_type`, `file_size` bigint unsigned, timestamp                                                                    |
| access_requests | `id` PK, `customer_id` FK ke users dengan cascade, `video_id` FK ke videos dengan cascade, `status` (`pending`/`approved`/`rejected`), `reviewed_by` FK opsional ke users dengan restrict, `reviewed_at` opsional, timestamp. `created_at` mencatat waktu pengajuan. |
| video_accesses  | `id` PK, `access_request_id` FK unik ke access_requests dengan cascade, `starts_at`, `expires_at`, `revoked_at` opsional, timestamp, `CHECK (expires_at > starts_at)`                                                                                                |

Index tersedia pada `access_requests(customer_id, video_id, status)`, `access_requests(status, created_at)`, dan `video_accesses(expires_at)`. Data peninjau disimpan pada permintaan. Penghapusan pelanggan atau video juga menghapus permintaan dan izin terkait melalui cascade. Antarmuka meminta konfirmasi penghapusan dan pengelolaan pelanggan tidak menyediakan opsi untuk menghapus admin. Spesifikasi tidak mewajibkan retensi audit atas data yang dihapus.

Transaksi mengambil `SELECT FOR UPDATE` pada baris pelanggan, lalu shared lock pada video. Saat meninjau, transaksi juga mengunci permintaan. Layanan memeriksa ulang peran pelanggan, keberadaan video, permintaan yang menunggu persetujuan, dan izin aktif atau terjadwal yang belum dicabut. Persetujuan memerlukan status `pending`. Constraint unik pada `access_request_id` mencegah lebih dari satu izin untuk permintaan yang sama.

Ekspor SQL berisi skema, riwayat migration, dan nama peran. Seeder lokal membuat akun sintetis jika kata sandinya diisi. Data akun, video, dan data runtime tidak disertakan dalam ekspor. [Pilihan instalasi](../README.md#local-installation)
