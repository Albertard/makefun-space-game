# Senja Antariksa — game eksplorasi luar angkasa

[![competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Albertard/makefun-space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Albertard/makefun-space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Entry untuk bounty [make.fun — Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

## Premis

Pilot kapal survei **Kala Senja** memetakan gugus bintang tak dikenal. Kunjungi delapan
planet, pindai, kumpulkan mineral dan artefak, kelola bahan bakar dan waktu misi —
lalu capai Suar Terjauh di ujung peta.

## Cara main

- **WASD / panah** — dorong kapal (fisika Newton: ada drift dan inersia).
- **E** — pindai planet terdekat dalam jangkauan; pindaian mengungkap resource dan
  menulis penemuan ke log.
- **F** — panen resource di dekat planet yang sudah dipindai, atau isi penuh bahan
  bakar di Stasiun Senja.
- **P** — jeda, **M** — suara hidup/mati, **Spasi / klik** — mulai / main lagi.

Misi selesai bila kedelapan planet terpetakan **dan** Suar Terjauh tercapai. Bahan
bakar habis atau lambung hancur (tabrakan asteroid) berarti misi gagal. Peta dibuat
prosedural dari seed — `?seed=N` memakai sistem bintang yang sama setiap kali.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Game berupa file statis di `game/` (Canvas 2D, tanpa library, tanpa network).
Screenshot deterministik: `?shot=start|play|end|map&seed=1`.

## Struktur

- `game/src/config.js` — angka tuning dan katalog delapan planet
- `game/src/world.js` — peta prosedural (seeded RNG) + state misi
- `game/src/ship.js` — fisika thrust Newton, drift, tabrakan asteroid
- `game/src/scan.js` — pindai + panen + log penemuan
- `game/src/render.js` — semua gambar di canvas (HUD, log, minimap, layar)
- `game/src/input.js` — keyboard dan mouse
- `game/src/audio.js` — bunyi sintetis WebAudio
- `game/src/shots.js` — state deterministik untuk screenshot
- `main.ts` — menyerahkan game + screenshot + `dossier.json` (via `vendor/makefun-game.ts`)

Lisensi: MIT.
