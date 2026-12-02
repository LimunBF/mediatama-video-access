# Arsitektur

VideoAccess adalah satu aplikasi Laravel dengan halaman React yang dirender melalui Inertia. Fortify mengelola autentikasi sesi. Middleware web memverifikasi CSRF pada rute yang mengubah data. Middleware peran melindungi ruang kerja admin dan pelanggan. Policy memeriksa kepemilikan dan izin pada setiap data yang diminta. Pendaftaran publik dinonaktifkan.

```mermaid
flowchart LR
    A[Ruang kerja admin] --> W[Rute web Laravel]
    C[Ruang kerja pelanggan] --> W
    W --> R[Middleware sesi dan peran]
    R --> P[Controller dan policy]
    P --> S[AccessManagement]
    S --> D[(MySQL)]
    P --> D
    P --> V[PrivateVideoResponse]
    V --> F[File MP4 privat]
    V --> C
```

## Unggahan dan private storage

Controller video admin memvalidasi ekstensi, MIME type yang terdeteksi, dan ukuran MP4. Layanan penyimpanan kemudian menyimpan file dengan nama UUID yang dibuat aplikasi di `storage/app/private/videos`. Database menyimpan metadata dan path relatif privat. Data halaman yang dikirim ke browser tidak memuat path tersebut.

Saat file diganti, layanan menulis file baru, mengunci baris video, dan menyimpan metadata baru dalam transaksi. File lama dihapus setelah transaksi berhasil. Jika penyimpanan metadata gagal, layanan mencoba menghapus file baru. Saat video dihapus, layanan mengunci dan menghapus data video serta data akses yang terkait sebelum membersihkan file. Kegagalan pembersihan dicatat di log.

## Permintaan, persetujuan, dan masa berlaku

`AccessManagement` mengambil lock eksklusif pada baris pelanggan, lalu shared lock pada baris video. Saat admin meninjau permintaan, layanan juga mengunci baris permintaan. Urutan ini memastikan permintaan dan persetujuan untuk pelanggan yang sama diproses secara berurutan. Layanan memeriksa ulang permintaan yang menunggu persetujuan serta izin aktif atau terjadwal selama lock masih dipegang. Persetujuan memperbarui status dan data peninjau serta membuat izin dalam satu transaksi. Foreign key unik membatasi satu izin per permintaan.

Akses berdasarkan durasi dimulai saat admin menyetujui, dengan waktu server sebagai acuan. Rentang waktu dimasukkan dalam Asia/Jakarta (WIB) dan dikonversi ke UTC. Izin aktif jika `starts_at <= waktu server < expires_at`. Aplikasi menentukan kedaluwarsa saat membaca izin, sehingga persetujuan tetap tercatat dalam riwayat. Penolakan mencatat keputusan tanpa membuat izin. [Aturan bisnis](BUSINESS_RULES.md) · [ERD](DATABASE_SCHEMA.md)

## Pemutaran terlindungi

Stream pelanggan pada `GET /videos/{video}/stream` dan rute HEAD yang sama memerlukan peran pelanggan serta izin aktif untuk akun dan video yang diminta. Pratinjau admin memiliki pemeriksaan izin tersendiri. Keduanya menggunakan respons biner privat yang sama. Layanan hanya membuka path MP4 dengan UUID yang valid di dalam direktori privat. Respons mendukung pemutaran inline dan HTTP Range serta memakai cache `private, no-store`.

Pemutar React memakai timestamp server untuk menampilkan WIB dan menghitung sisa waktu. Pemutar melepas sumber video saat izin berakhir dan memperbarui status di batas jadwal, ketika tab dibuka kembali, atau saat terjadi kesalahan media. Browser dapat memperlambat timer di tab latar belakang. Data yang sudah diterima atau disimpan di buffer, beserta respons yang sedang dikirim, tidak dapat ditarik kembali.
