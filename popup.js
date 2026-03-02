document.addEventListener('DOMContentLoaded', function() {
  const btn = document.getElementById('scrapeBtn');
  const status = document.getElementById('status');

  btn.addEventListener('click', async () => {
    status.innerText = "Sedang bekerja...";
    
    // 1. Ambil tab yang aktif
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // 2. Suntikkan content.js ke tab tersebut
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    }, () => {
      // 3. Kirim pesan untuk mulai scrape
      chrome.tabs.sendMessage(tab.id, { action: "START_SCRAPE" }, (response) => {
        if (chrome.runtime.lastError || !response || !response.payload) {
          status.innerText = "Gagal: " + (chrome.runtime.lastError?.message || "Data kosong");
          return;
        }

        // 4. Proses data jadi CSV
        downloadCSV(response.payload);
        status.innerText = "Selesai! File diunduh.";
      });
    });
  });
});

function downloadCSV(data) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]).join(",");
  const rows = data.map(obj => 
    Object.values(obj).map(val => `"${val}"`).join(",") // Bungkus dengan kutip agar aman
  ).join("\n");

  const csvContent = "\uFEFF" + headers + "\n" + rows; // \uFEFF untuk support Excel (UTF-8)
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", "DataSense_Export.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}