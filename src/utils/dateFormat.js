import { LANGS } from '../data/translations';

export function formatIST(isoDate, lang, options) {
  const dt = new Date(isoDate);
  const locale = LANGS[lang]?.locale || 'en-IN';
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: 'Asia/Kolkata',
      ...options,
    }).format(dt);
  } catch {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      ...options,
    }).format(dt);
  }
}

export function formatTimeIST(isoDate, lang) {
  return formatIST(isoDate, lang, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function toICSDate(d) {
  return new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
}

export function downloadWeddingICS({ reception, start, address }) {
  const buildEvent = (uid, summary, startIso, hours, location) =>
    `BEGIN:VEVENT\r\nUID:${uid}@pavan-shalini-wedding\r\nDTSTAMP:${toICSDate(
      Date.now()
    )}\r\nDTSTART:${toICSDate(startIso)}\r\nDTEND:${toICSDate(
      new Date(startIso).getTime() + hours * 36e5
    )}\r\nSUMMARY:${summary}\r\nLOCATION:${location.replace(/,/g, '\\,')}\r\nEND:VEVENT\r\n`;

  const ics =
    'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//PavanShaliniWedding//EN\r\n' +
    buildEvent('rc', 'Grand Reception - Pavan Krishna & Shalini', reception, 4, address) +
    buildEvent('ph', 'Wedding (Pheras & Muhurtham) - Pavan Krishna & Shalini', start, 3, address) +
    'END:VCALENDAR';

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Pavan-Shalini-Wedding.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
