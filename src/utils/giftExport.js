/**
 * Chadivimpulu exports for Family Admin: a coloured Excel (.xlsx) workbook and a designed PDF report.
 * Both libraries are loaded only when a button is tapped, so guests never download them.
 */

const MAROON = '#5A0E17';
const GOLD = '#F7E7B7';
const STATUS_FILL = {
  Received: '#D9F2E3',
  'Paid (guest confirmed)': '#FFF0C2',
  Initiated: '#EFEFEF',
  'Not received': '#F3E3E3',
  Duplicate: '#FAD4D4',
  Cancelled: '#F5F5F5',
};
const STATUS_LABEL = {
  'Paid (guest confirmed)': 'To verify',
  Initiated: 'Started',
};

const num = (v) => Number(String(v ?? '').replace(/[^\d.]/g, '')) || 0;
const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
};

export function giftTotals(gifts) {
  const t = {
    groom: { received: 0, verify: 0, count: 0 },
    bride: { received: 0, verify: 0, count: 0 },
  };
  gifts.forEach((g) => {
    const k = g.Side === 'Bride' ? 'bride' : 'groom';
    if (g.Status === 'Received') {
      t[k].received += num(g.Amount);
      t[k].count += 1;
    }
    if (g.Status === 'Paid (guest confirmed)') t[k].verify += num(g.Amount);
  });
  return t;
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ------------------------------ Excel ------------------------------ */

export async function exportGiftsExcel(gifts, { title = 'All gifts', dupes = {} } = {}) {
  const { default: writeExcelFile } = await import('write-excel-file/universal-single-thread');
  const head = (value) => ({ value, fontWeight: 'bold', color: GOLD, backgroundColor: MAROON, align: 'center', wrap: true });
  const money = '[$₹-4009]#,##0';

  const t = giftTotals(gifts);
  const summary = [
    [{ value: 'Pavan Krishna & Shalini · Chadivimpulu', fontWeight: 'bold', color: GOLD, backgroundColor: MAROON, columnSpan: 3 }, null, null],
    [{ value: `${title} · exported ${new Date().toLocaleString('en-IN')}`, color: '#8A6A2E', columnSpan: 3 }, null, null],
    [null, null, null],
    [head(''), head('Groom side · Gaddam'), head('Bride side · Bandaru')],
    [
      { value: 'Received', fontWeight: 'bold' },
      { value: t.groom.received, format: money, color: '#1E6B3F', fontWeight: 'bold' },
      { value: t.bride.received, format: money, color: '#1E6B3F', fontWeight: 'bold' },
    ],
    [
      { value: 'To verify (guest says paid)', fontWeight: 'bold' },
      { value: t.groom.verify, format: money, color: '#8A5A00' },
      { value: t.bride.verify, format: money, color: '#8A5A00' },
    ],
    [{ value: 'Gifts received (count)', fontWeight: 'bold' }, t.groom.count, t.bride.count],
    [
      { value: 'Grand total received', fontWeight: 'bold', backgroundColor: '#FFF4DC' },
      { value: t.groom.received + t.bride.received, format: money, fontWeight: 'bold', backgroundColor: '#FFF4DC', columnSpan: 2 },
      null,
    ],
  ];

  const cols = ['Reference', 'Created', 'Side', 'Name', 'Mobile', 'Email', 'Amount', 'Status', 'UTR / Txn ID', 'Paid Marked At', 'Received At', 'Thanked', 'Message', 'Duplicate check'];
  const rows = [cols.map(head)];
  gifts.forEach((g) => {
    const dup = dupes[g.Reference] || g.Flag || '';
    const fill = dup ? '#FAD4D4' : STATUS_FILL[g.Status] || undefined;
    const c = (value, extra = {}) => ({ value: value === '' || value == null ? null : value, backgroundColor: fill, ...extra });
    rows.push([
      c(g.Reference, { fontWeight: 'bold' }),
      c(g.Created),
      c(g.Side),
      c(g.Name),
      c(g.Mobile ? String(g.Mobile) : ''),
      c(g.Email),
      c(num(g.Amount) || null, { format: money, type: Number }),
      c(STATUS_LABEL[g.Status] || g.Status, { fontWeight: 'bold' }),
      c(g['UTR / Txn ID'] ? String(g['UTR / Txn ID']) : ''),
      c(g['Paid Marked At']),
      c(g['Received At']),
      c(g.Thanked),
      c(g.Message, { wrap: true }),
      c(dup, dup ? { color: '#9B1C1C', fontWeight: 'bold' } : {}),
    ]);
  });

  const blob = await writeExcelFile([
    { sheet: 'Summary', data: summary, columns: [{ width: 30 }, { width: 24 }, { width: 24 }] },
    {
      sheet: 'Gifts',
      data: rows,
      stickyRowsCount: 1,
      columns: [12, 19, 8, 22, 14, 26, 11, 13, 15, 19, 19, 20, 34, 30].map((width) => ({ width })),
    },
  ]).toBlob();
  download(blob, `Chadivimpulu_${stamp()}.xlsx`);
}

/* ------------------------------- PDF ------------------------------- */

export async function exportGiftsPdf(gifts, { title = 'All gifts', dupes = {} } = {}) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  // Built-in PDF fonts have no ₹ sign, so amounts use "Rs."
  const rs = (n) => (n ? `Rs. ${Number(n).toLocaleString('en-IN')}` : '-');
  const rs0 = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN')}`;

  // Header band
  doc.setFillColor(59, 9, 21);
  doc.rect(0, 0, W, 78, 'F');
  doc.setFillColor(201, 162, 74);
  doc.rect(0, 78, W, 4, 'F');
  doc.setTextColor(247, 231, 183);
  doc.setFont('times', 'italic');
  doc.setFontSize(24);
  doc.text('Pavan Krishna & Shalini', W / 2, 36, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(233, 196, 106);
  doc.text(`CHADIVIMPULU REPORT  ·  ${title.toUpperCase()}`, W / 2, 56, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Exported ${new Date().toLocaleString('en-IN')}`, W / 2, 69, { align: 'center' });

  // Summary cards
  const t = giftTotals(gifts);
  const cards = [
    ['GROOM SIDE · GADDAM', rs0(t.groom.received), `${t.groom.count} received · ${rs0(t.groom.verify)} to verify`, [201, 162, 74]],
    ['BRIDE SIDE · BANDARU', rs0(t.bride.received), `${t.bride.count} received · ${rs0(t.bride.verify)} to verify`, [229, 138, 168]],
    ['GRAND TOTAL RECEIVED', rs0(t.groom.received + t.bride.received), `${gifts.length} entries in this report`, [30, 107, 63]],
  ];
  const cw = (W - 80 - 24) / 3;
  cards.forEach(([label, big, small, rgb], i) => {
    const x = 40 + i * (cw + 12);
    doc.setFillColor(255, 248, 231);
    doc.setDrawColor(...rgb);
    doc.setLineWidth(1.4);
    doc.roundedRect(x, 96, cw, 62, 8, 8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...rgb);
    doc.text(label, x + cw / 2, 112, { align: 'center' });
    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(90, 14, 23);
    doc.text(big, x + cw / 2, 134, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 90, 50);
    doc.text(small, x + cw / 2, 149, { align: 'center' });
  });

  const fills = {
    Received: [217, 242, 227],
    'Paid (guest confirmed)': [255, 240, 194],
    Initiated: [239, 239, 239],
    'Not received': [243, 227, 227],
    Duplicate: [250, 212, 212],
    Cancelled: [245, 245, 245],
  };
  autoTable(doc, {
    startY: 172,
    margin: { left: 40, right: 40, bottom: 40 },
    head: [['#', 'Reference', 'Date', 'Side', 'Name', 'Mobile', 'Email', 'Amount', 'Status', 'UTR', 'Thanked']],
    body: gifts.map((g, i) => [
      i + 1,
      g.Reference,
      g.Created,
      g.Side,
      g.Name,
      g.Mobile || '-',
      g.Email || '-',
      rs(num(g.Amount)),
      (STATUS_LABEL[g.Status] || g.Status) + (dupes[g.Reference] || g.Flag ? '  (!) duplicate?' : ''),
      g['UTR / Txn ID'] || '-',
      g.Thanked ? 'Yes' : '-',
    ]),
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 4, textColor: [43, 26, 18], lineColor: [230, 211, 163], lineWidth: 0.4 },
    headStyles: { fillColor: [90, 14, 23], textColor: [247, 231, 183], fontStyle: 'bold', halign: 'center' },
    columnStyles: {
      0: { halign: 'center', cellWidth: 22 },
      1: { fontStyle: 'bold', cellWidth: 62 },
      3: { halign: 'center', cellWidth: 40 },
      7: { halign: 'right', fontStyle: 'bold', cellWidth: 62 },
      8: { fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.section !== 'body') return;
      const g = gifts[data.row.index];
      const dup = dupes[g.Reference] || g.Flag;
      data.cell.styles.fillColor = dup ? [250, 212, 212] : fills[g.Status] || [255, 253, 246];
      if (dup && data.column.index === 8) data.cell.styles.textColor = [155, 28, 28];
    },
    didDrawPage: () => {
      const page = doc.internal.getNumberOfPages();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(150, 120, 80);
      doc.text('Gaddam & Bandaru Families  ·  K.V.C Mahal, Madharapakkam  ·  26 Feb 2027', 40, H - 18);
      doc.text(`Page ${page}`, W - 40, H - 18, { align: 'right' });
    },
  });

  if (!gifts.length) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.setTextColor(120, 90, 50);
    doc.text('No gifts in this view yet.', W / 2, 210, { align: 'center' });
  }
  download(doc.output('blob'), `Chadivimpulu_${stamp()}.pdf`);
}
