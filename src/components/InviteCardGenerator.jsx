import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Image as ImageIcon, Smartphone } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function InviteCardGenerator({ t, guestName, theme, onToast, onSuccessSound }) {
  const [format, setFormat] = useState('square'); // 'square' (1080x1080 WhatsApp) | 'story' (1080x1920 IG/Status)
  const [downloading, setDownloading] = useState(false);

  const generateAndDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const W = 1080;
      const H = format === 'story' ? 1920 : 1080;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // 1. Active Royal Theme Background
      const rootStyles = getComputedStyle(document.documentElement);
      const rgbSurface = (rootStyles.getPropertyValue('--t-surface') || '7 20 43').trim().replace(/\s+/g, ',');
      const rgbOuter = (rootStyles.getPropertyValue('--t-outer') || '4 11 26').trim().replace(/\s+/g, ',');
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, `rgb(${rgbSurface})`);
      grad.addColorStop(0.55, `rgb(${rgbOuter})`);
      grad.addColorStop(1, `rgb(${rgbSurface})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle golden ambient glow
      const rad = ctx.createRadialGradient(W / 2, H * 0.34, 40, W / 2, H * 0.34, W * 0.55);
      rad.addColorStop(0, 'rgba(212, 175, 90, 0.2)');
      rad.addColorStop(1, 'rgba(212, 175, 90, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, W, H);

      // 2. Double 24k Gold Borders
      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, 32, 32, W - 64, H - 64, 34);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(247, 231, 183, 0.45)';
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 24);
      ctx.stroke();

      // 3. Load Couple Photo & Ganesha Crest
      const [coupleImg, crestImg] = await Promise.all([
        loadImage(WEDDING_CONFIG.heroPhoto),
        loadImage(WEDDING_CONFIG.images.royalCrest),
      ]);

      // Crest at top
      const crestY = format === 'story' ? 140 : 95;
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, crestY, 44, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(crestImg, W / 2 - 44, crestY - 44, 88, 88);
      ctx.restore();
      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(W / 2, crestY, 45, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#EBD399';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SRI GANESHAYA NAMAH', W / 2, crestY + 82);

      // Arched Couple Photo
      const photoW = format === 'story' ? 580 : 420;
      const photoH = format === 'story' ? 520 : 340;
      const photoX = (W - photoW) / 2;
      const photoY = format === 'story' ? 275 : 210;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(photoX, photoY + photoH - 28);
      ctx.lineTo(photoX, photoY + photoW / 2);
      ctx.arc(W / 2, photoY + photoW / 2, photoW / 2, Math.PI, 0, false);
      ctx.lineTo(photoX + photoW, photoY + photoH - 28);
      ctx.quadraticCurveTo(photoX + photoW, photoY + photoH, photoX + photoW - 28, photoY + photoH);
      ctx.lineTo(photoX + 28, photoY + photoH);
      ctx.quadraticCurveTo(photoX, photoY + photoH, photoX, photoY + photoH - 28);
      ctx.closePath();
      ctx.clip();

      // Cover crop
      const scale = Math.max(photoW / coupleImg.width, photoH / coupleImg.height);
      const dw = coupleImg.width * scale;
      const dh = coupleImg.height * scale;
      ctx.drawImage(coupleImg, W / 2 - dw / 2, photoY + (photoH - dh) * 0.25, dw, dh);
      ctx.restore();

      // Gold arch outline
      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(photoX, photoY + photoH - 28);
      ctx.lineTo(photoX, photoY + photoW / 2);
      ctx.arc(W / 2, photoY + photoW / 2, photoW / 2, Math.PI, 0, false);
      ctx.lineTo(photoX + photoW, photoY + photoH - 28);
      ctx.quadraticCurveTo(photoX + photoW, photoY + photoH, photoX + photoW - 28, photoY + photoH);
      ctx.lineTo(photoX + 28, photoY + photoH);
      ctx.quadraticCurveTo(photoX, photoY + photoH, photoX, photoY + photoH - 28);
      ctx.closePath();
      ctx.stroke();

      // 4. Typography
      let ty = photoY + photoH + (format === 'story' ? 95 : 58);

      ctx.fillStyle = '#D4AF5A';
      ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(
        guestName ? `Cordial Invitation for ${guestName}` : 'Cordially Inviting You & Your Family',
        W / 2,
        ty
      );

      ty += format === 'story' ? 88 : 66;
      ctx.fillStyle = '#FFF3CA';
      ctx.font = `600 ${format === 'story' ? 68 : 54}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Pavan Krishna  &  Shalini', W / 2, ty);

      ty += format === 'story' ? 56 : 42;
      ctx.fillStyle = '#EBD399';
      ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Gaddam & Bandaru Families', W / 2, ty);

      // Divider
      ty += format === 'story' ? 55 : 36;
      ctx.strokeStyle = 'rgba(212, 175, 90, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 160, ty);
      ctx.lineTo(W / 2 + 160, ty);
      ctx.stroke();

      // Dates & Venue
      ty += format === 'story' ? 75 : 52;
      ctx.fillStyle = '#F7E7B7';
      ctx.font = '600 30px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Grand Reception: Thu, 25 Feb 2027 · 6:00 PM', W / 2, ty);

      ty += format === 'story' ? 52 : 40;
      ctx.fillText('Shubha Muhurtham: Fri, 26 Feb 2027 · 5:00 AM', W / 2, ty);

      ty += format === 'story' ? 64 : 48;
      ctx.fillStyle = '#FBF7EE';
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${WEDDING_CONFIG.venueName}, ${WEDDING_CONFIG.venueCity}`, W / 2, ty);

      if (format === 'story') {
        ctx.fillStyle = '#D4AF5A';
        ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Sathyavedu – Madharapakkam Road', W / 2, ty + 42);
      }

      // Trigger PNG download
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Pavan-Shalini-Wedding-${format}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        onSuccessSound?.();
        onToast(t.cardDownloaded || 'Invite card PNG saved to your device');
      }, 'image/png');
    } catch {
      onToast('Unable to generate card right now');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section id="save-card" className="relative z-10 px-4 py-12">
      <SectionHeader
        eyebrow={t.cardEyebrow || 'Digital Keepsake'}
        title={t.cardTitle || 'Download Invite Card'}
        subtitle={t.cardSub || 'Save a high-res royal invitation image for WhatsApp or Instagram Status'}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65 }}
        className="rounded-3xl border border-[#D4AF5A]/55 bg-theme-card/95 p-5 text-center shadow-[0_22px_55px_rgba(0,0,0,0.68)] ring-1 ring-inset ring-white/10"
      >
        {/* Format Toggle */}
        <div className="mx-auto mb-4 flex w-fit items-center gap-1 rounded-full border border-[#D4AF5A]/45 bg-theme-surface p-1">
          <button
            type="button"
            onClick={() => setFormat('square')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
              format === 'square'
                ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
                : 'text-[#EBD399]/85'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>{t.cardSquare || 'WhatsApp (1:1)'}</span>
          </button>
          <button
            type="button"
            onClick={() => setFormat('story')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
              format === 'story'
                ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
                : 'text-[#EBD399]/85'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{t.cardStory || 'Story (9:16)'}</span>
          </button>
        </div>

        {/* Miniature Live Card Preview */}
        <div
          className={`mx-auto flex flex-col items-center justify-center rounded-2xl border border-[#D4AF5A]/65 bg-theme-deep p-4 shadow-inner transition-all duration-300 ${
            format === 'story' ? 'aspect-[9/14] w-44' : 'aspect-square w-52'
          }`}
        >
          <img
            src={WEDDING_CONFIG.images.royalCrest}
            alt=""
            className="mb-1.5 h-7 w-7 rounded-full border border-[#D4AF5A] object-cover"
          />
          <div className="h-20 w-24 overflow-hidden rounded-t-full rounded-b-lg border border-[#D4AF5A]">
            <img
              src={WEDDING_CONFIG.heroPhoto}
              alt="Pavan & Shalini"
              className="h-full w-full object-cover object-[48%_25%]"
            />
          </div>
          <p className="gold-foil mt-2 font-serif text-base font-semibold leading-tight">
            Pavan &amp; Shalini
          </p>
          <p className="mt-0.5 text-[9px] font-medium text-[#EBD399]">
            25–26 Feb 2027 · K.V.C Mahal
          </p>
        </div>

        {/* One-Tap Download Button */}
        <button
          type="button"
          onClick={generateAndDownload}
          disabled={downloading}
          className="btn-shimmer mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          <span>{downloading ? 'Preparing PNG…' : t.cardDownloadBtn || 'Download Personalized Invite (PNG)'}</span>
        </button>

        <p className="mt-2 text-[10px] text-[#EBD399]/75">
          {theme?.name} Edition · 1080px High-Res PNG
        </p>
      </motion.div>
    </section>
  );
}
