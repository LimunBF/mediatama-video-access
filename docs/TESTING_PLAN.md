# Rencana pengujian

Feature test Pest berjalan pada skema MySQL testing yang terisolasi. Bootstrap memeriksa target dan akun MySQL sebelum `RefreshDatabase`. Pengujian unggahan memakai `Storage::fake`, sedangkan pengujian browser memakai MP4 sintetis. Waktu server dikendalikan saat menguji batas kedaluwarsa. Gunakan data sintetis.

| ID  | Skenario                                                                  | Hasil yang diharapkan                                                                                 |
| --- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| T01 | Login admin dan pelanggan serta rute tamu                                 | Pengalihan sesuai peran dan akses tamu ditolak                                                        |
| T02 | Endpoint pendaftaran publik                                               | Dinonaktifkan                                                                                         |
| T03 | Pelanggan membuka URL CRUD atau persetujuan admin                         | Akses ditolak dan data tetap sama                                                                     |
| T04 | Admin membuat, mengubah, dan menghapus pelanggan                          | Data divalidasi, kata sandi di-hash, dan peran ditetapkan ke pelanggan                                |
| T05 | Email duplikat atau kata sandi tidak valid                                | Kesalahan validasi                                                                                    |
| T06 | Unggah MP4 valid dan ubah metadata                                        | File privat dan baris database tersedia                                                               |
| T07 | Tipe salah, file terlalu besar, atau hanya URL                            | Ditolak                                                                                               |
| T08 | Ganti dan hapus video                                                     | Metadata konsisten, file lama dibersihkan, dan izin terkait tidak dapat digunakan setelah penghapusan |
| T09 | Pelanggan mengajukan akses                                                | Permintaan milik pelanggan menunggu persetujuan                                                       |
| T10 | Permintaan ganda saat ada permintaan tertunda atau izin terjadwal/aktif   | Ditolak tanpa baris duplikat                                                                          |
| T11 | Persetujuan berdasarkan durasi atau rentang waktu WIB yang valid          | Tepat satu izin dibuat dengan waktu yang benar                                                        |
| T12 | Durasi tidak valid, rentang berlalu atau tidak valid, atau tinjauan ulang | Ditolak tanpa izin baru                                                                               |
| T13 | Permintaan media tanpa izin atau dari akun/video yang berbeda             | 403                                                                                                   |
| T14 | Izin aktif sebelum kedaluwarsa                                            | 200 atau 206 dengan cache `private, no-store`                                                         |
| T15 | Tepat saat kedaluwarsa dan setelahnya                                     | 403 dan pelanggan dapat mengajukan ulang                                                              |
| T16 | Tamu membuka URL media                                                    | Ditolak tanpa mengirim data video                                                                     |
| T17 | File privat hilang                                                        | 404 tanpa membocorkan path                                                                            |
| T18 | HTTP Range `bytes=0-99` dengan izin aktif                                 | 206, `Content-Range` dan byte yang benar. Rentang yang tidak dapat dipenuhi mendapat 416.             |
| T19 | HTTP Range dengan izin kedaluwarsa                                        | Ditolak sebelum pengiriman data video                                                                 |
| T20 | Permintaan ditolak atau izin dicabut                                      | Video tidak dapat diputar dan akses dapat diajukan ulang. Kontrol pencabutan bersifat opsional.       |
| T21 | Pengajuan dan persetujuan bersamaan                                       | Satu permintaan atau izin dibuat. Dua koneksi MySQL memperebutkan lock pelanggan.                     |
| T22 | Penghapusan pelanggan                                                     | Izin terkait terhapus dan akun tidak dapat masuk atau memutar video                                   |

Dalam pengujian browser, buat pelanggan dan unggah MP4 yang dapat diputar. Ajukan akses, setujui selama satu menit, putar video, dan geser posisi putar. Saat izin berakhir, pastikan pemutar melepas sumber video, permintaan media baru ditolak, dan pelanggan bisa mengajukan ulang. Uji URL langsung di jendela privat dan dengan pelanggan kedua. Periksa tampilan responsif, navigasi keyboard, kesalahan unggahan, dan indikator progres. Buffer browser dapat menyimpan data yang sudah diterima.

