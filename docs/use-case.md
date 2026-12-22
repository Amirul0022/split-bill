# Use Case Diagram Split Bill

Mermaid tidak punya tipe use case, jadi digambar dengan flowchart.

```mermaid
flowchart LR
    U(["Aktor: Pengguna"])
    A(["Aktor: Admin"])
    subgraph SB["Sistem Split Bill"]
        UC1([Kelola tagihan])
        UC2([Hitung pembagian dan transfer])
        UC3([Unggah dan lihat struk])
        UC4([Lihat dashboard])
        UC5([Ekspor CSV])
        UC6([Evaluasi total struk])
        UC7([Kirim pesan langsung])
        UC8([Lihat audit log])
    end
    U --- UC1
    U --- UC3
    U --- UC4
    U --- UC5
    U --- UC6
    U --- UC7
    A --- UC8
    UC1 -. include .-> UC2
```
