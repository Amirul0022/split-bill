# Split Bill

Aplikasi web untuk membagi tagihan bersama.

## Fitur
- Tambah, lihat, ubah, dan hapus tagihan
- Unggah foto struk
- Ringkasan laporan dan ekspor CSV
- Halaman Dashboard, CSR, dan SSR
- Server WebSocket (pengguna online dan pesan langsung)

## Menjalankan di lokal
Backend:

    cd backend
    pip install -r requirements.txt
    uvicorn main:app --reload

Frontend:

    cd frontend
    npm ci
    npm run dev

WebSocket:

    cd websocket-server
    npm install
    node server.js

## Variabel environment
- DATABASE_URL: koneksi database (backend)
- FRONTEND_URL: alamat frontend yang diizinkan (backend)
- PORT: port server WebSocket
- TZ: zona waktu, contoh Asia/Makassar

## Pengujian

    cd backend
    pip install httpx
    python -m pytest -v

## Online
- Frontend: https://splitbill-kelompok5.up.railway.app
- WebSocket: https://hospitable-gratitude-production-41d9b4ce.up.railway.app

## ERD

```mermaid
erDiagram
    users ||--o{ bills : memiliki
    bills ||--o{ bill_members : punya
    bills ||--o{ items : berisi
    items ||--o{ item_assignments : dibagi
    bill_members ||--o{ item_assignments : menanggung
    bills ||--o| receipt_files : punya
    users {
        int id PK
        string username UK
        string password_hash
    }
    bills {
        int id PK
        int owner_id FK
        string title
        int tax
        int discount
        string receipt_image
        datetime created_at
    }
    bill_members {
        int id PK
        int bill_id FK
        string name
        boolean is_payer
        boolean is_paid
    }
    items {
        int id PK
        int bill_id FK
        string name
        int price
        int quantity
    }
    item_assignments {
        int item_id PK, FK
        int member_id PK, FK
    }
    receipt_files {
        int bill_id PK, FK
        string filename
        string mime_type
        int size
        blob content
        datetime uploaded_at
    }
    audit_logs {
        int id PK
        string ip_address
        string endpoint
        int status_code
        datetime created_at
    }
```

## Catatan
Data "Menunggu pembayaran anggota" masih simulasi.

## Fitur tambahan
- Evaluator total struk (simulasi) dengan retry dan fallback
- Audit log request

## Dokumen
- [Dokumentasi API](docs/API.md)
- [Class Diagram](docs/class-diagram.md)
- [Risiko Keamanan](docs/keamanan.md)
- [PRD](docs/PRD.md)
- [Use Case Diagram](docs/use-case.md)

## Backend online
- https://split-bill-production-addfb735.up.railway.app

## Tambahan
- Halaman Monitoring: /monitor (menampilkan server WebSocket)
- NEXT_PUBLIC_API_URL: alamat backend (frontend)

## Login

Isi `SECRET_TOKEN` (minimal 16 karakter, nilainya sama) di backend dan websocket-server. Buat akun di halaman `/login`.

## Alasan memilih MySQL
Data tagihan saling berelasi (tagihan, anggota, menu, pembagian) sehingga butuh foreign key dan transaksi. MySQL mendukung keduanya, mudah dijalankan lokal lewat Laragon, dan tersedia di Railway.
