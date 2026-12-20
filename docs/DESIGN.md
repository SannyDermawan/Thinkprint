# DESIGN.md — Thinkprint

Arah visual sudah di-ACC pemilik (20 Des 2026): `referensi/palet-preview.html`. Dokumen ini merekam nilai yang dipakai di kode.

Referensi yang direkam di `docs/design-ref/`:
- `palet-preview-hero.jpg`, `palet-preview-status.jpg`: arah yang disetujui.
- `ruangguru-2026-12-20.jpg`: tangkapan halaman Ruangguru 20 Des 2026 (modal pilihan jenjang dengan chip pil).

## 1. Yang diambil dari tiap sumber

| Sumber | Diambil | Tidak diambil |
|---|---|---|
| palet-preview.html | Hero gradasi mesh biru, judul putih 52 px/800, label mono "01 / DIAGNOSE", 2 tombol pil, 2 kartu kaca, kartu aplikasi putih di kanan dengan 3 baris chip | – |
| socialcrab (screenshot pemilik) | Gradasi tosca → royal → indigo, kartu kaca, kartu produk putih radius ~24 px dengan tab bergaris bawah | Konten socialcrab |
| Ruangguru | Chip pil lebar penuh (2 kolom) di modal, chip terpilih dengan garis biru, kartu putih radius ~20 px, judul tebal, banyak ruang putih | Banner promo, flash sale, form nomor HP, foto stok, tombol oranye, chip terpilih biru muda (kita pakai **solid**) |
| Roboguru | Kotak soal besar di tengah, maskot sederhana | Latar ungu |

**Catatan jujur:** browser yang tersedia di sesi ini tidak memberi akses DevTools/CSS terhitung, dan host ruangguru.com diblokir untuk unduhan langsung. Jadi angka durasi dan easing di bawah **tidak diukur dari situs Ruangguru**, melainkan dari PRD 8.6 dan pengamatan visual. Nilai ini yang dipakai di kode.

## 2. Token warna

```css
--hero-mesh:
  radial-gradient(60% 80% at 0% 0%, #0375A1 0%, transparent 60%),
  radial-gradient(50% 70% at 100% 100%, #0766B5 0%, transparent 65%),
  radial-gradient(60% 70% at 0% 100%, #0E2282 0%, transparent 70%),
  linear-gradient(135deg, #0F47AF 0%, #123EB2 100%);
--btn-primary: linear-gradient(135deg, #0375A1, #123EB2);  /* teks putih */
--btn-on-hero: #FFFFFF;                                     /* teks #0F47AF */
--chip-on: linear-gradient(135deg, #1F7BEA, #123EB2);       /* teks putih, border #123EB2 */
--chip-border: #D6E0F2;  --chip-text: #23324F;
--glass-bg: rgba(255,255,255,.08); --glass-line: rgba(255,255,255,.22);
--ink: #0B1B3F;  --muted: #5B6B8C;  --line: #E6ECF7;  --page: #FFFFFF;
--accent: #1570D1;  --eyebrow-on-hero: #7DD3FC;  --sub-on-hero: #DCE8FF;
--ok:      linear-gradient(135deg, #10B981, #047857);  /* Understands, teks putih */
--fragile: linear-gradient(135deg, #FDE047, #CA8A04);  /* Fragile, teks #2B1D00 */
--miscon:  linear-gradient(135deg, #F43F5E, #BE123C);  /* Misconception, teks putih */
--unknown: linear-gradient(135deg, #3B82F6, #1D4ED8);  /* Not yet known, teks putih */
--shadow-card: 0 30px 60px -20px rgba(8,24,90,.55);    /* kartu di hero */
--shadow-soft: 0 12px 32px -12px rgba(15,71,175,.22);  /* kartu konten */
```

Larangan pemilik: tanpa pastel/soft (latar hijau/kuning/pink pucat), tanpa cream/beige, tanpa oranye, tanpa warna kusam. Status, chip terpilih, tombol utama selalu solid.

## 3. Tipografi

- Plus Jakarta Sans (OFL): judul 800, isi 500–600. Hero 52–64 px desktop, 36 px ponsel, letter-spacing -0.02em, line-height 1.05.
- JetBrains Mono (OFL) 500, 12–13 px, kapital, letter-spacing .14em untuk label ("01 / DIAGNOSE").
- Label kecil di kartu ("YOUR ANSWER"): 12 px/700, letter-spacing .04em, warna `--muted`.

## 4. Bentuk

- Pil: radius 999 px. Tombol 14×24 px padding, 15 px/700. Chip 9×16 px padding, 14 px/600, border 1.5 px.
- Kartu konten: radius 20 px, border `--line`, bayangan `--shadow-soft`. Kartu aplikasi di hero: radius 24 px.
- Kartu kaca: radius 20 px, padding 20 px.
- Target sentuh ponsel ≥ 44 px tinggi.

## 5. Gerak

| Interaksi | Nilai |
|---|---|
| Hover chip/kartu | naik 2 px, 150 ms, `cubic-bezier(.2,.8,.2,1)`; bayangan sedikit menebal |
| Chip dipilih | pop: scale 1 → 1.06 → 1, 150 ms |
| Ganti soal | slide horizontal 24 px + fade, 250 ms, easeOut; progress bar atas 300 ms |
| Muat halaman (hero) | judul dan kartu fade-up 16 px, 500 ms, stagger 80 ms |
| Scroll reveal section | fade-up 24 px, 450 ms, sekali saat 20% terlihat |
| Hasil | angka "Real understanding" menghitung naik 900 ms; kartu peta celah stagger 60 ms |
| Simulasi | requestAnimationFrame, target 60 fps; tombol "Run 1,000 flips" dan "Reset" |
| `prefers-reduced-motion` | semua durasi → 0, tanpa transform; angka langsung tampil |

## 6. Label status (UI berbahasa Inggris)

| PRD | UI | Warna |
|---|---|---|
| Paham | Understands | `--ok` |
| Rapuh | Fragile | `--fragile` |
| Miskonsepsi | Misconception | `--miscon` |
| Belum tahu | Not yet known | `--unknown` |
| Benar tapi alasannya salah | Right answer, shaky reason | `--miscon` + ikon sorot |
