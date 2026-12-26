import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  HeartHandshake,
  MessageSquareHeart,
  Music,
  RefreshCw,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { SectionHeader } from './RoyalOrnament';
import Tilt3DCard from './Tilt3DCard';
import { LotusGarlandDivider, TemplePillarCorners } from './TempleFrames';
import { KolamRangoli } from './SouthIndianDecor';
import { OptionalArt } from './CinematicScenes';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { submitRsvpToSheet, submitWishToSheet } from '../utils/sheetsBackend';

const QUICK_BLESSINGS = [
  'శుభమస్తు · Wishing Pavan & Shalini a lifetime of joy!',
  'May Lord Venkateswara bless your sacred union forever.',
  'Heartfelt congratulations to both Gaddam & Bandaru families!',
];

const EVENT_CHOICES = ['Both Days', 'Reception · 25 Feb', 'Muhurtham · 26 Feb'];
const STAY_CHOICES = ['Not Needed', 'Arrival Help', 'Stay Details'];

function formatWishTime(raw) {
  if (!raw) return '';
  const str = String(raw);
  // Google Sheets sometimes serializes formatted dates back as ISO UTC timestamps
  if (str.includes('T') && str.endsWith('Z')) {
    const dt = new Date(str);
    if (!Number.isNaN(dt.getTime())) {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(dt);
    }
  }
  return str;
}

