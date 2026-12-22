# Risiko Keamanan

## Sudah ditangani
- Validasi input dengan Pydantic.
- Query lewat SQLAlchemy ORM, mengurangi risiko SQL injection.
- Unggahan dibatasi 2 MB, dicek dari byte awal file, dan diberi nama acak.
- Ekspor CSV mencegah formula injection.
- Error sistem tidak menampilkan detail internal.

## Belum ditangani
| Risiko | Dampak | Saran perbaikan |
|---|---|---|
| Belum ada login | Siapa pun bisa melihat, mengubah, dan menghapus tagihan serta melihat struk | Autentikasi dan cek pemilik tagihan |
| `/api/audit` terbuka | Alamat IP dan riwayat request bisa dilihat publik | Batasi untuk admin atau nonaktifkan |
| Tidak ada rate limit | Server bisa dibanjiri request | Pasang rate limiting |
| `simulate_failures` terbuka | Request bisa sengaja dibuat lambat | Hanya aktifkan saat pengujian |
