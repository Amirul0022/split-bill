# Risiko Keamanan

## Tiga risiko utama dan mitigasinya
| Risiko | Mitigasi yang sudah diterapkan | Sisa risiko |
|---|---|---|
| Akses data orang lain | Login dengan token bertanda tangan HMAC (berlaku 7 hari); setiap tagihan dicek pemiliknya | Token disimpan di cookie yang dapat dibaca JavaScript |
| Pencurian password | Password disimpan sebagai hash scrypt | Belum ada pembatasan percobaan login |
| SQL injection dan file berbahaya | Query lewat SQLAlchemy ORM; unggahan maks 2 MB, dicek byte awalnya, nama acak | Belum ada pemindaian isi file |

## Perlindungan lain
- Audit log hanya bisa dibaca dengan kunci admin.
- Konfigurasi rahasia lewat environment variable.
- Ekspor CSV mencegah formula injection.
- Error sistem tidak menampilkan detail internal.
