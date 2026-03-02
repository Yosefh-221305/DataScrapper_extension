// Fungsi Pembersihan (Cleaning)
function cleanValue(text) {
  if (!text) return "";
  return text
    .trim()
    .replace(/\s\s+/g, ' ')           // Hapus spasi ganda
    .replace(/[Rp$,.]/g, '')          // Hapus simbol mata uang & titik
    .replace(/[\n\r]/g, ' ');         // Hapus enter/baris baru
}

// Logika Scraping
function executeScrape() {
  const results = [];
  
  // SEBAGAI CONTOH: Kita ambil semua tag <h2> sebagai Nama dan <span> sebagai Harga
  // Kamu bisa mengganti 'h2' dan 'span' dengan class spesifik website targetmu
  const elements = document.querySelectorAll('h1,h2,h3,.name,.price,.title,.date'); 

  elements.forEach((el) => {
    const rawText = el.innerText;
    if (rawText.length > 2) {
      results.push({
        "Tag":el.tagName,
        "Data_Mentah": rawText,
        "Data_Bersih": cleanValue(rawText),
        "Link_Jika_Ada": el.closest('a')?.href || "N/A"
      });
    }
  });

  console.log("Scraping selesai. Menemukan:", results.length, "data.");
  return results;
}

// Mendengarkan instruksi dari popup.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "START_SCRAPE") {
    const data = executeScrape();
    sendResponse({ payload: data });
  }
  return true; 
});