Sebelum pengiriman, periksa batas unggahan PHP, kedua jalur pemasangan pada skema terpisah, build, TypeScript, lint, dan feature test. Simpan kredensial, unggahan privat, log, dan dependensi lokal di luar Git. Pastikan tautan repositori dapat diakses sebelum dikirim secara manual.

## Verifikasi Fase 7.3

| Cakupan                                 | Bukti                                                                                                                                                                                                                                                                            |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR01–FR03 Autentikasi, peran, dan CRUD  | Feature test Authentication, Foundation, AdminCustomer, dan AdminVideo. Chromium memeriksa login kedua peran, CRUD pelanggan, unggahan MP4, pratinjau admin, perubahan metadata, dan penghapusan video.                                                                          |
| FR04–FR05 Permintaan dan tinjauan       | AccessWorkflow menguji kepemilikan, input tidak valid, duplikasi, rollback, dan lock MySQL. Chromium memeriksa pengajuan, penolakan, pengajuan ulang, persetujuan langsung, rentang waktu WIB, dan penolakan permintaan ganda.                                                   |
| FR06–FR07 Pemutaran dan pengajuan ulang | ProtectedPlayback menguji GET, HEAD, HTTP Range, batas waktu, serta penolakan untuk video, peran, atau pelanggan yang berbeda. Chromium memutar MP4 H.264, menggeser ke detik ke-55, melepas sumber saat kedaluwarsa, menolak Range dan HEAD baru, dan menerima pengajuan ulang. |
| FR08 Database                           | Lima tabel bisnis dan foreign key diverifikasi di database pengembangan khusus. Foundation menguji constraint, cascade, dan seeder sintetis. Ekspor SQL disiapkan pada Fase 8.                                                                                                   |
| FR09 Pengiriman                         | Pengemasan dan instalasi bersih dilakukan pada Fase 8. Pengiriman tetap merupakan langkah manual.                                                                                                                                                                                |

Pada Fase 7.3, 88 tes Pest MySQL lulus dengan 660 assertion dan tiga skip untuk autentikasi dua faktor. Build, TypeScript, lint dan format frontend, Pint, PHPStan, dan pemeriksaan Git lulus. Audit Composer dan npm melaporkan nol advisory. Chromium memeriksa Escape dan pengembalian fokus pada dialog persetujuan seluler. Pelanggan dan video sintetis dihapus, lalu direktori video privat diverifikasi kosong.

## Cakupan pengiriman Fase 8

| Persyaratan                                                       | Bukti akhir                                                                                                                                                                                                   |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR01–FR03 Autentikasi, peran, dan CRUD                            | Bukti Fase 7.3 berlaku. Kedua akun sintetis berhasil masuk pada kedua jalur instalasi Fase 8.                                                                                                                 |
| FR04–FR07 Permintaan, persetujuan, pemutaran, dan pengajuan ulang | Fase 7.3 memeriksa kedua metode persetujuan, batas waktu akses, dan pengajuan ulang. Fase 8 memeriksa pengajuan baru, persetujuan, dan pemutaran MP4 pada instalasi melalui impor SQL.                        |
| FR08 Database                                                     | Lima tabel bisnis memiliki foreign key. Kedua jalur instalasi diverifikasi pada skema MySQL kosong yang terisolasi. Ekspor berisi skema, riwayat migration, dan peran. Seeder membuat akun demo secara lokal. |
| FR09 Pengiriman                                                   | README, ekspor SQL, arsitektur, dan tangkapan layar siap secara lokal. Publikasi GitHub, verifikasi CI di GitHub, dan pengiriman tes teknis masih menunggu persetujuan.                                       |

Aplikasi mencakup persetujuan terjadwal, dashboard, pencarian dan filter, hitung mundur pemutaran, progres unggahan, dan tampilan gelap. Kontrol pencabutan izin serta grafik bersifat opsional. Antarmuka menggunakan Bahasa Indonesia sejak Fase 8.1.
