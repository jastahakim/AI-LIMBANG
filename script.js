// ==========================================
// 1. DAFTAR PWA SERVICE WORKER
// ==========================================
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log('PWA Service Worker Berjaya!', reg))
        .catch(err => console.log('PWA Service Worker Gagal:', err));
}

// ==========================================
// 2. LOGIK TUKAR TAB (NAVIGATION)
// ==========================================
function tukarTab(tabName) {
    document.getElementById('page-chat').classList.remove('active');
    document.getElementById('page-market').classList.remove('active');
    document.getElementById('btn-tab-chat').classList.remove('active');
    document.getElementById('btn-tab-market').classList.remove('active');

    if (tabName === 'chat') {
        document.getElementById('page-chat').classList.add('active');
        document.getElementById('btn-tab-chat').classList.add('active');
    } else if (tabName === 'market') {
        document.getElementById('page-market').classList.add('active');
        document.getElementById('btn-tab-market').classList.add('active');
    }
}

// ==========================================
// 3. LOGIK INTEGRASI GEMINI API
// ==========================================
// ⚠️ TAMPAL API KEY BISKITA DI DALAM TANDA PETIK DI BAWAH TOK:
const API_KEY = "AIzaSyCiwvwk1XtJZKZ8a3iBAMp5szbe_LirK3g"; 

async function hantarMesej() {
    const inputField = document.getElementById("userInput");
    const chatBox = document.getElementById("chatBox");
    const userText = inputField.value.trim();

    // Jika kotak input kosong, jangan hantar apa-apa
    if (!userText) return;

    // 1. Papar mesej pengguna ke dalam skrin chat
    chatBox.innerHTML += `<div class="user-msg"><b>Anda:</b> ${userText}</div>`;
    inputField.value = ""; // Kosongkan balik kotak input
    chatBox.scrollTop = chatBox.scrollHeight; // Skrol automatik ke bawah

    // Arahan Sistem untuk mengunci identiti AI
    const systemInstruction = "Kamu adalah AI Pakar Tempatan Limbang, Sarawak. Tugas kamu membantu penduduk tempatan dan pelancong mencari maklumat kedai makan (cth: Sarimah Curry House, Satu Selera Plaza), kedai gunting (Bel's Cut Barbershop), homestay, atau produk tempatan (buah kasam). Sila jawab dalam gaya santai bahasa Melayu Sarawak atau Malaysia yang mesra komuniti.";

    // Struktur body rasmi mengikut piawaian Google AI Studio terkini
    const requestBody = {
        contents: [{ 
            parts: [{ text: userText }] 
        }],
        systemInstruction: {
            parts: [{ text: systemInstruction }]
        }
    };

    try {
        // Menggunakan endpoint v1beta dan model gemini-1.5-flash dengan struktur yang betul
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
            method: "POST",
            headers: { 
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
        });

        // KENDALIKAN JIKA TERKENA RATE LIMIT (ERROR 429)
        if (response.status === 429) {
            chatBox.innerHTML += `<div class="ai-msg" style="color: #d9534f;"><b>AI Limbang:</b> 🚦 Otak AI sibuk sekejap. Sila tunggu seminit dua sebelum hantar soalan baru aw biskita...</div>`;
            chatBox.scrollTop = chatBox.scrollHeight;
            return;
        }

        const data = await response.json();
        
        // PENGESAN RALAT PINTAR: Jika Google menolak permintaan
        if (data.error) {
            console.error("Gemini API Error:", data.error.message);
            chatBox.innerHTML += `<div class="ai-msg" style="color: #d9534f; background: #ffebee;"><b>Ralat Google API:</b> ${data.error.message}</div>`;
            chatBox.scrollTop = chatBox.scrollHeight;
            return;
        }

        // Ambil teks jawapan daripada data Google
        const aiJawapan = data.candidates[0].content.parts[0].text;

        // Papar jawapan AI ke dalam skrin chat
        chatBox.innerHTML += `<div class="ai-msg"><b>AI Limbang:</b> ${aiJawapan}</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;

    } catch (error) {
        // Jika ralat disebabkan tiada internet atau sekatan browser (CORS)
        console.error("Fetch Connection Error:", error);
        chatBox.innerHTML += `<div class="ai-msg" style="color: #d9534f; background: #ffebee;"><b>AI Limbang:</b> Hubungan gagal. Sila pastikan biskita menggunakan <b>Google Chrome (Pelayar Luar)</b> dan bukannya preview dalaman Acode.</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
    }
}
