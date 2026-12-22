# PRD Split Bill

## Latar belakang
Menghitung bagian tiap orang secara manual merepotkan dan rawan salah, apalagi jika ada pajak dan diskon.

## Tujuan
Menghitung bagian tiap anggota secara otomatis dan menunjukkan siapa membayar kepada siapa.

## Pengguna
- Pengguna: orang yang patungan, misalnya mahasiswa atau kelompok teman.
- Admin: memantau request lewat audit log.

## Kebutuhan fungsional
| Kode | Kebutuhan |
|---|---|
| F1 | Tambah, lihat, ubah, dan hapus tagihan |
| F2 | Hitung bagian per anggota; pajak dan diskon dibagi proporsional atau rata (rata lewat API) |
| F3 | Tampilkan daftar transfer ke pembayar |
| F4 | Unggah dan lihat foto struk (JPG/PNG, maks 2 MB) |
| F5 | Ringkasan dashboard dan ekspor CSV |
| F6 | Bandingkan total tagihan dengan total struk (simulasi, lewat API) |
| F7 | Pengguna online dan pesan langsung lewat WebSocket |
| F8 | Audit log request, khusus admin |

## Kebutuhan non-fungsional
- Input divalidasi di backend.
- Evaluator memakai retry dan fallback saat layanan gagal.
- Diuji otomatis lewat GitHub Actions.
- Dapat diakses online (Railway).

## Di luar lingkup
Login pengguna, pembayaran sungguhan, pelacakan status lunas, dan pembacaan struk otomatis.

## Kriteria berhasil
Jumlah bagian semua anggota sama dengan total tagihan, data tetap tersimpan setelah deploy ulang, dan seluruh tes lolos.
