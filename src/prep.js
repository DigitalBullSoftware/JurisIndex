/** Preparação de audiência: prazos, documentos recentes, passagens por categoria e decisões de uma coleção, em PDF ou Word. */
import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Footer, PageNumber } from 'docx';
import * as store from './db.js';
import { buildSummary } from './summary.js';
import { strings } from './docstr.js';

export const CATS = { amarelo: 'Facto', verde: 'Direito', azul: 'Citação', rosa: 'A contestar' };
const CAT_RGB = { amarelo: '8a6d00', verde: '1f7a3a', azul: '1f5fae', rosa: 'a8265f' };

/** Os dados da página «Preparar audiência». `cats`: categorias a incluir (por omissão, todas). */
export function buildPrep(id, { notes = false, cats } = {}) {
  const s = buildSummary(id, { notes });
  if (!s) return null;
  const today = new Date().toISOString().slice(0, 10);
  const set = new Set((cats || []).filter((c) => CATS[c]));
  if (!set.size) Object.keys(CATS).forEach((c) => set.add(c));
  return {
    ...s, today,
    open: s.deadlines.filter((d) => !d.done).sort((a, b) => a.date.localeCompare(b.date)),
    recent: [...s.docs].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 8),
    excerpts: s.excerpts.filter((e) => set.has(e.color)),
    cats: [...set],
    decisions: store.listDecisions({ collection: id }),
  };
}
const dline = (d, today, S) => `${S.date(d.date)}  ·  ${d.title} (${S.voc(d.kind)}${d.docTitle ? ` · ${d.docTitle}` : ''})${d.date < today ? S.overdue : ''}`;
const tline = (t, S) => `${S.date(t.date)}  ·  ${S.voc(t.kind)}: ${t.title}${t.detail ? ` (${S.vocs(t.detail)})` : ''}`;
const dmeta = (d, S) => [d.nature && S.voc(d.nature), d.tribunal, d.date && S.date(d.date)].filter(Boolean).join(' · ');
const byCat = (p) => Object.keys(CATS).filter((c) => p.cats.includes(c)).map((c) => [c, p.excerpts.filter((e) => e.color === c)]).filter(([, xs]) => xs.length);

export function prepPdf(p, lang = 'pt') {
  const S = strings(lang);
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 56, bufferPages: true, info: { Title: `${S.hearing}: ${p.collection.name}`, Author: 'JurisIndex' } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c)); doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject);
    const h1 = (t) => { doc.moveDown(0.9).font('Helvetica-Bold').fontSize(14).fillColor('#22324d').text(t).moveDown(0.3).fillColor('#000'); };
    const para = (t, o = {}) => doc.font(o.bold ? 'Helvetica-Bold' : o.italic ? 'Helvetica-Oblique' : 'Helvetica').fontSize(o.size || 10.5).fillColor(o.color || '#000').text(t, o.opts);
    const none = (t) => para(t, { italic: true, color: '#555' });

    doc.font('Helvetica-Bold').fontSize(22).fillColor('#22324d').text(`${S.hearing}: ${p.collection.name}`);
    if (p.collection.description) para(p.collection.description, { size: 11, color: '#333' });
    para(S.preparedOn(S.date(p.today), p.docs.length), { color: '#555', size: 10 });

    h1(S.openDeadlines);
    if (!p.open.length) none(S.noOpen);
    for (const d of p.open) para(dline(d, p.today, S), { bold: d.date < p.today, color: d.date < p.today ? '#9b1c1c' : '#000' });

    h1(S.caseTimeline);
    if (!p.timeline.length) none(S.noDated);
    for (const t of p.timeline) { const late = t.date < p.today && t.detail === 'por cumprir'; para(tline(t, S), { bold: late, color: late ? '#9b1c1c' : '#000' }); }
    if (p.undated) para(S.undated(p.undated), { italic: true, color: '#555', size: 9.5 });

    h1(S.recent);
    if (!p.recent.length) none(S.noRecentDocs);
    p.recent.forEach((d, i) => { para(`${i + 1}. ${d.title}`, { bold: true }); para(dmeta(d, S) || S.noMore, { size: 9.5, color: '#444', opts: { indent: 14 } }); });

    h1(S.marked);
    const groups = byCat(p);
    if (!groups.length) none(S.noMarked);
    for (const [c, xs] of groups) {
      doc.moveDown(0.3); para(S.cats[c], { bold: true, color: '#' + CAT_RGB[c], size: 11.5 });
      for (const e of xs) {
        para(`«${e.quote}»`, { italic: true, opts: { indent: 8 } });
        para(`${e.doc}${e.page ? `, ${S.page(e.page)}` : ''}${e.note ? ` — ${e.note}` : ''}`, { size: 9.5, color: '#444', opts: { indent: 14 } });
        doc.moveDown(0.3);
      }
    }

    if (p.decisions.length) {
      h1(S.decisions);
      for (const d of p.decisions) {
        para(`${d.title}${d.tribunal ? ` · ${d.tribunal}` : ''}${d.date ? ` · ${S.date(d.date)}` : ''}`, { bold: true });
        para(`${d.outcome ? S.voc(d.outcome) + '. ' : ''}${d.question || ''}`, { size: 10, opts: { indent: 14 } });
        doc.moveDown(0.2);
      }
    }
    if (p.cited.length) { h1(S.topProvisions); para(p.cited.slice(0, 12).map((c) => `${c.label} (${c.n})`).join(' · ')); }
    if (p.includeNotes) { h1(S.privateNotes); if (!p.notes.length) none(S.noNotes); for (const n of p.notes) para(`${n.doc}${n.page ? `, ${S.page(n.page)}` : ''}: ${n.text}`); }

    doc.moveDown(1.2); para(S.prepNote, { italic: true, color: '#555', size: 9 });
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      doc.font('Helvetica').fontSize(9).fillColor('#777').text(S.pageOf(i + 1, range.count), 56, doc.page.height - 40, { align: 'center', width: doc.page.width - 112, lineBreak: false });
    }
    doc.end();
  });
}

