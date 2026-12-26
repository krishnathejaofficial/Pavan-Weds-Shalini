import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarPlus, ChevronDown, MapPin, Radio } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import { downloadWeddingICS } from '../utils/dateFormat';
import { SacredMandala3D, TempleToranStrip } from './HinduSymbols';
import GoldDateScratchReveal from './GoldDateScratchReveal';
import Tilt3DCard from './Tilt3DCard';
import { OptionalArt } from './CinematicScenes';

const pad = (n) => String(n).padStart(2, '0');

function getISTDateKey(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18, filter: 'blur(5px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] },
});

/**
 * First Screen right after opening the Golden Temple Doors:
 * Couple Photo + Couple Names + Countdown / Wedding Day Live Mode + Calendar CTA.
 */
export default function HeroSection({ t, side = 'both', unveiled, onToast, onActionSound, onRevealSound }) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [previewLive, setPreviewLive] = useState(false);

  const istToday = getISTDateKey();
  const isActualWeddingDay = istToday === '2027-02-25' || istToday === '2027-02-26';
  const showLiveMode = isActualWeddingDay || previewLive;
  const activeDay = istToday === '2027-02-25' ? 1 : 2;

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, Math.floor((new Date(WEDDING_CONFIG.start) - Date.now()) / 1000));
      setTimeLeft({
        d: Math.floor(diff / 86400),
        h: Math.floor((diff % 86400) / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60,
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 pb-8 pt-24 text-center"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-theme-outer/75 via-theme-deep/65 to-transparent" />
      <TempleToranStrip />
      {/* Generated realistic mango-leaf thoranam & jasmine strands (appear once the art exists) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[12]">
        <OptionalArt src={WEDDING_CONFIG.images.generated.thoranam} className="block w-full drop-shadow-[0_8px_12px_rgba(0,0,0,0.5)]" />
      </div>
      <OptionalArt
        src={WEDDING_CONFIG.images.generated.jasmineStrands}
        className="absolute -left-1 top-12 z-[11] h-[24%] w-auto max-w-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]"
      />
      <OptionalArt
        src={WEDDING_CONFIG.images.generated.jasmineStrands}
        className="absolute -right-1 top-12 z-[11] h-[24%] w-auto max-w-none -scale-x-100 drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]"
      />

      <div className="relative z-10 flex w-full flex-col items-center">
        {/* Sacred Ganesha Blessing Pill */}
        <motion.div
          {...(unveiled ? fadeUp(0.08) : {})}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/50 bg-theme-card/90 px-3.5 py-1.5 shadow-lg backdrop-blur-sm"
        >
          <img
            src={WEDDING_CONFIG.images.royalCrest}
            alt=""
            className="h-5 w-5 rounded-full border border-[#D4AF5A]/75 object-cover"
          />
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EBD399]">
            {t.blessing}
          </span>
        </motion.div>

        {/* Hindu Temple-Arch Couple Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.93, rotateX: 8 }}
          animate={unveiled ? { opacity: 1, scale: 1, rotateX: 0 } : {}}
          transition={{ duration: 0.95, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-5 mt-16 w-full max-w-[300px]"
        >
          <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
            <SacredMandala3D size={340} className="opacity-45" />
          </div>

          {/* Chilakalu: realistic love-parrots perched on the arch (appear once generated) */}
          <OptionalArt
            src={WEDDING_CONFIG.images.generated.parrots}
            className="absolute -top-[74px] left-1/2 z-20 w-[54%] -translate-x-1/2 drop-shadow-[0_8px_14px_rgba(0,0,0,0.6)]"
          />

          {/* Real rose & jasmine sprays tucked at the base of the arch */}
          <img
            src={WEDDING_CONFIG.images.real.roseSpray}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute -bottom-9 -left-10 z-20 w-[46%] rotate-[-96deg] drop-shadow-[0_10px_16px_rgba(0,0,0,0.6)]"
          />
          <img
            src={WEDDING_CONFIG.images.real.roseSpray}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute -bottom-9 -right-10 z-20 w-[46%] rotate-[96deg] -scale-x-100 drop-shadow-[0_10px_16px_rgba(0,0,0,0.6)]"
          />

          <Tilt3DCard maxTilt={7} className="rounded-t-[165px] rounded-b-3xl">
            <div className="relative overflow-hidden rounded-t-[165px] rounded-b-3xl border-2 border-[#D4AF5A]/80 bg-theme-deep p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.72)]">
              <div className="relative aspect-[5/4] overflow-hidden rounded-t-[156px] rounded-b-2xl border border-[#D4AF5A]/35">
                <motion.img
                  src={WEDDING_CONFIG.heroPhoto}
                  alt="Pavan Krishna & Shalini"
                  initial={{ scale: 1.06 }}
                  animate={unveiled ? { scale: [1.0, 1.07, 1.0] } : {}}
                  transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-full w-full object-cover object-[48%_22%]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-theme-outer/75 via-transparent to-transparent" />
              </div>
            </div>
          </Tilt3DCard>
        </motion.div>

        {/* Couple Names */}
        <motion.div {...(unveiled ? fadeUp(0.28) : {})} className="w-full">
          {/* Basikalu: the bride's & groom's wedding forehead ornaments */}
          <OptionalArt
            src={WEDDING_CONFIG.images.generated.basikalu}
            className="mx-auto mb-1 w-[118px] drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)]"
          />
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D4AF5A]">
            {t.heroEyebrow || 'Subha Vivaha Mahotsavam'}
          </p>
          <h1 className="gold-foil mt-1 font-serif text-[clamp(1.95rem,7.8vw,2.55rem)] font-semibold leading-tight tracking-wide">
            {side === 'bride' ? (
              <>
                {t.bshort} <span className="italic font-normal">&amp;</span> {t.gshort}
              </>
            ) : (
              <>
                {t.gshort} <span className="italic font-normal">&amp;</span> {t.bshort}
              </>
            )}
          </h1>
          {/* Telugu calligraphy names */}
          <p
            lang="te"
            className="gold-foil font-telugu-callig mt-1 text-[clamp(1.5rem,6.4vw,1.9rem)] leading-snug"
          >
            {side === 'bride' ? 'శాలిని ❤ పవన్ కృష్ణ' : 'పవన్ కృష్ణ ❤ శాలిని'}
          </p>
        </motion.div>

        {/* Countdown OR Wedding Day Live Mode */}
        <motion.div
          {...(unveiled ? fadeUp(0.4) : {})}
          className="mt-4 w-full max-w-[340px]"
        >
          {showLiveMode ? (
            <div className="rounded-3xl border border-[#D4AF5A] bg-theme-card/95 p-4 text-center shadow-[0_18px_45px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/10">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF5A]/60 bg-theme-outer/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F7E7B7]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span>{t.liveHappening}</span>
              </div>

              <div className="mt-3 space-y-2 text-left">
                <div
                  className={`rounded-2xl border p-2.5 ${
                    activeDay === 1
                      ? 'border-[#D4AF5A] bg-theme-elevated/85'
                      : 'border-[#D4AF5A]/30 bg-theme-surface/80'
                  }`}
                >
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    25 Feb 2027 · {t.liveDay1Title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#FBF7EE]/90">{t.liveDay1Desc}</p>
                </div>

                <div
                  className={`rounded-2xl border p-2.5 ${
                    activeDay === 2
                      ? 'border-[#D4AF5A] bg-theme-elevated/85'
                      : 'border-[#D4AF5A]/30 bg-theme-surface/80'
                  }`}
                >
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#D4AF5A]">
                    26 Feb 2027 · {t.liveDay2Title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#FBF7EE]/90">{t.liveDay2Desc}</p>
                </div>
              </div>

              <a
                href={WEDDING_CONFIG.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shimmer mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7E7B7]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{t.liveNavigate}</span>
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {[
                { val: timeLeft.d, label: t.days },
                { val: pad(timeLeft.h), label: t.hrs },
                { val: pad(timeLeft.m), label: t.min },
                { val: pad(timeLeft.s), label: t.sec },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col items-center rounded-2xl border border-[#D4AF5A]/50 bg-theme-card/90 px-1 py-2.5 shadow-lg ring-1 ring-inset ring-white/10 backdrop-blur-md"
                >
                  <span className="gold-foil font-serif text-2xl font-bold leading-none">
                    {item.val}
                  </span>
                  <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#EBD399]/90">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Real Canvas Gold-Foil Scratch Card to Reveal Wedding Dates */}
        <motion.div
          {...(unveiled ? fadeUp(0.5) : {})}
          className="mt-4 flex w-full justify-center"
        >
          <GoldDateScratchReveal t={t} onRevealSound={onRevealSound} />
        </motion.div>

        {/* Calendar & Live Mode Controls (brought directly onto the First Screen) */}
        <motion.div
          {...(unveiled ? fadeUp(0.6) : {})}
          className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
        >
          <button
            type="button"
            onClick={() => {
              onActionSound?.();
              downloadWeddingICS({
                reception: WEDDING_CONFIG.reception,
                start: WEDDING_CONFIG.start,
                address: WEDDING_CONFIG.address,
              });
              onToast?.(t.calAdded);
            }}
            className="btn-shimmer inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F7E7B7] shadow-lg transition hover:brightness-110 active:scale-95"
          >
            <CalendarPlus className="h-3.5 w-3.5 text-[#F7E7B7]" />
            <span>{t.cal}</span>
          </button>

          {!isActualWeddingDay && (
            <button
              type="button"
              onClick={() => {
                onActionSound?.();
                setPreviewLive((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/45 bg-theme-card/90 px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EBD399] transition hover:border-[#D4AF5A] active:scale-95"
            >
              <Radio className="h-3 w-3 text-[#D4AF5A]" />
              <span>{previewLive ? t.livePreviewOff : t.livePreviewOn}</span>
            </button>
          )}
        </motion.div>

        {/* Scroll Prompt */}
        <motion.a
          href="#patrika"
          initial={{ opacity: 0 }}
          animate={unveiled ? { opacity: 1 } : {}}
          transition={{ delay: 0.78, duration: 0.6 }}
          className="mt-5 flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.22em] text-[#D4AF5A]/90"
        >
          <span>{t.scrollDown}</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
}
