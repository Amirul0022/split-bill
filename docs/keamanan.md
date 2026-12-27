# Risiko Keamanan

## Sudah ditangani
- Endpoint /api/audit hanya bisa diakses dengan kunci admin.
- Validasi input dengan Pydantic.
- Query lewat SQLAlchemy ORM, mengurangi risiko SQL injection.
- Unggahan dibatasi 2 MB, dicek dari byte awal file, dan diberi nama acak.
- Ekspor CSV mencegah formula injection.
- Error sistem tidak menampilkan detail internal.

## Belum ditangani
| Risiko | Dampak | Saran perbaikan |
|---|---|---|
| Belum ada login | Siapa pun bisa melihat, mengubah, dan menghapus tagihan serta melihat struk | Autentikasi dan cek pemilik tagihan |
| Tidak ada rate limit | Server bisa dibanjiri request | Pasang rate limiting |
| `simulate_failures` terbuka | Request bisa sengaja dibuat lambat | Hanya aktifkan saat pengujian |

## Login (pembaruan)

- Risiko akses tanpa akun ditangani: password di-hash dengan scrypt, token ditandatangani HMAC (SECRET_TOKEN) dan berlaku 7 hari.
- Risiko tersisa: belum ada pembatasan percobaan login, dan token disimpan di cookie yang dapat dibaca JavaScript.
