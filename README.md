# Cloudflare AI Worker: API Generasi Teks

Proyek ini menyediakan implementasi **API Generasi Teks** sederhana menggunakan **Cloudflare Workers AI** dan **Wrangler**. Worker ini dirancang untuk:
1.  Menyediakan endpoint API yang menerima `prompt` dan mengembalikan respons dari model AI.
2.  Mengatasi masalah **CORS (Cross-Origin Resource Sharing)** untuk memungkinkan akses dari domain lain.
3.  Menggunakan binding **Cloudflare AI** untuk kinerja yang optimal.

## Struktur Proyek

```
cloudflare-ai-worker/
├── worker.js             # Logika utama Worker (API AI dan penanganan CORS)
├── wrangler.jsonc        # File konfigurasi Wrangler (termasuk binding AI)
├── package.json          # Metadata proyek
├── package-lock.json
└── ...
```

## `worker.js` (Logika Utama)

File `worker.js` berisi logika untuk:
*   **Penanganan CORS**: Mengimplementasikan header `Access-Control-Allow-Origin: *` dan menangani permintaan `OPTIONS` (preflight) untuk menghindari masalah koneksi seperti yang dapat disalahartikan sebagai error 1011.
*   **Endpoint API**: Menetapkan endpoint `/api/generate` yang hanya menerima permintaan `POST`.
*   **Integrasi AI**: Menggunakan `env.AI.run('@cf/meta/llama-2-7b-chat-int8', { prompt: ... })` untuk memanggil model AI.

### Endpoint

| Metode | Path | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/generate` | Menerima JSON dengan kunci `prompt` dan mengembalikan respons teks dari model AI. |
| `OPTIONS` | `/api/generate` | Menangani permintaan preflight CORS. |

**Contoh Permintaan (menggunakan `curl`):**

```bash
curl -X POST "https://<YOUR_WORKER_URL>/api/generate" \
-H "Content-Type: application/json" \
-d '{"prompt": "Tuliskan satu paragraf tentang pentingnya Cloudflare Workers."}'
```

**Contoh Respons:**

```json
{
  "prompt": "Tuliskan satu paragraf tentang pentingnya Cloudflare Workers.",
  "response": "Cloudflare Workers adalah platform komputasi tanpa server yang memungkinkan pengembang untuk menjalankan kode di jaringan tepi global Cloudflare. Ini sangat penting karena mengurangi latensi dengan menempatkan logika aplikasi lebih dekat ke pengguna akhir, meningkatkan kecepatan dan responsivitas. Selain itu, Workers menawarkan skalabilitas otomatis dan biaya yang efisien, menjadikannya solusi ideal untuk membangun API, memproses data, dan menyesuaikan konten web tanpa perlu mengelola infrastruktur server tradisional.",
  "model": "@cf/meta/llama-2-7b-chat-int8"
}
```

## `wrangler.jsonc` (Konfigurasi)

File ini mengkonfigurasi proyek untuk menggunakan binding AI.

```json
{
  // ... konfigurasi lainnya
  "main": "worker.js", // Pastikan ini menunjuk ke file worker yang benar
  "ai": {
    "binding": "AI" // Ini adalah nama variabel yang digunakan di worker.js (env.AI)
  }
  // ...
}
```

**Penting**: Binding `"AI"` harus dikonfigurasi di file ini agar variabel `env.AI` tersedia di dalam `worker.js`.

## Deployment ke Cloudflare

### Prasyarat

1.  Akun Cloudflare.
2.  Cloudflare **Wrangler CLI** terinstal (`npm install -g wrangler`).
3.  Login ke Cloudflare melalui Wrangler:
    ```bash
    wrangler login
    ```

### Langkah-langkah Deployment

1.  **Navigasi ke Direktori Proyek**:
    ```bash
    cd cloudflare-ai-worker
    ```
2.  **Deploy Worker**:
    ```bash
    wrangler deploy
    ```
    Wrangler akan membaca `wrangler.jsonc`, mengunggah `worker.js`, dan secara otomatis mengaktifkan binding AI. Setelah deployment selesai, URL Worker Anda akan ditampilkan di terminal.

## Menghindari Error 1011

Error 1011 di Cloudflare biasanya adalah "Host Not Found" atau "DNS Resolution Error", yang berarti Cloudflare tidak dapat menemukan asal (origin) dari permintaan. Dalam konteks Worker, ini bisa terjadi jika:
1.  Worker tidak ter-deploy dengan benar.
2.  Anda mencoba mengakses URL yang salah.
3.  Ada masalah konfigurasi DNS/Route di Cloudflare Dashboard.

**Solusi yang Disediakan dalam Proyek Ini:**
*   **Struktur Proyek yang Benar**: Menggunakan `wrangler.jsonc` dan `worker.js` yang terstruktur dengan baik.
*   **Penanganan CORS**: Meskipun bukan penyebab langsung 1011, penanganan CORS yang tepat di `worker.js` memastikan bahwa permintaan dari browser tidak gagal karena alasan yang berbeda, yang dapat membantu dalam proses debugging.

Pastikan Anda menggunakan URL yang diberikan oleh `wrangler deploy` saat menguji API.
