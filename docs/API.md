# Dokumentasi API Split Bill

Dokumentasi interaktif tersedia di `/docs` pada alamat backend.

## Endpoint

| Method | Endpoint | Fungsi | Sukses |
|---|---|---|---|
| GET | `/health` | Cek server dan database | 200 |
| POST | `/api/bills` | Tambah tagihan | 201 |
| GET | `/api/bills` | Daftar tagihan (`id`, `title`) | 200 |
| GET | `/api/bills/{bill_id}?method=proportional` | Detail tagihan; `method`: `proportional`, `equal`, atau `highest` | 200 |
| PUT | `/api/bills/{bill_id}` | Ubah tagihan | 200 |
| DELETE | `/api/bills/{bill_id}` | Hapus tagihan | 204 |
| POST | `/api/bills/{bill_id}/receipt` | Unggah struk (form field `file`, JPG/PNG, maks 2 MB) | 200 |
| GET | `/api/bills/{bill_id}/receipt` | Ambil foto struk | 200 |
| POST | `/api/bills/{bill_id}/evaluate?receipt_total=19000` | Bandingkan total tagihan dengan total struk | 200 |
| GET | `/api/reports/summary` | Ringkasan untuk dashboard | 200 |
| GET | `/api/reports/csv` | Unduh laporan CSV | 200 |
| GET | `/api/audit` | Ringkasan dan 50 riwayat request terakhir (wajib header X-Audit-Key) | 200 |

## Isi request tambah/ubah tagihan

```json
{
  "title": "Kopi",
  "payer": "Ayu",
  "members": ["Ayu", "Resti"],
  "tax": 0,
  "discount": 0,
  "items": [
    {"name": "Latte", "price": 10000, "quantity": 1, "members": ["Ayu"]},
    {"name": "Roti", "price": 9000, "quantity": 1, "members": ["Resti"]}
  ]
}
```

Aturan: judul 3-100 karakter; anggota 2-30 dengan nama unik; pembayar harus anggota; menu 1-100; harga 1 sampai 10.000.000; jumlah 1-100; pemesan harus anggota.

## Response detail tagihan

`id`, `title`, `payer`, `tax`, `discount`, `items`, `totals` (bagian per anggota), `total`, `transfers` (`from`, `to`, `amount`).

## Evaluator

Parameter `simulate_failures` (0-10) meniru gangguan layanan AI. Ada 1 percobaan awal dan 3 percobaan ulang (jeda 1, 2, 4 detik). Nilai 4 atau lebih membuat fallback aktif.

Response: `grade` (A-D), `similarity_score` (0-1), `notes`, `source` (`primary` atau `fallback`). Evaluator ini simulasi berbasis selisih angka, bukan model AI sungguhan.

## Kode error

| Status | Arti | Bentuk |
|---|---|---|
| 400 | Aturan bisnis atau file tidak valid | `error` (aturan bisnis), `detail` (file) |
| 404 | Data tidak ditemukan | `error` atau `detail` (struk) |
| 422 | Format input tidak valid | `detail` |
| 500 | Kesalahan sistem | `error` |

## Autentikasi

- `POST /api/auth/register` dan `POST /api/auth/login`, isi `{"username", "password"}`, hasil `{"token", "username"}`.
- Semua `/api/bills` dan `/api/reports` wajib header `Authorization: Bearer <token>`. Tanpa token: 401.
- Pengguna hanya bisa mengakses tagihan miliknya (milik orang lain: 404).
