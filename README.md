# Kebun Lestari — Gardening Game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/goperek48/gardening-game-entry2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/goperek48/gardening-game-entry2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Kebun Lestari** — kebun kecil di lereng bukit. Tanam 11 jenis tanaman, siram
tiap hari, lawan kutu, keong, dan burung, jual panen di pasar yang harganya
berubah tiap hari, penuhi pesanan warga, dan hias kebunmu sampai cantik.

## Cara main

- **1–8** ganti alat (Tanam, Siram, Pupuk, Semprot, Panen, Cangkul, Dekor, Periksa)
- Klik bedeng untuk memakai alat • **Space** akhiri hari • **M** suara • **H** bantuan
- Target: kumpulkan **1000 koin dalam 28 hari** (4 musim × 7 hari)

## Sistem yang saling terkait

- **11 tanaman** dengan musim favorit, kebutuhan air, dan harga berbeda; Marigold
  mengusir kutu di bedeng tetangga.
- **Cuaca**: hujan menyiram gratis, badai merusak tanpa pagar kayu, berawan
  memperlambat tanah kering.
- **Hama**: kutu daun, keong, burung — masing-masing punya penangkal (semprot,
  marigold, orang-orangan).
- **Pasar**: harga naik-turun tiap hari; keindahan kebun menaikkan harga jual
  sampai +20%.
- **Pesanan warga**: antar panen, dapat bonus koin + XP.
- **Dekorasi**: sarang lebah mempercepat tumbuh, kolam dan lampion menaikkan
  keindahan, pagar menahan badai.
- **Progresi**: XP dan level membuka tanaman dan hadiah; kompos dari tanaman
  layu diolah jadi pupuk.

## Teknologi

- Canvas 2D murni, tanpa library, tanpa aset eksternal — semua gambar digambar
  vektor, semua suara disintesis WebAudio.
- Deterministik: RNG seeded (`?seed=N`), replay yang sama selalu menghasilkan
  kebun yang sama.
- Screenshot staged deterministik: `?shot=garden|planting|harvest|market&seed=7`.

## Jalankan

```sh
node serve.ts
# buka http://localhost:8080
```

## Lisensi

MIT — lihat `LICENSE`.
