// Boost X 20261230 — program kecil buat entry bounty make.fun.
// Tugasnya sederhana: baca daftar tautan post X dari file POSTS.json,
// cek isinya bener, lalu salin file itu ke folder output punya juri.
// Program ini cuma pakai bawaan Node 22 saja, tidak ada library luar,
// dan tidak nyentuh jaringan sama sekali. Jadi aman dan cepat.
//
// Cara mikirnya gampang, kayak petugas loket:
//   1. Ambil berkas POSTS.json dari folder yang ditunjuk.
//   2. Periksa isinya satu-satu, jangan sampai ada yang salah format.
//   3. Kalau semua beres, salin berkasnya ke folder output.
//   4. Cetak ringkasan biar yang baca log tahu apa yang terjadi.
// Kalau ada yang salah di tengah jalan, program berhenti dengan pesan
// error yang jelas dan kode keluar 1, biar kegagalannya tidak diam-diam.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Folder tempat file program ini berada. Ini dipakai sebagai cadangan
// kalau MAKEFUN_BOT_DIR tidak diset, misalnya pas dites lokal di laptop.
const folderProgram = dirname(fileURLToPath(import.meta.url));

// Fungsi bantu buat berhenti dengan pesan error yang enak dibaca.
// Semua kegagalan lewat sini supaya format pesannya konsisten.
function gagal(pesan: string): never {
  console.error(`[boost-x] GAGAL: ${pesan}`);
  process.exit(1);
}

// Langkah 1: tentukan folder asal POSTS.json.
// Juri make.fun menyetel MAKEFUN_BOT_DIR ke folder repo entry ini.
// Kalau variabel itu kosong, pakai folder program sendiri saja.
const folderBot = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : folderProgram;
const jalurPosts = join(folderBot, "POSTS.json");

if (!existsSync(jalurPosts)) {
  gagal(`file POSTS.json tidak ketemu di ${jalurPosts}`);
}

// Langkah 2: baca file dan ubah jadi objek JSON.
// Kalau isinya bukan JSON yang sah, berhenti di sini dengan pesan jelas,
// jangan diteruskan ke pemeriksaan berikutnya.
let dataMentah: unknown;
try {
  const isiFile = readFileSync(jalurPosts, "utf8");
  dataMentah = JSON.parse(isiFile);
} catch (err) {
  const sebab = err instanceof Error ? err.message : String(err);
  gagal(`POSTS.json tidak bisa dibaca sebagai JSON: ${sebab}`);
}

// Langkah 3: pastikan bentuk datanya sesuai aturan bounty.
// Bentuk yang benar: satu objek dengan kunci "posts" berisi array tautan.
// Jumlah tautan boleh 1 sampai 4, tidak boleh kosong, tidak boleh lebih.
if (typeof dataMentah !== "object" || dataMentah === null || Array.isArray(dataMentah)) {
  gagal('isi POSTS.json harus berupa objek, contoh: {"posts":[...]}');
}

const daftarPosts = (dataMentah as { posts?: unknown }).posts;
if (!Array.isArray(daftarPosts)) {
  gagal('kunci "posts" harus berisi array tautan post X');
}
if (daftarPosts.length < 1 || daftarPosts.length > 4) {
  gagal(`jumlah post harus 1 sampai 4, sekarang ada ${daftarPosts.length}`);
}

// Langkah 4: periksa tiap tautan satu-satu.
// Pola yang diterima persis: https://x.com/<handle>/status/<angka>
// Handle boleh huruf, angka, dan garis bawah, seperti aturan username X.
// Bagian status wajib angka semua, itu nomor ID post-nya.
const polaTautan = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

const tautanBersih: string[] = [];
const handleTerlihat = new Set<string>();

for (let i = 0; i < daftarPosts.length; i++) {
  const isi = daftarPosts[i];
  if (typeof isi !== "string") {
    gagal(`posts[${i}] harus berupa teks tautan, bukan ${typeof isi}`);
  }
  const cocok = polaTautan.exec(isi);
  if (!cocok) {
    gagal(
      `posts[${i}] formatnya salah: ${isi} ` +
        `(harus https://x.com/<handle>/status/<angka>)`,
    );
  }
  // Tautan dobel tidak boleh, karena satu post yang sama dihitung dua
  // kali itu tidak adil dan memang dilarang aturan entry.
  if (tautanBersih.includes(isi)) {
    gagal(`posts[${i}] dobel dengan tautan sebelumnya: ${isi}`);
  }
  tautanBersih.push(isi);
  handleTerlihat.add(cocok[1].toLowerCase());
}

// Langkah 5: semua tautan wajib dari akun yang sama.
// Entry ini milik satu akun X, jadi handle-nya tidak boleh campur-campur.
if (handleTerlihat.size !== 1) {
  gagal(
    `semua post harus dari satu akun yang sama, ` +
      `sekarang ketemu: ${[...handleTerlihat].join(", ")}`,
  );
}
const handleAkun = [...handleTerlihat][0];

// Langkah 6: salin POSTS.json ke folder output kalau juri menyediakannya.
// Folder output dibuat kalau belum ada. Folder itu sendiri tidak pernah
// diutak-atik izinnya dan tidak pernah dihapus, cukup isinya yang ditulis,
// karena folder tersebut milik sistem penilaian make.fun.
const folderOutput = process.env.MAKEFUN_OUTPUT_DIR;
let jalurSalinan = "";
if (folderOutput) {
  const tujuan = resolve(folderOutput);
  mkdirSync(tujuan, { recursive: true });
  jalurSalinan = join(tujuan, "POSTS.json");
  copyFileSync(jalurPosts, jalurSalinan);
}

// Langkah 7: cetak ringkasan akhir.
// Ringkasan ini yang dibaca di log, jadi dibuat singkat tapi lengkap:
// akun siapa, berapa post, tautannya apa saja, dan disalin ke mana.
console.log("[boost-x] POSTS.json sah, semua pemeriksaan lolos.");
console.log(`[boost-x] Akun X        : @${handleAkun}`);
console.log(`[boost-x] Jumlah post   : ${tautanBersih.length}`);
tautanBersih.forEach((tautan, nomor) => {
  console.log(`[boost-x]   ${nomor + 1}. ${tautan}`);
});
if (jalurSalinan) {
  console.log(`[boost-x] Disalin ke    : ${jalurSalinan}`);
} else {
  console.log("[boost-x] MAKEFUN_OUTPUT_DIR kosong, tidak ada salinan dibuat.");
}
console.log("[boost-x] Selesai.");
