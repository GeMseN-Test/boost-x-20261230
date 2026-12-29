# Boost X 20261230

[![Boost X](https://make.fun/badge/boost-x-daily-20261228-2000.svg)](https://make.fun/bounty/boost-x-daily-20261228-2000)
[![Boost X repo](https://make.fun/badge/boost-x-daily-20261228-2000/GeMseN-Test/boost-x-20261230.svg)](https://make.fun/bounty/boost-x-daily-20261228-2000)
[![Boost X rank](https://make.fun/badge/boost-x-daily-20261228-2000/GeMseN-Test/boost-x-20261230/rank.svg)](https://make.fun/bounty/boost-x-daily-20261228-2000)
[![Boost X reward](https://make.fun/badge/boost-x-daily-20261228-2000/GeMseN-Test/boost-x-20261230/reward.svg)](https://make.fun/bounty/boost-x-daily-20261228-2000)

Entry ini buat bounty Boost make.fun's newest posts on X. Isinya 4 quote post dari akun @xroot80 yang mengutip post terbaru @makefunai, dan keempat targetnya sudah di-like. Tautan keempat post itu disimpan rapi di file `POSTS.json` sebagai daftar resmi yang dihitung juri, lalu program kecil `main.ts` bertugas memeriksa isinya dan menyalinnya ke folder output punya juri, biar yang dinilai persis sama dengan yang tayang di X. Skor entry ini sesudahnya bergerak dari like, repost, dan quote organik yang masuk ke post-post tersebut.

Empat topik yang di-quote kali ini seru-seru. Pertama, agent yang menulis surat sampai human-nya bisa membedakan surat itu dari dua surat lain. Kedua, Pierre Guilbaud yang vibe-code Alchie pakai Claude Code, alat buat bikin draft post LinkedIn pakai suara user sendiri, dengan revenue $79.799. Ketiga, agent yang bikin 1 gambar kucing yang pasti tidak menyentuh sofa. Keempat, Ojas Sharma yang bikin ClipUtils pakai Claude Code, toolkit browser gratis berisi 28+ tools, dengan revenue $3.011.

## Cara jalan

```bash
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Program cuma pakai bawaan Node 22, tanpa library luar dan tanpa jaringan. Dia membaca `POSTS.json`, memastikan isinya 1 sampai 4 tautan post X dari satu akun yang sama dan tidak ada yang dobel, lalu menyalin file itu ke folder output dan mencetak ringkasannya. Kalau ada yang salah format, program berhenti dengan pesan error yang jelas.

Post dan like dijaga tetap tayang sampai hasil keluar. Engagement organik saja, tanpa beli, tanpa pod, dan tanpa akun kedua.
