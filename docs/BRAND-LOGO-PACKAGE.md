<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/oia-lockup-horizontal-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/brand/oia-lockup-horizontal-light.svg" />
    <img src="assets/brand/oia-lockup-horizontal-dark.svg" alt="OIA Studio Redesigned Horizontal Logo" width="380" />
  </picture>
</p>

# OIA — Paket Redesign Logo & Identitas Brand Aplikasi

Paket redesign logo vektor murni (`SVG` *self-contained*, bebas *AI-slop*, optimal di ukuran `16px` hingga `1024px`) untuk **OIA – Overthinker Image AI**, mempertahankan palet **Overthinker Olive** (`#394F29`, `#A7D487`, `#10120F`, `#F4F7F1`). Seluruh logo lama telah diganti dan dihapus.

---

## 1. Tiga Konsep Desain

| Konsep | Nama | Metafora & Rasional Desain | Aset Ikon | Aset Horizontal |
| :---: | --- | --- | --- | --- |
| **1 (Aktif)** | **Ribbon Ligature `O(I.A)`** | Squircle presisi dengan cincin **O** (`r="154"`) dan ligatur pita kontinu **I·A** serta titik fokus `#A7D487` — merepresentasikan alur kreatif terintegrasi. | [oia-mark-dark.svg](assets/brand/oia-mark-dark.svg) | [oia-lockup-horizontal-dark.svg](assets/brand/oia-lockup-horizontal-dark.svg) |
| **2 (Alternatif)** | **Geometric Monogram O·I·A** | Monogram konstruktif yang menyatukan lingkaran (**O**), pilar vertikal (**I**), dan segitiga pena vektor (**A**) dalam satu siluet tegas. | [concept2-icon](assets/brand/concepts/oia-logo-concept2-icon.svg) | [concept2-horizontal](assets/brand/concepts/oia-logo-concept2-horizontal.svg) |
| **3 (Alternatif)** | **Editorial Grid & Prism** | Grid studio modular 2×2 dengan satu kuadran prismatik `#D9824B` — melambangkan komposisi tata letak, warna, dan transformasi gambar. | [concept3-icon](assets/brand/concepts/oia-logo-concept3-icon.svg) | [concept3-horizontal](assets/brand/concepts/oia-logo-concept3-horizontal.svg) |

---

## 2. Paket Lengkap Logo Aktif (`docs/assets/brand/`)

| Variasi | `viewBox` | Penggunaan | File |
| --- | :---: | --- | --- |
| **Main App Icon (512×512)** | `0 0 512 512` | Ikon aplikasi desktop Windows/macOS & PWA | `oia-logo-main.svg` |
| **Mark Dark** | `0 0 64 64` | Navbar & sidebar tema gelap (`apps/web/public/oia-logo-dark.svg`) | `oia-mark-dark.svg` |
| **Mark Light** | `0 0 64 64` | Navbar & permukaan terang (`apps/web/public/oia-logo-light.svg`) | `oia-mark-light.svg` |
| **Horizontal Dark** | `0 0 280 64` | Header README (Dark Mode), presentasi tema gelap | `oia-lockup-horizontal-dark.svg` |
| **Horizontal Light** | `0 0 280 64` | Header README (Light Mode), dokumen terang, materi cetak | `oia-lockup-horizontal-light.svg` |
| **Vertical Dark** | `0 0 160 156` | Splash screen, kartu profil tema gelap | `oia-lockup-vertical-dark.svg` |
| **Vertical Light** | `0 0 160 156` | Poster, splash screen tema terang | `oia-lockup-vertical-light.svg` |
| **Square Badge** | `0 0 120 120` | Avatar akun, kartu GitHub / media sosial | `oia-square-badge.svg` |
| **Wordmark Dark** | `0 0 220 56` | Header teks minimalis pada latar gelap | `oia-wordmark-dark.svg` |
| **Wordmark Light** | `0 0 220 56` | Header teks minimalis pada latar terang | `oia-wordmark-light.svg` |
| **Monochrome Dark** | `0 0 280 64` | Cetak 1 warna hitam/abu gelap (`#111827`) & GitHub Light | `oia-mono-dark.svg` |
| **Monochrome Light** | `0 0 280 64` | Watermark putih (`#FFFFFF`) & GitHub Dark | `oia-mono-light.svg` |
| **GitHub Social Preview** | `0 0 1280 640` | Banner Social Preview repositori GitHub | `oia-github-social-preview.svg` |
| **Favicon (32×32)** | `0 0 32 32` | Tab browser (`apps/web/src/app/icon.svg`) | `oia-favicon.svg` |

---

## 3. Spesifikasi Warna & Kontras

| Peran | Token | HEX | Rasio Kontras |
| --- | --- | --- | --- |
| **Primary Olive** | `--oia-primary` | `#394F29` | Dasar ikon & aksen utama (`> 7:1` dengan `#F4F7F1`) |
| **Highlight Lime** | `--oia-primary-light` | `#A7D487` | Titik fokus & cincin lensa (`> 8:1` pada `#10120F`) |
| **Canvas Dark** | `--oia-bg` | `#10120F` | Latar gelap utama |
| **Ivory Text** | `--oia-text` | `#F4F7F1` | Tipografi & garis rangka ikon |
| **Mono Dark** | `monochrome-dark` | `#111827` | Versi satu warna gelap di latar putih (`17.7:1`) |
| **Mono Light** | `monochrome-light` | `#FFFFFF` | Versi satu warna putih di latar gelap (`21:1`) |

---

## 4. Aturan Penggunaan & Ekspor PNG

- **Clear Space:** Sisakan ruang kosong minimal sebesar `1×` lebar bingkai ikon (`14px` pada skala `64×64`) di sekeliling logo.
- **Ukuran Minimum:** Minimal lebar `100px` untuk *combination mark* horizontal, `24px` untuk *icon-only*, dan `25mm` untuk media cetak.
- **Larangan:** Jangan meregangkan (*stretch*), memutar sudut logo, menambahkan *drop shadow* kabur, atau menempatkan varian gelap di atas latar gelap.

### Perintah Ekspor Cepat ke PNG

```bash
# Menggunakan Inkscape (direkomendasikan)
inkscape docs/assets/brand/oia-logo-main.svg --export-type=png --export-filename=oia-app-icon-1024.png -w 1024

# Menggunakan ImageMagick
magick -background none docs/assets/brand/oia-logo-main.svg -resize 1024x1024 oia-app-icon-1024.png
```
