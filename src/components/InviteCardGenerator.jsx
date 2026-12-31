import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Image as ImageIcon, Share2, Smartphone, Sparkles } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { SectionHeader } from './RoyalOrnament';
import { GopuramCrown, TemplePillarCorners } from './TempleFrames';

const TEMPLATES = [
  { id: 'temple', label: 'Royal Temple' },
  { id: 'editorial', label: 'Palace Editorial' },
  { id: 'patrika', label: 'Telugu Patrika' },
];

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundedPath(ctx, x, y, w, h, r) {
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

function archPath(ctx, x, y, w, h, bottomRadius = 28) {
  const rTop = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h - bottomRadius);
  ctx.lineTo(x, y + rTop);
  ctx.arc(x + rTop, y + rTop, rTop, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h - bottomRadius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - bottomRadius, y + h);
  ctx.lineTo(x + bottomRadius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bottomRadius);
  ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h, focusY = 0.25) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) * focusY, dw, dh);
}

async function renderCouturePoster(canvas, { format, templateId, guestName, side = 'both' }) {
  const isBrideFirst = side === 'bride';
  const sideHeaderTe =
    side === 'bride'
      ? 'బండారు వారి పెళ్ళి పిలుపు'
      : side === 'groom'
        ? 'గద్దం వారి పెళ్ళి పిలుపు'
        : 'గద్దం & బండారు వారి పెళ్ళి పిలుపు';
  const sideHeaderEn =
    side === 'bride'
      ? 'BANDARU FAMILY WEDDING INVITATION'
      : side === 'groom'
        ? 'GADDAM FAMILY WEDDING INVITATION'
        : 'GADDAM & BANDARU WEDDING INVITATION';
  const sideTogether =
    side === 'bride'
      ? 'Together with the Bandaru & Gaddam Families'
      : 'Together with the Gaddam & Bandaru Families';
  const coupleDisplay = isBrideFirst ? 'Shalini  &  Pavan Krishna' : 'Pavan Krishna  &  Shalini';

  if (document.fonts) {
    try {
      await document.fonts.ready;
    } catch {}
  }

  const W = 1080;
  const H = format === 'story' ? 1920 : 1080;
  const isStory = format === 'story';
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const [coupleHero, coupleRose, crestMaroon, crestBlue, socialPosterImg, patrikaBgImg, mandapImg] =
    await Promise.all([
      loadImage(WEDDING_CONFIG.heroPhoto),
      loadImage('/assets/photos/p4.webp'),
      loadImage('/images/royal-crest.webp'),
      loadImage(WEDDING_CONFIG.images.royalCrest),
      loadImage(WEDDING_CONFIG.images.socialPosterBg),
      loadImage(WEDDING_CONFIG.images.patrikaBg),
      loadImage(WEDDING_CONFIG.images.mandapPalace),
    ]);

  ctx.textAlign = 'center';

  if (templateId === 'patrika') {
    // ======== TEMPLATE 3: NANO BANANA TRADITIONAL TELUGU PATRIKA ========
    // Stretch edge-to-edge cleanly so brocade borders, Toran, Kalash & Peacocks frame the poster
    ctx.drawImage(patrikaBgImg, 0, 0, W, H);

    // Safe inner cream zone bounds:
    // Story (1080x1920): x=[145..935], y=[410..1580]
    // Square (1080x1080): x=[145..935], y=[225..885]
    const cx = W / 2;
    let y = isStory ? 445 : 242;

    ctx.fillStyle = '#9B1124';
    ctx.font = `700 ${isStory ? 25 : 19}px "Noto Serif Telugu", "Plus Jakarta Sans", serif`;
    ctx.fillText(`శ్రీ రస్తు · ${sideHeaderTe}`, cx, y);

    // Ganesha Medallion
    const cr = isStory ? 48 : 34;
    y += isStory ? 74 : 52;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, y, cr, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(crestMaroon, cx - cr, y - cr, cr * 2, cr * 2);
    ctx.restore();
    ctx.strokeStyle = '#B3162F';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, y, cr + 2, 0, Math.PI * 2);
    ctx.stroke();

    // Arched Couple Photo
    const pw = isStory ? 420 : 265;
    const ph = isStory ? 315 : 190;
    const py = y + (isStory ? 68 : 44);

    ctx.save();
    archPath(ctx, cx - pw / 2, py, pw, ph, 24);
    ctx.clip();
    drawCoverImage(ctx, coupleRose, cx - pw / 2, py, pw, ph, 0.28);
    ctx.restore();
    ctx.strokeStyle = '#B3162F';
    ctx.lineWidth = 5;
    archPath(ctx, cx - pw / 2, py, pw, ph, 24);
    ctx.stroke();
    ctx.strokeStyle = '#D4AF5A';
    ctx.lineWidth = 2;
    archPath(ctx, cx - pw / 2 - 7, py - 7, pw + 14, ph + 14, 28);
    ctx.stroke();

    // Formal Couple & Parents + Groom Grandparents Typography (orders Bride first if side==='bride')
    let ty = py + ph + (isStory ? 72 : 42);
    if (isBrideFirst) {
      ctx.fillStyle = '#6E0D1B';
      ctx.font = `700 ${isStory ? 50 : 34}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Bandaru Shalini Reddy', cx, ty);

      ty += isStory ? 36 : 24;
      ctx.fillStyle = '#5A0E17';
      ctx.font = `italic ${isStory ? 24 : 17}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Daughter of B. Munichandra Reddy & B. Sasi Kala', cx, ty);

      ty += isStory ? 44 : 28;
      ctx.fillStyle = '#A81327';
      ctx.font = `italic 700 ${isStory ? 34 : 24}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('&', cx, ty);

      ty += isStory ? 46 : 30;
      ctx.fillStyle = '#6E0D1B';
      ctx.font = `700 ${isStory ? 50 : 34}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Gaddam Pavan Krishna Reddy', cx, ty);

      ty += isStory ? 36 : 24;
      ctx.fillStyle = '#5A0E17';
      ctx.font = `italic ${isStory ? 24 : 17}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Son of late G. Vasu Reddy & G. Vanitha Reddy', cx, ty);

      ty += isStory ? 30 : 21;
      ctx.fillStyle = '#6E0D1B';
      ctx.font = `italic ${isStory ? 22 : 15.5}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Grandson of G. Penchul Reddy & G. Sujatha Reddy', cx, ty);
    } else {
      ctx.fillStyle = '#6E0D1B';
      ctx.font = `700 ${isStory ? 50 : 34}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Gaddam Pavan Krishna Reddy', cx, ty);

      ty += isStory ? 36 : 24;
      ctx.fillStyle = '#5A0E17';
      ctx.font = `italic ${isStory ? 24 : 17}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Son of late G. Vasu Reddy & G. Vanitha Reddy', cx, ty);

      ty += isStory ? 30 : 21;
      ctx.fillStyle = '#6E0D1B';
      ctx.font = `italic ${isStory ? 22 : 15.5}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Grandson of G. Penchul Reddy & G. Sujatha Reddy', cx, ty);

      ty += isStory ? 42 : 26;
      ctx.fillStyle = '#A81327';
      ctx.font = `italic 700 ${isStory ? 34 : 24}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('&', cx, ty);

      ty += isStory ? 46 : 30;
      ctx.fillStyle = '#6E0D1B';
      ctx.font = `700 ${isStory ? 50 : 34}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Bandaru Shalini Reddy', cx, ty);

      ty += isStory ? 36 : 24;
      ctx.fillStyle = '#5A0E17';
      ctx.font = `italic ${isStory ? 24 : 17}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('Daughter of B. Munichandra Reddy & B. Sasi Kala', cx, ty);
    }

    // Sumuhurtham Crimson-Gold Banner
    ty += isStory ? 46 : 26;
    const boxW = isStory ? 730 : 700;
    const boxH = isStory ? 190 : 108;
    ctx.fillStyle = '#8F0F21';
    roundedPath(ctx, cx - boxW / 2, ty, boxW, boxH, 24);
    ctx.fill();
    ctx.strokeStyle = '#F7E7B7';
    ctx.lineWidth = 2;
    roundedPath(ctx, cx - boxW / 2 + 8, ty + 8, boxW - 16, boxH - 16, 18);
    ctx.stroke();

    ctx.fillStyle = '#FFF3C4';
    ctx.font = `700 ${isStory ? 28 : 20}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText('Sumuhurtham: Fri, 26 Feb · 3:00–4:00 AM (Pushkara Kalam)', cx, ty + (isStory ? 60 : 40));
    ctx.fillStyle = '#FCE07C';
    ctx.font = `600 ${isStory ? 24 : 17}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('Grand Reception: Thu, 25 Feb 2027 · 6:00 PM onwards', cx, ty + (isStory ? 110 : 70));
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `500 ${isStory ? 22 : 16}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${WEDDING_CONFIG.venueName}, ${WEDDING_CONFIG.venueCity}`, cx, ty + (isStory ? 156 : 98));

    if (isStory) {
      ctx.fillStyle = '#7A0D1D';
      ctx.font = '700 25px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(
        guestName ? `Cordially Inviting ${guestName} · #PavanWedsShalini` : '#PavanWedsShalini',
        cx,
        ty + boxH + 56
      );
    }
    return;
  }

  if (templateId === 'temple') {
    // ======== TEMPLATE 1: NANO BANANA ROYAL TEMPLE PILLARS & LAMPS ========
    drawCoverImage(ctx, socialPosterImg, 0, 0, W, H, 0.45);

    // Center soft dark sapphire-gold readability column between the carved temple pillars
    const panelW = isStory ? 740 : 720;
    const panelH = isStory ? 1270 : 750;
    const panelX = (W - panelW) / 2;
    const panelY = isStory ? 310 : 185;

    const panelGrad = ctx.createLinearGradient(0, panelY, 0, panelY + panelH);
    panelGrad.addColorStop(0, 'rgba(6, 17, 36, 0.86)');
    panelGrad.addColorStop(0.55, 'rgba(7, 20, 43, 0.90)');
    panelGrad.addColorStop(1, 'rgba(4, 11, 26, 0.94)');
    ctx.fillStyle = panelGrad;
    roundedPath(ctx, panelX, panelY, panelW, panelH, 38);
    ctx.fill();

    ctx.strokeStyle = 'rgba(212, 175, 90, 0.72)';
    ctx.lineWidth = 2.5;
    roundedPath(ctx, panelX, panelY, panelW, panelH, 38);
    ctx.stroke();

    const cx = W / 2;
    let y = panelY + (isStory ? 74 : 52);

    ctx.fillStyle = '#F7E7B7';
    ctx.font = `600 ${isStory ? 25 : 19}px "Noto Serif Telugu", "Plus Jakarta Sans", serif`;
    ctx.fillText(sideHeaderTe, cx, y);

    y += isStory ? 36 : 26;
    ctx.fillStyle = guestName ? '#FFF3C4' : '#D4AF5A';
    ctx.font = `700 ${isStory ? (guestName ? 22 : 17) : (guestName ? 16 : 13)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(
      guestName ? `CORDIAL INVITATION FOR ${guestName.toUpperCase()}` : sideHeaderEn,
      cx,
      y
    );

    // Couple Portrait Arch
    const pw = isStory ? 470 : 310;
    const ph = isStory ? 420 : 250;
    const py = y + (isStory ? 36 : 22);

    ctx.save();
    archPath(ctx, cx - pw / 2, py, pw, ph, 26);
    ctx.clip();
    drawCoverImage(ctx, coupleHero, cx - pw / 2, py, pw, ph, 0.24);
    ctx.restore();

    ctx.strokeStyle = '#F7E7B7';
    ctx.lineWidth = 4;
    archPath(ctx, cx - pw / 2, py, pw, ph, 26);
    ctx.stroke();

    // Couple Names
    let ty = py + ph + (isStory ? 84 : 52);
    ctx.fillStyle = '#FFF6D6';
    ctx.font = `700 ${isStory ? 66 : 48}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(coupleDisplay, cx, ty);

    ty += isStory ? 44 : 32;
    ctx.fillStyle = '#EBD399';
    ctx.font = `italic ${isStory ? 26 : 19}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(sideTogether, cx, ty);

    // Gold Hairline Divider
    ty += isStory ? 38 : 24;
    ctx.strokeStyle = 'rgba(212, 175, 90, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 160, ty);
    ctx.lineTo(cx + 160, ty);
    ctx.stroke();

    // Schedule Details
    ty += isStory ? 64 : 44;
    ctx.fillStyle = '#F7E7B7';
    ctx.font = `600 ${isStory ? 32 : 24}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText('Grand Reception  ·  Thu, 25 Feb 2027 · 6:00 PM', cx, ty);

    ty += isStory ? 50 : 36;
    ctx.fillText('Muhurtham · Fri, 26 Feb · 3–4 AM (Pushkara Kalam)', cx, ty);

    ty += isStory ? 56 : 40;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${isStory ? 24 : 18}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(`${WEDDING_CONFIG.venueName}  ·  ${WEDDING_CONFIG.venueCity}`, cx, ty);

    ty += isStory ? 44 : 32;
    ctx.fillStyle = '#D4AF5A';
    ctx.font = `600 ${isStory ? 22 : 16}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('#PavanWedsShalini', cx, ty);
    return;
  }

  // ======== TEMPLATE 2: PALACE EDITORIAL ========
  drawCoverImage(ctx, mandapImg, 0, 0, W, H, 0.35);
  const edScrim = ctx.createLinearGradient(0, 0, 0, H);
  edScrim.addColorStop(0, 'rgba(4, 11, 26, 0.78)');
  edScrim.addColorStop(0.5, 'rgba(6, 17, 36, 0.72)');
  edScrim.addColorStop(1, 'rgba(3, 8, 22, 0.96)');
  ctx.fillStyle = edScrim;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#D4AF5A';
  ctx.lineWidth = 4;
  roundedPath(ctx, 32, 32, W - 64, H - 64, 34);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(247, 231, 183, 0.4)';
  ctx.lineWidth = 1.5;
  roundedPath(ctx, 48, 48, W - 96, H - 96, 26);
  ctx.stroke();

  const cx = W / 2;
  let y = isStory ? 130 : 92;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, y, 42, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(crestBlue, cx - 42, y - 42, 84, 84);
  ctx.restore();
  ctx.strokeStyle = '#D4AF5A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, y, 44, 0, Math.PI * 2);
  ctx.stroke();

  y += isStory ? 74 : 56;
  ctx.fillStyle = '#EBD399';
  ctx.font = `600 ${isStory ? 23 : 17}px "Noto Serif Telugu", "Plus Jakarta Sans", serif`;
  ctx.fillText(`${sideHeaderTe}  ·  SAVE THE DATE`, cx, y);

  // Large Editorial Portrait
  const pw = isStory ? 660 : 450;
  const ph = isStory ? 680 : 380;
  const py = y + (isStory ? 44 : 26);

  ctx.save();
  archPath(ctx, cx - pw / 2, py, pw, ph, 32);
  ctx.clip();
  drawCoverImage(ctx, coupleRose, cx - pw / 2, py, pw, ph, 0.25);
  ctx.restore();

  ctx.strokeStyle = '#F7E7B7';
  ctx.lineWidth = 5;
  archPath(ctx, cx - pw / 2, py, pw, ph, 32);
  ctx.stroke();

  let ty = py + ph + (isStory ? 95 : 54);
  ctx.fillStyle = '#FFF7DB';
  ctx.font = `700 ${isStory ? 74 : 52}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(coupleDisplay, cx, ty);

  ty += isStory ? 48 : 34;
  ctx.fillStyle = guestName ? '#FFF3C4' : '#D4AF5A';
  ctx.font = `${guestName ? '700' : 'italic'} ${isStory ? 28 : 20}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(
    guestName ? `Cordial Invitation for ${guestName}` : sideTogether,
    cx,
    ty
  );

  ty += isStory ? 56 : 30;
  const cardW = W - 170;
  const cardH = isStory ? 240 : 140;
  ctx.fillStyle = 'rgba(7, 20, 43, 0.88)';
  roundedPath(ctx, cx - cardW / 2, ty, cardW, cardH, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 90, 0.72)';
  ctx.lineWidth = 2;
  roundedPath(ctx, cx - cardW / 2, ty, cardW, cardH, 26);
  ctx.stroke();

  ctx.fillStyle = '#FFF2C2';
  ctx.font = `700 ${isStory ? 34 : 24}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('Grand Reception  ·  Thu, 25 Feb 2027 · 6:00 PM', cx, ty + (isStory ? 66 : 44));
  ctx.fillText('Muhurtham · Fri, 26 Feb · 3–4 AM (Pushkara Kalam)', cx, ty + (isStory ? 124 : 80));
  ctx.fillStyle = '#D4AF5A';
  ctx.font = `600 ${isStory ? 24 : 18}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(`${WEDDING_CONFIG.venueName}, ${WEDDING_CONFIG.venueCity}`, cx, ty + (isStory ? 186 : 116));

  if (isStory) {
    ctx.fillStyle = '#EBD399';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('#PavanWedsShalini', cx, H - 90);
  }
}

export default function InviteCardGenerator({ t, guestName, side = 'both', theme, onToast, onSuccessSound }) {
  const [format, setFormat] = useState('story');
  const [templateId, setTemplateId] = useState('temple');
  const [previewUrl, setPreviewUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const offscreenRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (!offscreenRef.current) offscreenRef.current = document.createElement('canvas');
    renderCouturePoster(offscreenRef.current, { format, templateId, guestName, side })
      .then(() => {
        if (!active) return;
        setPreviewUrl(offscreenRef.current.toDataURL('image/png'));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [format, templateId, guestName, side, theme]);

  const exportBlob = () =>
    new Promise((resolve) => {
      if (!offscreenRef.current) return resolve(null);
      offscreenRef.current.toBlob((blob) => resolve(blob), 'image/png');
    });

  const handleDownload = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await exportBlob();
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Pavan-Shalini-${templateId}-${format}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onSuccessSound?.();
      onToast(t.cardDownloaded || 'Invite card PNG saved to your device');
    } finally {
      setBusy(false);
    }
  };

  const handleShareCard = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await exportBlob();
      if (!blob) return;
      const file = new File([blob], `Pavan-Shalini-${templateId}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Pavan Krishna & Shalini — Wedding Invitation',
          text: 'Join us on 25–26 Feb 2027 at K.V.C Mahal, Madharapakkam! #PavanWedsShalini',
        });
        onSuccessSound?.();
        return;
      }
      await handleDownload();
    } catch {
      // User cancelled share sheet
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="save-card" className="relative z-10 px-4 py-12">
      <GopuramCrown className="mb-1" />
      <SectionHeader
        eyebrow={t.cardEyebrow || 'Digital Keepsake'}
        title={t.cardTitle || 'Social Invite Card Studio'}
        subtitle={t.cardSub || 'Pick a royal template & share straight to WhatsApp or Instagram Story'}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65 }}
        className="relative rounded-3xl border border-[#D4AF5A]/60 bg-theme-card/95 p-5 text-center shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/10"
      >
        <TemplePillarCorners />

        {/* Template Style Selector */}
        <div className="relative z-10 mb-3 flex flex-wrap justify-center gap-1.5">
          {TEMPLATES.map((tpl) => {
            const active = templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplateId(tpl.id)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                  active
                    ? 'border-[#F7E7B7] bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
                    : 'border-[#D4AF5A]/35 bg-theme-surface/80 text-[#EBD399] hover:border-[#D4AF5A]'
                }`}
              >
                <Sparkles className="h-2.5 w-2.5" />
                <span>{tpl.label}</span>
              </button>
            );
          })}
        </div>

        {/* Format Toggle */}
        <div className="relative z-10 mx-auto mb-4 flex w-fit items-center gap-1 rounded-full border border-[#D4AF5A]/45 bg-theme-surface p-1">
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
        </div>

        {/* High-Res Live WYSIWYG Preview */}
        <div className="relative z-10 mx-auto flex justify-center">
          {previewUrl ? (
            <img loading="lazy" decoding="async"
              src={previewUrl}
              alt="Couture Wedding Social Invite Preview"
              className={`rounded-2xl border-2 border-[#D4AF5A]/75 object-contain shadow-[0_20px_50px_rgba(0,0,0,0.7)] transition-all duration-300 ${
                format === 'story' ? 'max-h-[410px] w-auto' : 'max-h-[305px] w-auto'
              }`}
            />
          ) : (
            <div
              className={`flex items-center justify-center rounded-2xl border border-[#D4AF5A]/45 bg-theme-deep text-xs text-[#EBD399] ${
                format === 'story' ? 'h-[380px] w-[214px]' : 'h-[280px] w-[280px]'
              }`}
            >
              Rendering Couture Card…
            </div>
          )}
        </div>

        {/* Share + Download Action Buttons */}
        <div className="relative z-10 mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={handleShareCard}
            disabled={busy || !previewUrl}
            className="btn-shimmer inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-60"
          >
            <Share2 className="h-4 w-4" />
            <span>{t.cardShareBtn || 'Share Card'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={busy || !previewUrl}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#D4AF5A]/65 bg-theme-surface/90 px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#F7E7B7] shadow-lg transition hover:border-[#D4AF5A] active:scale-95 disabled:opacity-60"
          >
            <Download className="h-4 w-4 text-[#D4AF5A]" />
            <span>{t.cardDownloadBtn || 'Download PNG'}</span>
          </button>
        </div>

        <p className="relative z-10 mt-2.5 text-[10px] text-[#EBD399]/80">
          {theme?.name} · 1080px HD Social Ready
        </p>
      </motion.div>
    </section>
  );
}
