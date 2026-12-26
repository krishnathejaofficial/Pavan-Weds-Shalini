import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Languages,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { LANGS } from '../data/translations';
import { WEDDING_CONFIG } from '../data/weddingConfig';
import {
  changeAdminPasswordInSheet,
  deleteWishFromSheet,
  fetchAdminRsvpsFromSheet,
  verifyAdminWithSheet,
} from '../utils/sheetsBackend';
import {
  clearFailedAttempts,
  getLockoutRemainingMs,
  matchesLocalPassword,
  recordFailedAttempt,
  saveLocalPassword,
} from '../utils/adminAuth';
import { inviteIdFor } from '../utils/inviteId';
import { adminRegisterInvites, extrasConfigured } from '../utils/extrasBackend';
import { BulkInvitesTab, GiftsTab, OpenedTab } from './AdminExtras';

const HONORIFIC_CHIPS = ['& Family', 'Garu', 'Garu & Family', 'Uncle & Family', 'Mavaiah & Family'];
const SIDE_OPTIONS = [
  { id: 'groom', label: 'Groom Side · Gaddam' },
  { id: 'bride', label: 'Bride Side · Bandaru' },
];

function buildInviteMessage(name, lang, url, customNote, side = 'both') {
  const cleanName = name.trim() || 'Dear Family';
  const noteBlock = customNote.trim() ? `\n\n💌 ${customNote.trim()}` : '';
  const isBride = side === 'bride';
  const isGroom = side === 'groom';

  if (lang === 'te') {
    const familyIntro = isBride
      ? 'మా బండారు శాలిని రెడ్డి & గద్దం పవన్ కృష్ణ రెడ్డి'
      : 'మా గద్దం పవన్ కృష్ణ రెడ్డి & బండారు శాలిని రెడ్డి';
    const hostLine = isBride
      ? 'బండారు కుటుంబం తరఫున'
      : isGroom
        ? 'గద్దం కుటుంబం తరఫున'
        : 'గద్దం & బండారు కుటుంబాల తరఫున';
    return (
      `🙏 శ్రీ గణేశాయ నమః 🙏\n\n` +
      `ఆత్మీయ ${cleanName} గారికి,\n\n` +
      `${hostLine} ${familyIntro} వివాహ మహోత్సవానికి మీకు హృదయపూర్వక ఆహ్వానం!\n\n` +
      `✨ రిసెప్షన్: గురువారం, 25 ఫిబ్రవరి 2027 · సా. 6:00 గం.\n` +
      `🕉️ శుభ ముహూర్తం: శుక్రవారం, 26 ఫిబ్రవరి 2027 · తె. 3:00 – 4:00 (పుష్కర కాలం)\n` +
      `📍 వేదిక: K.V.C మహల్, మధరపాక్కం` +
      noteBlock +
      `\n\nమీ కోసం ప్రత్యేకంగా తయారు చేసిన ఆహ్వాన పత్రిక ఇక్కడ చూడండి:\n${url}`
    );
  }
  if (lang === 'hi') {
    const hostLine = isBride
      ? 'बंडारू परिवार की ओर से शालिनी एवं पवन कृष्ण'
      : isGroom
        ? 'गड्डम परिवार की ओर से पवन कृष्ण एवं शालिनी'
        : 'गड्डम एवं बंडारू परिवार की ओर से पवन कृष्ण एवं शालिनी';
    return (
      `🙏 श्री गणेशाय नमः 🙏\n\n` +
      `सादर ${cleanName},\n\n` +
      `${hostLine} के शुभ विवाह में आपका हार्दिक स्वागत है!\n\n` +
      `✨ भव्य रिसेप्शन: 25 फरवरी 2027 · शाम 6:00 बजे\n` +
      `🕉️ शुभ मुहूर्त: 26 फरवरी 2027 · प्रातः 3:00 – 4:00 (पुष्कर काल)\n` +
      `📍 स्थल: K.V.C महल, मधरपाक्कम` +
      noteBlock +
      `\n\nआपका व्यक्तिगत आमंत्रण यहाँ देखें:\n${url}`
    );
  }
  if (lang === 'ta') {
    const hostLine = isBride
      ? 'பண்டாரு குடும்பத்தின் சார்பில் ஷாலினி & பவன் கிருஷ்ணா'
      : isGroom
        ? 'கத்தம் குடும்பத்தின் சார்பில் பவன் கிருஷ்ணா & ஷாலினி'
        : 'கத்தம் & பண்டாரு குடும்பங்களின் சார்பில் பவன் கிருஷ்ணா & ஷாலினி';
    return (
      `🙏 ஸ்ரீ கணேசாய நமஹ 🙏\n\n` +
      `அன்புள்ள ${cleanName},\n\n` +
      `${hostLine} திருமண விழாவிற்கு உங்களை அன்புடன் அழைக்கிறோம்!\n\n` +
      `✨ வரவேற்பு: 25 பிப்ரவரி 2027 · மாலை 6:00 மணி\n` +
      `🕉️ சுப முகூர்த்தம்: 26 பிப்ரவரி 2027 · அதிகாலை 3:00 – 4:00 (புஷ்கர காலம்)\n` +
      `📍 இடம்: K.V.C மஹால், மதரபாக்கம்` +
      noteBlock +
      `\n\nஉங்களுக்கான சிறப்பு அழைப்பிதழை இங்கே காண்க:\n${url}`
    );
  }
  const hostLine = isBride
    ? 'the Bandaru family invites you to the wedding of Shalini & Pavan Krishna'
    : isGroom
      ? 'the Gaddam family invites you to the wedding of Pavan Krishna & Shalini'
      : 'the Gaddam & Bandaru families invite you to the wedding of Pavan Krishna & Shalini';
  return (
    `🙏 Sri Ganeshaya Namah 🙏\n\n` +
    `Dear ${cleanName},\n\n` +
    `With immense joy, ${hostLine}!\n\n` +
    `✨ Grand Reception: Thu, 25 Feb 2027 · 6:00 PM onwards\n` +
    `🕉️ Shubha Muhurtham: Fri, 26 Feb 2027 · 3:00 – 4:00 AM (Pushkara Kalam)\n` +
    `📍 Venue: K.V.C Mahal, Madharapakkam` +
    noteBlock +
    `\n\nTap your personalized royal invitation below:\n${url}`
  );
}