const run = (text, o = {}) => new TextRun({ text, font: 'Calibri', size: o.size || 22, bold: o.bold, italics: o.italics, color: o.color });
const para = (text, o = {}) => new Paragraph({ children: [run(text, o)], spacing: { after: o.after ?? 100 }, indent: o.indent ? { left: o.indent } : undefined });
const head = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, font: 'Calibri', bold: true, size: 28, color: '22324D' })], spacing: { before: 320, after: 120 } });

export async function prepDocx(p, lang = 'pt') {
  const S = strings(lang);
  const none = (t) => para(t, { italics: true });
  const kids = [
    new Paragraph({ children: [new TextRun({ text: `${S.hearing}: ${p.collection.name}`, font: 'Calibri', bold: true, size: 44, color: '22324D' })], spacing: { after: 80 } }),
    ...(p.collection.description ? [para(p.collection.description, { size: 24 })] : []),
    para(S.preparedOn(S.date(p.today), p.docs.length), { color: '555555', size: 20 }),
    head(S.openDeadlines),
    ...(p.open.length ? p.open.map((d) => para(dline(d, p.today, S), { bold: d.date < p.today, color: d.date < p.today ? '9B1C1C' : undefined })) : [none(S.noOpen)]),
    head(S.caseTimeline),
    ...(p.timeline.length ? p.timeline.map((t) => { const late = t.date < p.today && t.detail === 'por cumprir'; return para(tline(t, S), { color: late ? '9B1C1C' : undefined, bold: late }); }) : [none(S.noDated)]),
    ...(p.undated ? [para(S.undated(p.undated), { italics: true, color: '555555', size: 19 })] : []),
    head(S.recent),
    ...(p.recent.length ? p.recent.flatMap((d, i) => [para(`${i + 1}. ${d.title}`, { bold: true, after: 20 }), para(dmeta(d, S) || S.noMore, { size: 20, color: '444444', indent: 280 })]) : [none(S.noRecentDocs)]),
    head(S.marked),
    ...(byCat(p).length ? byCat(p).flatMap(([c, xs]) => [para(S.cats[c], { bold: true, color: CAT_RGB[c].toUpperCase(), size: 24, after: 60 }),
      ...xs.flatMap((e) => [para(`«${e.quote}»`, { italics: true, after: 40, indent: 140 }), para(`${e.doc}${e.page ? `, ${S.page(e.page)}` : ''}${e.note ? ` — ${e.note}` : ''}`, { size: 20, color: '444444', indent: 280, after: 160 })])]) : [none(S.noMarked)]),
    ...(p.decisions.length ? [head(S.decisions), ...p.decisions.flatMap((d) => [para(`${d.title}${d.tribunal ? ` · ${d.tribunal}` : ''}${d.date ? ` · ${S.date(d.date)}` : ''}`, { bold: true, after: 20 }), para(`${d.outcome ? S.voc(d.outcome) + '. ' : ''}${d.question || ''}`, { size: 20, indent: 280 })])] : []),
    ...(p.cited.length ? [head(S.topProvisions), para(p.cited.slice(0, 12).map((c) => `${c.label} (${c.n})`).join(' · '))] : []),
    ...(p.includeNotes ? [head(S.privateNotes), ...(p.notes.length ? p.notes.map((n) => para(`${n.doc}${n.page ? `, ${S.page(n.page)}` : ''}: ${n.text}`)) : [none(S.noNotes)])] : []),
    para(S.prepNote, { italics: true, color: '555555', size: 18, after: 0 }),
  ];
  const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [S.pageWord, PageNumber.CURRENT, S.ofWord, PageNumber.TOTAL_PAGES], font: 'Calibri', size: 18, color: '777777' })] })] });
  return Packer.toBuffer(new Document({ creator: 'JurisIndex', title: `${S.hearing}: ${p.collection.name}`, sections: [{ footers: { default: footer }, children: kids }] }));
}
