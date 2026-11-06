import React, { useState } from 'react';
import { Download, CheckCircle, Smartphone } from 'lucide-react';

export default function OfflineDownloadButton({ monastery }) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    const offlineHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${monastery.name} - Offline Heritage Guide | Monastery360</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f0e0e; color: #f4efe6; margin: 0; padding: 24px; line-height: 1.6; }
    .container { max-width: 760px; margin: 0 auto; background: #161311; border: 1px solid #d4af37; border-radius: 16px; padding: 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
    h1 { color: #d4af37; font-size: 28px; margin-top: 0; }
    h2 { color: #f59e0b; font-size: 18px; border-bottom: 1px solid #2e261f; padding-bottom: 6px; margin-top: 24px; }
    .badge { display: inline-block; background: #6b1426; color: #fff; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: bold; margin-right: 8px; }
    .meta-box { background: #1f1a17; border-radius: 10px; padding: 14px; margin: 16px 0; font-size: 13px; }
    .guideline { background: #261618; border-left: 4px solid #d4af37; padding: 12px; margin: 12px 0; font-size: 13px; border-radius: 0 8px 8px 0; }
    .footer { text-align: center; font-size: 11px; color: #888; margin-top: 32px; border-top: 1px solid #2e261f; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <span class="badge">${monastery.sect} Lineage</span>
    <span class="badge" style="background:#2a221b; color:#d4af37; border: 1px solid #d4af37;">Est. ${monastery.era}</span>
    <h1>${monastery.name}</h1>
    <p><em>Official Offline Digital Heritage Dossier — Saved for Remote Himalayan Expeditions</em></p>

    <div class="meta-box">
      <strong>📍 Address:</strong> ${monastery.address}<br>
      <strong>⏰ Timings:</strong> ${monastery.timings}<br>
      <strong>🧭 Coordinates:</strong> Latitude ${monastery.latitude}, Longitude ${monastery.longitude}<br>
      <strong>🏔️ Region:</strong> Sikkim Himalayas
    </div>

    <h2>Monastery Overview</h2>
    <p>${monastery.description}</p>

    <h2>Chronological History & Founders</h2>
    <p>${monastery.history}</p>

    <h2>Sacred Annual Festivals & Cham Mask Dances</h2>
    <ul>
      ${(monastery.festivals || []).map(f => `<li><strong>${f.name}:</strong> ${f.description}</li>`).join('')}
    </ul>

    <h2>Nearby Attractions & Sacred Circuit</h2>
    <ul>
      ${(monastery.nearbyAttractions || []).map(a => `<li><strong>${a.name}</strong> (${a.distance}): ${a.description}</li>`).join('')}
    </ul>

    <h2>Responsible Pilgrim Guidelines & Sacred Etiquette</h2>
    <div class="guideline">
      • Walk around stupas, shrines, and prayer wheels in a <strong>clockwise direction</strong> (Kora).<br>
      • Remove footwear before stepping into main altar prayer halls.<br>
      • Do not take flash photographs inside sacred sanctums without prior permission from senior lamas.<br>
      • Maintain silence during ongoing monastic chanting ceremonies.<br>
      • Practice zero-waste tourism; carry all plastics and waste back to municipal collection points.
    </div>

    <div class="meta-box" style="margin-top: 24px;">
      <strong>🆘 Emergency Tourist Assistance Sikkim:</strong><br>
      Police Helpline: 112 | Sikkim Tourism Helpline: +91-3592-209090 | Gangtok STNM Hospital: +91-3592-202944
    </div>

    <div class="footer">
      Monastery360 Digital Heritage Platform • Saved offline on ${new Date().toLocaleDateString()}
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([offlineHtml], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${monastery.slug}-offline-heritage-pack.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 4000);
  };

  return (
    <button
      onClick={handleDownload}
      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1e1a17] hover:bg-[#2a221b] text-white text-xs font-semibold rounded-xl border border-[#d4af37]/40 shadow transition group"
    >
      {downloaded ? (
        <>
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span className="text-emerald-300">Saved Offline!</span>
        </>
      ) : (
        <>
          <Download className="w-4 h-4 text-[#d4af37] group-hover:-translate-y-0.5 transition-transform" />
          <span>Save Offline Guide (Himalayan Mode)</span>
        </>
      )}
    </button>
  );
}
