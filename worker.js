/**
 * Cloudflare Worker untuk API AI (Text Generation)
 *
 * Worker ini menggunakan binding Cloudflare AI untuk menjalankan model
 * bahasa besar (LLM) dan menyediakan endpoint API sederhana.
 *
 * Penanganan CORS (Cross-Origin Resource Sharing) disertakan untuk
 * menghindari error seperti 1011 (meskipun 1011 lebih sering terkait
 * dengan DNS/Route, penanganan CORS yang buruk dapat menyebabkan
 * kegagalan permintaan yang tidak terduga).
 */

// Konfigurasi CORS
const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*', // Ganti dengan domain spesifik jika diperlukan
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
};

// Fungsi untuk menangani permintaan OPTIONS (CORS Preflight)
function handleOptions(request) {
    if (request.headers.get('Origin') !== null &&
        request.headers.get('Access-Control-Request-Method') !== null &&
        request.headers.get('Access-Control-Request-Headers') !== null) {
        // Ini adalah permintaan preflight
        return new Response(null, {
            headers: CORS_HEADERS,
        });
    } else {
        // Ini adalah permintaan yang tidak valid
        return new Response(null, {
            headers: {
                'Allow': 'GET, POST, OPTIONS',
            },
        });
    }
}

// Fungsi utama untuk menangani permintaan API AI
async function handleRequest(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
        return handleOptions(request);
    }

    if (request.method !== 'POST' || url.pathname !== '/api/generate') {
        return new Response(JSON.stringify({
            error: 'Endpoint tidak ditemukan atau metode tidak didukung. Gunakan POST ke /api/generate.'
        }), {
            status: 404,
            headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
    }

    try {
        const { prompt } = await request.json();

        if (!prompt) {
            return new Response(JSON.stringify({ error: 'Parameter "prompt" diperlukan.' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
            });
        }

        // Pastikan binding AI tersedia
        if (!env.AI) {
            return new Response(JSON.stringify({ error: 'Binding AI tidak dikonfigurasi. Pastikan Anda telah menambahkan binding "AI" di wrangler.jsonc.' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
            });
        }

        // Panggil model AI
        const response = await env.AI.run(
            '@cf/meta/llama-2-7b-chat-int8', // Model AI yang digunakan
            {
                prompt: prompt,
                stream: false,
            }
        );

        // Respons dari model AI
        const result = {
            prompt: prompt,
            response: response.response,
            model: '@cf/meta/llama-2-7b-chat-int8',
        };

        return new Response(JSON.stringify(result), {
            headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });

    } catch (e) {
        console.error('Error saat memproses permintaan:', e);
        return new Response(JSON.stringify({ error: 'Terjadi kesalahan internal pada server.', details: e.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
    }
}

export default {
    fetch: handleRequest,
};