export default function GuestbookRsvpSection({
  guestName,
  wishes,
  loadingWishes,
  onRefreshWishes,
  onWishAdded,
  onToast,
  onSuccessSound,
  onTapSound,
}) {
  // Default to Send Blessings so guests immediately engage with the Live Ashirvadam Wall above
  const [tab, setTab] = useState('wishes'); // 'wishes' | 'rsvp'

  // Wishes State
  const [wishName, setWishName] = useState(guestName || '');
  const [wishCity, setWishCity] = useState('');
  const [wishMessage, setWishMessage] = useState('');
  const [wishBusy, setWishBusy] = useState(false);

  // RSVP State
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(2);
  const [eventsChoice, setEventsChoice] = useState('Both Days');
  const [stayHelp, setStayHelp] = useState('Not Needed');
  const [songRequest, setSongRequest] = useState('');
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);

  const handleWishSubmit = async (e) => {
    e.preventDefault();
    const cleanName = wishName.trim();
    const cleanMsg = wishMessage.trim();
    if (!cleanName || !cleanMsg) {
      onToast?.('Please enter both your name and blessing message');
      return;
    }
    setWishBusy(true);
    try {
      const res = await submitWishToSheet({
        name: cleanName,
        city: wishCity.trim(),
        message: cleanMsg,
      });
      if (!res?.ok || !res.wish) throw new Error(res?.error || 'Wish error');

      onWishAdded?.(res.wish);
      setWishMessage('');
      onSuccessSound?.();
      onToast?.('Your blessing is now live on the Ashirvadam Wall above!');
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: { shower: true, count: 38 },
        })
      );
    } catch {
      onToast?.('Could not post blessing right now — please try again.');
    } finally {
      setWishBusy(false);
    }
  };

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      onToast?.('Please enter your name to confirm RSVP');
      return;
    }
    setRsvpBusy(true);
    try {
      const res = await submitRsvpToSheet({
        name: cleanName,
        phone: phone.trim(),
        guests,
        events: eventsChoice,
        stayHelp,
        songRequest: songRequest.trim(),
      });
      if (!res?.ok) throw new Error(res?.error || 'RSVP error');

      setRsvpDone(true);
      onSuccessSound?.();
      window.dispatchEvent(new CustomEvent('wedding-rsvp-done'));
      onToast?.('Thank you! Your RSVP has been recorded.');
      window.dispatchEvent(
        new CustomEvent('wedding-burst', {
          detail: { shower: true, count: 42 },
        })
      );
    } catch {
      onToast?.('Could not save RSVP right now — please try again.');
    } finally {
      setRsvpBusy(false);
    }
  };

  return (
    <section id="rsvp-wishes" className="relative z-10 px-4 py-12">
      <LotusGarlandDivider className="mb-1" />
      <SectionHeader
        eyebrow="Live Blessings & RSVP"
        title="Ashirvadam Wall & RSVP"
        subtitle="See blessings shared by family & friends — post your blessing live to the board below or confirm your RSVP"
      />

      {/* Brass uruli with floating flowers & diyas, set on a kolam that draws itself */}
      <div className="relative mx-auto -mt-2 mb-8 w-[80%] max-w-[320px]">
        <div
          className="pointer-events-none absolute left-1/2 top-[58%] w-[128%] -translate-x-1/2 -translate-y-1/2"
          style={{ perspective: '500px' }}
        >
          <div style={{ transform: 'rotateX(62deg)' }}>
            <KolamRangoli inView className="h-auto w-full opacity-80" />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-[8%] top-[6%] h-[45%] rounded-full bg-[radial-gradient(ellipse,rgba(255,180,80,0.32)_0%,transparent_70%)] lamp-halo" />
        <OptionalArt
          src={WEDDING_CONFIG.images.generated.uruli}
          className="relative block w-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.6)]"
        />
      </div>

      {/* TOP: Live Shared Ashirvadam Wall */}
      <div className="mb-5 rounded-3xl border border-[#D4AF5A]/55 bg-theme-card/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-white/10 backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF5A]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Live Ashirvadam Wall ({wishes.length})</span>
            </p>
            <p className="mt-0.5 text-[10.5px] text-[#EBD399]/85">
              Every blessing you send below appears live here for everyone!
            </p>
          </div>

          <button
            type="button"
            onClick={onRefreshWishes}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#D4AF5A]/45 bg-theme-deep/85 px-3 py-1 text-[10px] font-medium text-[#F7E7B7] transition hover:border-[#D4AF5A]"
          >
            <RefreshCw className={`h-3 w-3 ${loadingWishes ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>

        {wishes.length === 0 ? (
          <div className="rounded-2xl border border-[#D4AF5A]/25 bg-theme-deep/80 p-4 text-center">
            <p className="text-xs text-[#EBD399]/85">
              Be the first to place your written Ashirvadam on this live board for Pavan Krishna &amp; Shalini!
            </p>
          </div>
        ) : (
          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1 no-scrollbar">
            {wishes.map((w, idx) => (
              <div
                key={`${w.name}-${idx}`}
                className="rounded-2xl border border-[#D4AF5A]/30 bg-theme-deep/90 p-3"
              >
                <p className="font-serif text-[13.5px] italic leading-relaxed text-[#FFF3C4]">
                  “{w.message}”
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-[#D4AF5A]">
                  <span className="font-semibold text-[#F7E7B7]">
                    — {w.name}
                    {w.city ? ` · ${w.city}` : ''}
                  </span>
                  {w.timestamp && (
                    <span className="shrink-0 text-[#EBD399]/65">{formatWishTime(w.timestamp)}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mode Switcher: Send Blessings (default) vs Confirm RSVP */}
      <div className="mx-auto mb-5 flex w-fit items-center gap-1 rounded-full border border-[#D4AF5A]/50 bg-theme-surface/95 p-1 shadow-lg">
        <button
          type="button"
          onClick={() => {
            setTab('wishes');
            onTapSound?.();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-medium transition ${
            tab === 'wishes'
              ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
              : 'text-[#EBD399]/85 hover:text-[#F7E7B7]'
          }`}
        >
          <MessageSquareHeart className="h-3.5 w-3.5" />
          <span>Send Blessings</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('rsvp');
            onTapSound?.();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-medium transition ${
            tab === 'rsvp'
              ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
              : 'text-[#EBD399]/85 hover:text-[#F7E7B7]'
          }`}
        >
          <HeartHandshake className="h-3.5 w-3.5" />
          <span>Confirm RSVP</span>
        </button>
      </div>

      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65 }}
        style={{ perspective: '1100px' }}
      >
        <Tilt3DCard
          maxTilt={3}
          className="relative overflow-hidden rounded-3xl border border-[#D4AF5A]/60 bg-theme-card/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/10 backdrop-blur-md"
        >
          <TemplePillarCorners />

          {tab === 'wishes' ? (
            <form onSubmit={handleWishSubmit} className="space-y-3.5">
              <div className="rounded-2xl border border-[#D4AF5A]/30 bg-theme-deep/65 px-3 py-2 text-center text-[10.5px] text-[#FFF3C4]/90">
                Your message goes straight onto the <strong className="text-[#D4AF5A]">Live Ashirvadam Wall</strong> above
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={wishName}
                    onChange={(e) => setWishName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    Relation / City
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={wishCity}
                    onChange={(e) => setWishCity(e.target.value)}
                    placeholder="Uncle · Nellore"
                    className="w-full rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                  Your Ashirvadam / Blessing *
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={300}
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Write your blessings & wishes for Pavan & Shalini..."
                  className="w-full rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3.5 py-2.5 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]"
                />
              </div>

              {/* One-tap Traditional Blessing Suggestions */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_BLESSINGS.map((txt) => (
                  <button
                    key={txt}
                    type="button"
                    onClick={() => setWishMessage(txt)}
                    className="rounded-full border border-[#D4AF5A]/30 bg-theme-deep/75 px-2.5 py-1 text-[10px] text-[#EBD399] transition hover:border-[#D4AF5A] hover:text-[#FFF3C4]"
                  >
                    + {txt.slice(0, 34)}…
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={wishBusy}
                className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFF3C4] shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{wishBusy ? 'Posting Blessing…' : 'Post Blessing to Live Wall'}</span>
              </button>
            </form>
          ) : rsvpDone ? (
            <div className="py-5 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-400" />
              <h3 className="mt-3 font-serif text-2xl font-semibold text-[#FFF3C4]">
                Shubh Swagatam, {rsvpName}!
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#EBD399]/90">
                We have joyfully recorded your attendance for{' '}
                <strong className="text-[#FFF3C4]">{eventsChoice}</strong> ({guests}{' '}
                {guests === 1 ? 'guest' : 'guests'}). We look forward to welcoming you at K.V.C Mahal!
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTab('wishes');
                    onTapSound?.();
                  }}
                  className="btn-shimmer inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F7E7B7]"
                >
                  <MessageSquareHeart className="h-3.5 w-3.5" />
                  <span>Send a Blessing Too</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpDone(false)}
                  className="rounded-full border border-[#D4AF5A]/45 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#EBD399]"
                >
                  Update RSVP
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                  Your Name / Family Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="e.g. Ramesh Garu & Family"
                  className="w-full rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3.5 py-2.5 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none transition focus:border-[#D4AF5A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    Phone / City
                  </label>
                  <input
                    type="text"
                    maxLength={25}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Tirupati / 98..."
                    className="w-full rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    Guests Attending
                  </label>
                  <div className="flex items-center justify-between rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-2.5 py-1.5">
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AF5A]/40 text-xs font-bold text-[#F7E7B7]"
                    >
                      −
                    </button>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFF3C4]">
                      <Users className="h-3.5 w-3.5 text-[#D4AF5A]" />
                      {guests}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.min(20, g + 1))}
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AF5A]/40 text-xs font-bold text-[#F7E7B7]"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                  Ceremonies Attending
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {EVENT_CHOICES.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setEventsChoice(opt)}
                      className={`rounded-xl border px-2 py-2 text-[10px] font-semibold transition ${
                        eventsChoice === opt
                          ? 'border-[#D4AF5A] bg-[#D4AF5A]/20 text-[#FFF3C4]'
                          : 'border-[#D4AF5A]/25 bg-theme-deep/80 text-[#EBD399]/75'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                  Outstation Travel / Stay Help
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {STAY_CHOICES.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setStayHelp(opt)}
                      className={`rounded-xl border px-2 py-1.5 text-[10px] font-medium transition ${
                        stayHelp === opt
                          ? 'border-[#D4AF5A] bg-[#D4AF5A]/20 text-[#FFF3C4]'
                          : 'border-[#D4AF5A]/25 bg-theme-deep/80 text-[#EBD399]/75'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                  <Music className="h-3 w-3" />
                  <span>Reception Song Request (Optional)</span>
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={songRequest}
                  onChange={(e) => setSongRequest(e.target.value)}
                  placeholder="e.g. Samajavaragamana or your favorite song"
                  className="w-full rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3.5 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]"
                />
              </div>

              <button
                type="submit"
                disabled={rsvpBusy}
                className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFF3C4] shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{rsvpBusy ? 'Saving RSVP…' : 'Confirm RSVP'}</span>
              </button>
            </form>
          )}
        </Tilt3DCard>
      </motion.div>
    </section>
  );
}
