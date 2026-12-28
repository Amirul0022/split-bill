# PRD Split Bill

## Nama aplikasi
Split Bill

## Latar belakang
Mahasiswa sering makan bersama dan satu orang membayar lebih dulu.

## Permasalahan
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
| F2 | Hitung bagian per anggota; pajak dan diskon dibagi proporsional atau rata (rata atau ditanggung pemesan terbesar lewat API) |
| F3 | Tampilkan daftar transfer ke pembayar |
| F4 | Unggah dan lihat foto struk (JPG/PNG, maks 2 MB) |
| F5 | Ringkasan dashboard dan ekspor CSV |
| F6 | Bandingkan total tagihan dengan total struk (simulasi) |
| F7 | Pengguna online dan pesan langsung lewat WebSocket |
| F8 | Audit log request, khusus admin |
| F9 | Daftar akun dan masuk; pengguna hanya melihat tagihannya sendiri |

## Kebutuhan non-fungsional
- Input divalidasi di backend.
- Evaluator memakai retry dan fallback saat layanan gagal.
- Diuji otomatis lewat GitHub Actions.
- Dapat diakses online (Railway).

## Ruang lingkup
Pencatatan tagihan, pembagian, struk, laporan, monitoring, dan audit log.

## Batasan sistem
Tidak ada pembayaran sungguhan, pelacakan status lunas, atau pembacaan struk otomatis. Evaluator adalah simulasi.

## Kriteria berhasil
Jumlah bagian semua anggota sama dengan total tagihan, data tetap tersimpan setelah deploy ulang, dan seluruh tes lolos.