export default function AdminPortal({
  open,
  wishes,
  onDeleteWishLocal,
  onRefreshWishes,
  onToast,
  onClose,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [activePassword, setActivePassword] = useState('');
  const [pwdInput, setPwdInput] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [adminTab, setAdminTab] = useState('invites'); // 'invites' | 'moderation' | 'maintenance'

  // Invite Builder State (Default language: English; Default side: Groom Side)
  const [guestInput, setGuestInput] = useState('');
  const [inviteSide, setInviteSide] = useState('groom');
  const [selectedLang, setSelectedLang] = useState('en');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [copiedType, setCopiedType] = useState('');
  const [recentList, setRecentList] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('wed_admin_sent') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  // Moderation & RSVP State
  const [deletingIdx, setDeletingIdx] = useState(null);
  const [confirmDeleteIdx, setConfirmDeleteIdx] = useState(null);
  const [rsvps, setRsvps] = useState(null);
  const [loadingRsvps, setLoadingRsvps] = useState(false);

  // Change Password State
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);

  const baseUrl = `${window.location.origin}${window.location.pathname}`;

  const personalUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (guestInput.trim()) params.set('to', guestInput.trim());
    if (selectedLang) params.set('lang', selectedLang);
    params.set('side', inviteSide);
    // Tracking ID so "Opened" can show when this family opens the invitation
    if (guestInput.trim()) params.set('i', inviteIdFor(guestInput, inviteSide));
    const qs = params.toString();
    return qs ? `${baseUrl}?${qs}` : baseUrl;
  }, [baseUrl, guestInput, selectedLang, inviteSide]);

  const inviteText = useMemo(
    () => buildInviteMessage(guestInput, selectedLang, personalUrl, customNote, inviteSide),
    [guestInput, selectedLang, personalUrl, customNote, inviteSide]
  );

  if (!open) return null;

  const grantAccess = (entered, msg) => {
    clearFailedAttempts();
    // This device belongs to the family: don't count its test opens as guest opens
    try {
      localStorage.setItem('wed_admin_device', '1');
    } catch {}
    setActivePassword(entered);
    setUnlocked(true);
    setPwdInput('');
    onToast?.(msg);
  };

  const denyAccess = () => {
    recordFailedAttempt();
    onToast?.('Incorrect admin password');
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    const entered = pwdInput.trim();
    if (!entered) {
      onToast?.('Enter admin password');
      return;
    }
    const lockMs = getLockoutRemainingMs();
    if (lockMs > 0) {
      onToast?.(`Too many attempts. Try again in ${Math.ceil(lockMs / 1000)}s`);
      return;
    }
    setAuthBusy(true);
    try {
      const res = await verifyAdminWithSheet(entered);
      if (res?.ok && res.valid) {
        grantAccess(entered, 'Admin Console unlocked');
        return;
      }
      if (res?.error === 'Unknown action') {
        // Fallback when Code.gs v1 is still deployed
        if (await matchesLocalPassword(entered)) {
          grantAccess(entered, 'Admin Console unlocked (local mode)');
          return;
        }
      }
      denyAccess();
    } catch {
      // Sheet unreachable: offline fallback (RSVP data still needs the server)
      if (await matchesLocalPassword(entered)) {
        grantAccess(entered, 'Admin Console unlocked (offline mode)');
      } else {
        denyAccess();
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const recordRecent = () => {
    const clean = guestInput.trim();
    if (!clean) return;
    if (extrasConfigured()) {
      adminRegisterInvites(activePassword, [
        { id: inviteIdFor(clean, inviteSide), name: clean, side: inviteSide, lang: selectedLang, phone: phoneInput },
      ]).catch(() => {});
    }
    setRecentList((prev) => {
      const next = [
        { name: clean, lang: selectedLang, side: inviteSide, url: personalUrl },
        ...prev.filter((item) => item.name !== clean),
      ].slice(0, 8);
      try {
        localStorage.setItem('wed_admin_sent', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const copyText = async (text, typeLabel) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {}
      ta.remove();
    }
    setCopiedType(typeLabel);
    setTimeout(() => setCopiedType(''), 1800);
    onToast?.(`${typeLabel} copied!`);
  };

  const formatPhone = () => {
    const digits = phoneInput.replace(/\D/g, '');
    if (!digits) return '';
    return digits.length === 10 ? `91${digits}` : digits;
  };

  const handleSendWhatsApp = () => {
    if (!guestInput.trim()) {
      onToast?.('Enter a guest or family name first');
      return;
    }
    recordRecent();
    const target = formatPhone();
    window.open(
      `https://wa.me/${target}?text=${encodeURIComponent(inviteText)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleSendSms = () => {
    if (!guestInput.trim()) {
      onToast?.('Enter a guest or family name first');
      return;
    }
    recordRecent();
    const digits = phoneInput.replace(/\D/g, '');
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const sep = isIOS ? '&' : '?';
    const recipient = digits ? digits : '';
    window.location.href = `sms:${recipient}${sep}body=${encodeURIComponent(inviteText)}`;
  };

  const handleSendEmail = () => {
    if (!guestInput.trim()) {
      onToast?.('Enter a guest or family name first');
      return;
    }
    recordRecent();
    const subject = `Wedding Invitation — Pavan Krishna & Shalini (For ${guestInput.trim()})`;
    const to = emailInput.trim();
    window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(inviteText)}`;
  };

  const handleDeleteWish = async (wish, idx) => {
    setDeletingIdx(idx);
    try {
      const res = await deleteWishFromSheet({
        password: activePassword,
        row: wish.row,
        name: wish.name,
        message: wish.message,
      });
      if (res?.ok) {
        onDeleteWishLocal?.(idx);
        setConfirmDeleteIdx(null);
        onToast?.('Blessing deleted from Live Wall & Google Sheet');
      } else if (res?.error === 'Unknown action') {
        onToast?.('Update Code.gs v2 in Apps Script to enable remote row deletion');
      } else {
        onToast?.(res?.error || 'Could not delete blessing');
      }
    } catch {
      onToast?.('Network error deleting blessing — try again');
    } finally {
      setDeletingIdx(null);
    }
  };

  const handleLoadRsvps = async () => {
    setLoadingRsvps(true);
    try {
      const res = await fetchAdminRsvpsFromSheet(activePassword);
      if (res?.ok) {
        setRsvps(res.rsvps || []);
      } else if (res?.error === 'Unknown action') {
        onToast?.('Deploy Code.gs v2 in Apps Script to inspect RSVPs inside the app');
      } else {
        onToast?.(res?.error || 'Could not fetch RSVPs');
      }
    } catch {
      onToast?.('Failed to fetch RSVPs');
    } finally {
      setLoadingRsvps(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!newPwd.trim() || newPwd.trim().length < 4) {
      onToast?.('New password must be at least 4 characters');
      return;
    }
    if (newPwd !== confirmPwd) {
      onToast?.('New password and confirmation do not match');
      return;
    }
    if (oldPwd !== activePassword) {
      onToast?.('Current password is incorrect');
      return;
    }
    setPwdBusy(true);
    try {
      const res = await changeAdminPasswordInSheet({
        currentPassword: oldPwd,
        newPassword: newPwd.trim(),
      });
      await saveLocalPassword(newPwd.trim());
      setActivePassword(newPwd.trim());
      setOldPwd('');
      setNewPwd('');
      setConfirmPwd('');
      if (res?.ok) {
        onToast?.('Admin password updated on Google Sheet & this device');
      } else {
        onToast?.('Password updated locally (deploy Code.gs v2 to sync across devices)');
      }
    } catch {
      await saveLocalPassword(newPwd.trim());
      setActivePassword(newPwd.trim());
      onToast?.('Password updated locally on this device');
    } finally {
      setPwdBusy(false);
    }
  };

  const totalGuests = Array.isArray(rsvps)
    ? rsvps.reduce((sum, item) => sum + (Number(item.guests) || 1), 0)
    : 0;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/80 px-3 py-6 backdrop-blur-md">
      <div className="relative w-full max-w-[420px] rounded-3xl border-2 border-[#D4AF5A] bg-theme-surface/98 p-5 text-[#FBF7EE] shadow-[0_28px_80px_rgba(0,0,0,0.9)] ring-1 ring-inset ring-white/15">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#D4AF5A]/30 pb-3.5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#D4AF5A]">
              <Crown className="h-3.5 w-3.5" />
              <span>Family Admin Console</span>
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-[#FFF3C4]">
              Pavan &amp; Shalini · Management
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin Portal"
            className="rounded-full border border-[#D4AF5A]/45 p-1.5 text-[#EBD399] transition hover:bg-[#D4AF5A]/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!unlocked ? (
          /* LOCKED VIEW */
          <form onSubmit={handleUnlock} className="mt-5 space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF5A]/60 bg-theme-deep text-[#F7E7B7] shadow-lg">
              <Lock className="h-6 w-6 text-[#D4AF5A]" />
            </div>

            <div className="text-center">
              <p className="text-xs font-medium text-[#FFF3C4]">
                Enter Family Admin Password to unlock invites, live blessings moderation &amp; settings
              </p>
            </div>

            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={pwdInput}
                onChange={(e) => setPwdInput(e.target.value)}
                placeholder="Enter password"
                autoFocus
                className="w-full rounded-2xl border border-[#D4AF5A]/50 bg-theme-deep/90 px-4 py-3 pr-11 text-sm text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D4AF5A]"
                aria-label="Toggle password visibility"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFF3C4] shadow-lg transition hover:brightness-110 disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{authBusy ? 'Verifying…' : 'Unlock Admin Portal'}</span>
            </button>
          </form>
        ) : (
          /* UNLOCKED ADMIN TABS */
          <div className="mt-4">
            {/* Navigation Tabs */}
            <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 p-1">
              {[
                { id: 'invites', label: 'Send Invites' },
                { id: 'bulk', label: 'Bulk Links' },
                { id: 'opened', label: 'Opened' },
                { id: 'gifts', label: 'Gifts' },
                { id: 'moderation', label: `Wishes (${wishes.length})` },
                { id: 'maintenance', label: 'Maintain' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAdminTab(item.id)}
                  className={`rounded-xl py-2 text-[10.5px] font-semibold transition ${
                    adminTab === item.id
                      ? 'bg-gradient-to-r from-[#D4AF5A] to-[#F7E7B7] text-theme-surface shadow'
                      : 'text-[#EBD399]/80 hover:text-[#FFF3C4]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {adminTab === 'bulk' && (
              <BulkInvitesTab password={activePassword} baseUrl={baseUrl} buildMessage={buildInviteMessage} onToast={onToast} />
            )}
            {adminTab === 'opened' && (
              <OpenedTab password={activePassword} baseUrl={baseUrl} buildMessage={buildInviteMessage} onToast={onToast} />
            )}
            {adminTab === 'gifts' && <GiftsTab password={activePassword} onToast={onToast} />}

            {/* TAB 1: SEND PERSONALIZED INVITES */}
            {adminTab === 'invites' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Guest / Family Name *</span>
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={guestInput}
                    onChange={(e) => setGuestInput(e.target.value)}
                    placeholder="e.g. Suresh Uncle & Family"
                    className="w-full rounded-2xl border border-[#D4AF5A]/45 bg-theme-deep/90 px-3.5 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/45 outline-none focus:border-[#D4AF5A]"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {HONORIFIC_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() =>
                          setGuestInput((prev) => {
                            const clean = prev.trim();
                            if (!clean) return chip;
                            return clean.includes(chip) ? clean : `${clean} ${chip}`.slice(0, 40);
                          })
                        }
                        className="rounded-full border border-[#D4AF5A]/30 bg-theme-deep/80 px-2 py-0.5 text-[9.5px] text-[#EBD399] hover:border-[#D4AF5A]"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Invitation Family Side Selector */}
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                    <Users className="h-3.5 w-3.5" />
                    <span>Invitation Side</span>
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SIDE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setInviteSide(opt.id)}
                        className={`rounded-xl border py-2 text-[10.5px] font-semibold transition ${
                          inviteSide === opt.id
                            ? 'border-[#D4AF5A] bg-[#D4AF5A] text-theme-surface shadow'
                            : 'border-[#D4AF5A]/30 bg-theme-deep/85 text-[#EBD399]/80'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Language Selector (English default) */}
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                    <Languages className="h-3.5 w-3.5" />
                    <span>Invite Language (Default: English)</span>
                  </label>
                  <div className="grid grid-cols-5 gap-1">
                    {Object.entries(LANGS).map(([code, meta]) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedLang(code)}
                        className={`rounded-xl border py-1.5 text-[10px] font-semibold transition ${
                          selectedLang === code
                            ? 'border-[#D4AF5A] bg-[#D4AF5A] text-theme-surface shadow'
                            : 'border-[#D4AF5A]/30 bg-theme-deep/85 text-[#EBD399]/80'
                        }`}
                      >
                        {meta.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#D4AF5A]">
                      <Phone className="h-3 w-3" />
                      <span>Phone (WhatsApp/SMS)</span>
                    </label>
                    <input
                      type="tel"
                      maxLength={16}
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3 py-1.5 text-xs text-[#FBF7EE] placeholder-[#EBD399]/40 outline-none focus:border-[#D4AF5A]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#D4AF5A]">
                      <Mail className="h-3 w-3" />
                      <span>Email (Optional)</span>
                    </label>
                    <input
                      type="email"
                      maxLength={80}
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="guest@gmail.com"
                      className="w-full rounded-xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3 py-1.5 text-xs text-[#FBF7EE] placeholder-[#EBD399]/40 outline-none focus:border-[#D4AF5A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#D4AF5A]">
                    Personal Note (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="e.g. Please join us a day early!"
                    className="w-full rounded-xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3 py-1.5 text-xs text-[#FBF7EE] placeholder-[#EBD399]/40 outline-none focus:border-[#D4AF5A]"
                  />
                </div>

                <div className="rounded-2xl border border-[#D4AF5A]/35 bg-theme-deep/90 p-2.5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                    Personal Invite URL
                  </p>
                  <p className="mt-0.5 break-all font-mono text-[10px] text-[#FFF3C4]">
                    {personalUrl}
                  </p>
                </div>

                {/* Direct Send Channels: WhatsApp, SMS, Email */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleSendWhatsApp}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-400/70 bg-emerald-700/90 py-2.5 text-[10.5px] font-semibold text-white shadow transition hover:brightness-110 active:scale-95"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendSms}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-sky-400/70 bg-sky-800/85 py-2.5 text-[10.5px] font-semibold text-white shadow transition hover:brightness-110 active:scale-95"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>SMS</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendEmail}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-amber-400/70 bg-amber-800/85 py-2.5 text-[10.5px] font-semibold text-white shadow transition hover:brightness-110 active:scale-95"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Email</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      recordRecent();
                      copyText(personalUrl, 'Invite Link');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A]/50 bg-theme-deep/85 py-2 text-[10px] font-semibold text-[#FFF3C4]"
                  >
                    {copiedType === 'Invite Link' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#D4AF5A]" />
                    )}
                    <span>Copy Link</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      recordRecent();
                      copyText(inviteText, 'Full Message');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A]/50 bg-theme-deep/85 py-2 text-[10px] font-semibold text-[#FFF3C4]"
                  >
                    {copiedType === 'Full Message' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[#D4AF5A]" />
                    )}
                    <span>Copy Message</span>
                  </button>
                </div>

                <a
                  href={personalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={recordRecent}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A]/35 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#EBD399] hover:bg-[#D4AF5A]/15"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#D4AF5A]" />
                  <span>Preview Invite as {guestInput.trim() || 'Guest'}</span>
                </a>

                {recentList.length > 0 && (
                  <div className="border-t border-[#D4AF5A]/25 pt-2.5">
                    <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                      Recent Links ({recentList.length})
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {recentList.map((item) => (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => {
                            setGuestInput(item.name);
                            setSelectedLang(item.lang || 'en');
                            setInviteSide(item.side === 'bride' ? 'bride' : 'groom');
                          }}
                          className="rounded-full border border-[#D4AF5A]/30 bg-theme-deep/80 px-2.5 py-0.5 text-[9.5px] text-[#F7E7B7]"
                        >
                          {item.name} ({LANGS[item.lang]?.short || item.lang})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: LIVE BLESSINGS MODERATION & GOOGLE SHEET LINK */}
            {adminTab === 'moderation' && (
              <div className="space-y-3">
                <a
                  href={WEDDING_CONFIG.googleSheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-shimmer flex items-center justify-between rounded-2xl border border-[#D4AF5A]/70 bg-theme-elevated/90 px-4 py-3 text-xs font-semibold text-[#FFF3C4] shadow"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
                    <span>Open Wedding Google Sheet</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#D4AF5A]" />
                </a>

                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                    Manage Live Ashirvadam Blessings
                  </p>
                  <button
                    type="button"
                    onClick={onRefreshWishes}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D4AF5A]/40 px-2.5 py-1 text-[9.5px] text-[#F7E7B7]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Refresh</span>
                  </button>
                </div>

                {wishes.length === 0 ? (
                  <p className="rounded-2xl border border-[#D4AF5A]/25 bg-theme-deep/80 p-4 text-center text-xs text-[#EBD399]/80">
                    No blessings currently on the live wall.
                  </p>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1 no-scrollbar">
                    {wishes.map((w, idx) => (
                      <div
                        key={`${w.name}-${idx}`}
                        className="flex items-start justify-between gap-2 rounded-2xl border border-[#D4AF5A]/30 bg-theme-deep/90 p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs italic text-[#FFF3C4]">“{w.message}”</p>
                          <p className="mt-1 text-[10px] font-semibold text-[#D4AF5A]">
                            — {w.name}
                            {w.city ? ` · ${w.city}` : ''}
                          </p>
                        </div>

                        {confirmDeleteIdx === idx ? (
                          <div className="flex shrink-0 flex-col gap-1">
                            <button
                              type="button"
                              disabled={deletingIdx === idx}
                              onClick={() => handleDeleteWish(w, idx)}
                              className="rounded-full bg-rose-600 px-2.5 py-1 text-[9.5px] font-bold text-white"
                            >
                              {deletingIdx === idx ? '…' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteIdx(null)}
                              className="rounded-full border border-[#D4AF5A]/35 px-2.5 py-0.5 text-[9.5px] text-[#EBD399]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteIdx(idx)}
                            className="shrink-0 rounded-full border border-rose-400/45 bg-rose-950/50 p-1.5 text-rose-300 transition hover:bg-rose-900/70"
                            title="Delete blessing"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: MAINTENANCE, RSVP INSPECTOR & CHANGE PASSWORD */}
            {adminTab === 'maintenance' && (
              <div className="space-y-4">
                {/* Google Sheet Quick Access + RSVP Fetch */}
                <div className="rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/85 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                      <Users className="h-3.5 w-3.5" />
                      <span>RSVP Guest Tracker</span>
                    </p>
                    <a
                      href={WEDDING_CONFIG.googleSheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] text-[#FFF3C4] underline"
                    >
                      <span>Open Sheet</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={handleLoadRsvps}
                    disabled={loadingRsvps}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A]/55 bg-theme-surface py-2 text-[10.5px] font-semibold text-[#FFF3C4]"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingRsvps ? 'animate-spin' : ''}`} />
                    <span>{loadingRsvps ? 'Loading RSVPs…' : 'Load Live RSVPs from Sheet'}</span>
                  </button>

                  {Array.isArray(rsvps) && (
                    <div className="space-y-2 pt-1">
                      <p className="text-center text-[11px] font-semibold text-emerald-300">
                        {rsvps.length} Families Confirmed · {totalGuests} Total Guests
                      </p>
                      <div className="max-h-36 space-y-1.5 overflow-y-auto no-scrollbar">
                        {rsvps.map((r, i) => (
                          <div
                            key={`${r.name}-${i}`}
                            className="rounded-xl border border-[#D4AF5A]/25 bg-theme-card/80 px-2.5 py-2 text-[10px]"
                          >
                            <div className="flex justify-between font-semibold text-[#FFF3C4]">
                              <span>{r.name} ({r.guests})</span>
                              <span className="text-[#D4AF5A]">{r.events}</span>
                            </div>
                            {(r.phone || r.stayHelp || r.songRequest) && (
                              <p className="mt-0.5 text-[#EBD399]/80">
                                {r.phone ? `📞 ${r.phone} · ` : ''}
                                {r.stayHelp !== 'Not Needed' ? `🏨 ${r.stayHelp} · ` : ''}
                                {r.songRequest ? `🎵 ${r.songRequest}` : ''}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Change Admin Password */}
                <form
                  onSubmit={handleChangePassword}
                  className="rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/85 p-3.5 space-y-2.5"
                >
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4AF5A]">
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Change Admin Password</span>
                  </p>

                  <input
                    type="password"
                    required
                    value={oldPwd}
                    onChange={(e) => setOldPwd(e.target.value)}
                    placeholder="Current Password"
                    className="w-full rounded-xl border border-[#D4AF5A]/35 bg-theme-card px-3 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/40 outline-none focus:border-[#D4AF5A]"
                  />
                  <input
                    type="password"
                    required
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="New Password (min 4 chars)"
                    className="w-full rounded-xl border border-[#D4AF5A]/35 bg-theme-card px-3 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/40 outline-none focus:border-[#D4AF5A]"
                  />
                  <input
                    type="password"
                    required
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Confirm New Password"
                    className="w-full rounded-xl border border-[#D4AF5A]/35 bg-theme-card px-3 py-2 text-xs text-[#FBF7EE] placeholder-[#EBD399]/40 outline-none focus:border-[#D4AF5A]"
                  />

                  <button
                    type="submit"
                    disabled={pwdBusy}
                    className="btn-shimmer inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF5A] bg-gradient-to-r from-theme-elevated via-theme-accent to-theme-elevated py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#FFF3C4]"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>{pwdBusy ? 'Updating…' : 'Update Password'}</span>
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setUnlocked(false);
                    setActivePassword('');
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-rose-400/40 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-rose-300 hover:bg-rose-950/40"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Lock Admin Session</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
