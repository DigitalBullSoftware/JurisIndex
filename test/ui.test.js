/**
 * Testes automáticos da interface: abre cada página num browser real, verifica que não há erros
 * e corre o axe-core (acessibilidade). Se não houver Edge ou Chrome instalados, os testes são ignorados.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import PDFDocument from 'pdfkit';

process.env.JURIS_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'juris-ui-'));
const DATA = process.env.JURIS_DATA;
const require = createRequire(import.meta.url);

const BROWSERS = [
  process.env.JURIS_BROWSER,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);
const exe = BROWSERS.find((p) => fs.existsSync(p));
const skip = exe ? false : 'Nenhum browser (Edge ou Chrome) encontrado.';

const { app } = await import('../src/server.js');
const { closePools } = await import('../src/pool.js');
let server, base, browser, ctx, axeSource;

before(async () => {
  await new Promise((r) => { server = app.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${server.address().port}`; r(); }); });
  if (skip) return;
  const { chromium } = require('playwright-core');
  axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  browser = await chromium.launch({ executablePath: exe, headless: true });
  ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  // documento de exemplo, prazo e cláusula, para as páginas terem conteúdo
  const f = new FormData();
  f.append('files', new Blob([Buffer.from('Acórdão do Tribunal da Relação de Lisboa.\nRelator: Ana Costa.\nO arrendatário deve pagar a renda mensal.', 'utf8')]), 'acordao.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  const send = (m, url, body) => fetch(base + url, { method: m, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  await send('POST', '/api/documents', { uploadId: u.uploadId, ...u.suggestions, title: 'Acórdão de teste', tags: ['urgente'] });
  await send('POST', '/api/deadlines', { title: 'Contestação', date: '2030-01-15', kind: 'prazo' });
  await send('POST', '/api/clauses', { title: 'Cláusula penal', body: 'Em caso de atraso, é devida uma indemnização.' });
  await send('PUT', '/api/settings', { tutorialDone: true });
});
after(async () => {
  await browser?.close();
  server.close(); server.closeAllConnections?.(); await closePools();
  try { fs.rmSync(DATA, { recursive: true, force: true }); } catch { /* Windows pode manter a base de dados aberta */ }
});

const settled = (page) => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'), null, { timeout: 8000 }); // sem animações a meio (o contraste mede-se no estado final)
const ROUTES = ['/', '/library', '/search?q=renda', '/doc/1', '/prazos', '/clausulas', '/comparar', '/mapa', '/decisoes', '/colecoes', '/manutencao', '/upload', '/ajuda', '/excertos', '/lixeira', '/audiencia', '/prazos?vista=mes'];

for (const route of ROUTES) {
  test(`interface: ${route} abre sem erros e sem falhas graves de acessibilidade`, { skip, timeout: 60000 }, async () => {
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(m.text()); });
    await page.goto(`${base}/#${route}`);
    await page.waitForSelector('#view h1, #view h2, #view .card', { timeout: 15000 });
    await page.waitForTimeout(700);
    await settled(page);
    assert.deepEqual(errors, [], 'erros na consola');
    await page.addScriptTag({ content: axeSource });
    const res = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] }));
    const bad = res.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    assert.deepEqual(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`), [], 'acessibilidade');
    await page.close();
  });
}

test('interface: desenhar à mão livre num PDF guarda o traço, mantém-no ao recarregar e permite apagá-lo', { skip, timeout: 90000 }, async () => {
  const pdf = await new Promise((resolve) => {
    const d = new PDFDocument(), chunks = [];
    d.on('data', (c) => chunks.push(c)); d.on('end', () => resolve(Buffer.concat(chunks)));
    d.fontSize(14).text('Página de teste para desenhar. A renda mensal é devida.'); d.end();
  });
  const f = new FormData();
  f.append('files', new Blob([pdf]), 'desenho.pdf');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  const doc = await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'PDF para desenhar' }) })).json();
  const page = await ctx.newPage();
  await page.goto(`${base}/#/doc/${doc.id}`);
  await page.waitForSelector('.pdfv-page canvas', { timeout: 20000 });
  await page.click('[data-a="more"]');
  await page.click('[data-a="pen"]');
  assert.equal(await page.getAttribute('[data-a="pen"]', 'aria-pressed'), 'true');
  const box = await (await page.$('.pdfv-draw.on')).boundingBox();
  await page.mouse.move(box.x + 80, box.y + 200);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) await page.mouse.move(box.x + 80 + i * 15, box.y + 200 + Math.sin(i / 2) * 25);
  await page.mouse.up();
  await page.waitForSelector('.pdfv-draw polyline', { timeout: 10000 });
  let saved = await (await fetch(base + `/api/documents/${doc.id}/drawings`)).json();
  assert.equal(saved.length, 1);
  assert.ok(saved[0].points.length >= 6 && saved[0].points.every(([x, y]) => x >= 0 && x <= 1 && y >= 0 && y <= 1));
  // o PDF exportado inclui o desenho
  const out = await fetch(base + `/api/documents/${doc.id}/annotated.pdf`);
  assert.equal(out.status, 200);
  // recarregar: o traço continua lá
  await page.reload();
  await page.waitForSelector('.pdfv-draw polyline', { timeout: 20000 });
  // borracha apaga
  await page.click('[data-a="more"]');
  await page.click('[data-a="pen"]');
  await page.click('[data-a="eraser"]');
  const eb = await (await page.$('.pdfv-draw')).boundingBox();
  const [px, py] = saved[0].points[3]; // um ponto do próprio traço (o centro da caixa do traço pode ficar fora dele)
  await page.mouse.click(eb.x + px * eb.width, eb.y + py * eb.height);
  await page.waitForFunction(() => !document.querySelector('.pdfv-draw polyline'), null, { timeout: 10000 });
  saved = await (await fetch(base + `/api/documents/${doc.id}/drawings`)).json();
  assert.equal(saved.length, 0);
  await page.close();
});

const sampleBlob = (n) => new Blob([fs.readFileSync(path.join('samples', n))]);
async function ingestSample(name) {
  const f = new FormData();
  f.append('files', sampleBlob(name), name);
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  return (await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions }) })).json());
}

test('interface: mapa de citações desenha os documentos ligados e abre o documento ao clicar', { skip, timeout: 90000 }, async () => {
  const law = await ingestSample('decreto-lei-exemplo.txt');
  await ingestSample('acordao-stj.pdf');
  const page = await ctx.newPage();
  await page.goto(`${base}/#/mapa`);
  await page.waitForSelector('#mapSvg .m-node', { timeout: 15000 });
  assert.ok((await page.$$('#mapSvg .m-node')).length >= 2);
  assert.ok((await page.$$('#mapSvg .m-edge')).length >= 1, 'há pelo menos uma seta');
  assert.match(await page.textContent('.related'), /Cita:|Citado por:/, 'a lista em texto também mostra as ligações');
  await settled(page);
  await page.addScriptTag({ content: axeSource });
  const res = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] }));
  assert.deepEqual(res.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`), [], 'acessibilidade do mapa com dados');
  await page.focus(`#mapSvg .m-node[data-id="d${law.id}"]`);
  await page.keyboard.press('Enter');
  await page.waitForURL(new RegExp(`#/doc/${law.id}`));
  await page.close();
});

test('interface: leitura focada esconde o menu e sai com Esc', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/doc/1`);
  await page.waitForSelector('#bFocus');
  assert.ok(await page.isVisible('.menu-esq'));
  await page.click('#bFocus');
  assert.ok(await page.evaluate(() => document.body.classList.contains('focus-read')));
  assert.ok(!(await page.isVisible('.menu-esq')) && !(await page.isVisible('.topbar')));
  assert.ok(await page.isVisible('#focusExit'));
  await page.keyboard.press('Escape');
  assert.ok(!(await page.evaluate(() => document.body.classList.contains('focus-read'))));
  assert.ok(await page.isVisible('.menu-esq'));
  // sair do documento também desliga o modo
  await page.click('#bFocus');
  await page.evaluate(() => { location.hash = '#/library'; });
  await page.waitForFunction(() => !document.body.classList.contains('focus-read'));
  await page.close();
});

test('interface: usar uma cláusula como modelo preenche os campos em direto', { skip, timeout: 60000 }, async () => {
  await fetch(base + '/api/clauses', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Procuração-tipo', body: 'Eu, [[Nome do outorgante]], constituo mandatário [[Nome do advogado]], em [[hoje]].' }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/clausulas`);
  await page.click('[aria-label="Usar Procuração-tipo como modelo"]');
  await page.waitForSelector('#tplOut');
  assert.match(await page.textContent('#tplOut'), /\[Nome do outorgante\]/);
  await page.fill('[data-key="nome do outorgante"]', 'Ana Costa');
  assert.match(await page.textContent('#tplOut'), /Eu, Ana Costa, constituo/);
  assert.match(await page.textContent('#tplMiss'), /Nome do advogado/);
  await page.keyboard.press('Escape');
  await page.close();
});

test('interface: importar referências BibTeX mostra a lista e cria as fichas', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/upload`);
  await page.setInputFiles('#pickRefs', { name: 'refs.bib', mimeType: 'text/plain', buffer: Buffer.from('@article{k1, author = {Santos, Rita}, title = {Contratos de distribuição comercial}, year = {2017}, abstract = {Análise da cessação.}}') });
  await page.waitForSelector('#refPanel table');
  assert.match(await page.textContent('#refPanel'), /Contratos de distribuição comercial/);
  await page.click('#refGo');
  await page.waitForSelector('#refOut .notice.ok');
  assert.match(await page.textContent('#refOut'), /1 referência importada/);
  const r = await (await fetch(base + '/api/search?' + new URLSearchParams({ q: 'distribuição comercial' }))).json();
  assert.equal(r.results.length, 1);
  await page.close();
});

test('interface: preencher a ficha de decisão e compará-la na tabela de decisões', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/doc/1`);
  await page.waitForSelector('#decForm');
  await page.evaluate(() => { document.querySelector('#decBox').open = true; });
  await page.fill('#dc_q', 'Pode a renda ser atualizada?');
  await page.selectOption('#dc_o', 'Procedente');
  await page.fill('#dc_g', 'Por força do contrato.');
  await page.click('#decForm button[type=submit]');
  await page.waitForFunction(() => /guardada/.test(document.querySelector('#decMsg').textContent));
  await page.goto(`${base}/#/decisoes`);
  await page.waitForSelector('.dectable');
  assert.match(await page.textContent('.dectable'), /Pode a renda ser atualizada\?/);
  assert.match(await page.textContent('.stats-row'), /Procedente: 1/);
  await page.fill('#dq', 'inexistente');
  await page.click('#decFilters button.primary');
  await page.waitForSelector('.card.empty');
  await page.close();
});

test('interface: uma pesquisa guardada mostra os novos e a faixa deixa marcá-los como vistos', { skip, timeout: 60000 }, async () => {
  const hdr = { 'content-type': 'application/json' };
  const sid = (await (await fetch(base + '/api/saved-searches', { method: 'POST', headers: hdr, body: JSON.stringify({ name: 'Rendas', route: '/library', query: 'q=renda' }) })).json()).id;
  await new Promise((r) => setTimeout(r, 20));
  const f = new FormData();
  f.append('files', new Blob([Buffer.from('Nova nota sobre a renda mensal do arrendamento, escrita agora mesmo.', 'utf8')]), 'nova-renda.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  await fetch(base + '/api/documents', { method: 'POST', headers: hdr, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'Nota nova sobre renda' }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('.chip.news');
  assert.match(await page.textContent('.chip.news'), /1 novo/);
  await page.click('.chip.news');
  await page.waitForSelector('#newsBanner');
  assert.equal((await page.$$('table.docs tbody tr')).length, 1, 'só o documento novo');
  await page.click('#newsSeen');
  await page.waitForFunction(() => !document.querySelector('#newsBanner'));
  const list = await (await fetch(base + '/api/saved-searches')).json();
  assert.equal(list.find((x) => x.id === sid).news, 0);
  await page.close();
});

test('interface: atalhos de teclado navegam, não disparam ao escrever e podem ser desligados', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('#view h1');
  await page.keyboard.press('g');
  await page.keyboard.press('b');
  await page.waitForFunction(() => location.hash.startsWith('#/library'));
  await page.keyboard.press('n');
  await page.waitForFunction(() => location.hash === '#/upload');
  await page.keyboard.press('?');
  await page.waitForSelector('dialog[open] kbd');
  assert.match(await page.textContent('dialog[open]'), /Ir para a biblioteca/);
  await page.keyboard.press('Escape');
  // ao escrever num campo, as letras são só letras
  await page.goto(`${base}/#/library`);
  await page.fill('#topQ', 'gn');
  await page.focus('#topQ');
  await page.keyboard.type('gb');
  assert.ok((await page.evaluate(() => location.hash)).startsWith('#/library'));
  // desligar os atalhos de uma tecla nas preferências de acessibilidade
  await page.evaluate(() => { const k = 'jurisindex.a11y'; const p = JSON.parse(localStorage.getItem(k) || '{}'); p.keys = 'off'; localStorage.setItem(k, JSON.stringify(p)); });
  await page.reload();
  await page.waitForSelector('#view h1');
  await page.evaluate(() => document.activeElement?.blur?.()); // sem tocar em nada da página
  await page.keyboard.press('n');
  await page.waitForTimeout(300);
  assert.ok((await page.evaluate(() => location.hash)).startsWith('#/library'), 'com os atalhos desligados, «n» não faz nada');
  await page.close();
});

test('interface: sugerir a ficha de decisão não substitui o que já está escrito; lembrete aparece nos prazos', { skip, timeout: 60000 }, async () => {
  const f = new FormData();
  f.append('files', new Blob([Buffer.from('ACÓRDÃO\nA questão a decidir é saber se a renda pode ser atualizada pelo senhorio.\n\nPelo exposto, acordam em negar provimento ao recurso.', 'utf8')]), 'sug.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  const doc = await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'Acórdão a sugerir' }) })).json();
  const page = await ctx.newPage();
  await page.goto(`${base}/#/doc/${doc.id}`);
  await page.waitForSelector('#decSuggest');
  await page.evaluate(() => { document.querySelector('#decBox').open = true; });
  await page.fill('#dc_g', 'O que eu já tinha escrito');
  await page.click('#decSuggest');
  await page.waitForFunction(() => /Sugestão preenchida/.test(document.querySelector('#decMsg').textContent));
  assert.equal(await page.inputValue('#dc_o'), 'Não provido');
  assert.match(await page.inputValue('#dc_q'), /saber se a renda pode ser atualizada/);
  assert.equal(await page.inputValue('#dc_g'), 'O que eu já tinha escrito', 'nunca substitui o que a pessoa escreveu');
  // lembrete de voltar a ver este documento
  await page.click('#bRemind');
  await page.waitForSelector('dialog[open] #dl_date');
  await page.fill('#dl_date', '2031-02-03');
  await page.click('dialog[open] button.primary');
  await page.waitForFunction(() => /Lembrete guardado/.test(document.body.innerText));
  await page.goto(`${base}/#/prazos`);
  await page.waitForSelector('.item.dl');
  assert.equal(await page.locator('.item.dl', { hasText: 'voltar a ver' }).count(), 1);
  await page.close();
});

test('interface: «Ir para…» (Ctrl+K) encontra páginas e documentos e abre-os com o teclado', { skip, timeout: 60000 }, async () => {
  const f = new FormData();
  f.append('files', new Blob([Buffer.from('Parecer sobre a responsabilidade dos administradores de sociedades comerciais.', 'utf8')]), 'pal.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  const doc = await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'Parecer dos administradores' }) })).json();
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('#view h1');
  await page.keyboard.press('Control+k');
  await page.waitForSelector('dialog.palette[open]');
  assert.equal(await page.getAttribute('#palIn', 'role'), 'combobox');
  await page.keyboard.type('praz');
  await page.waitForFunction(() => document.querySelector('#palList [aria-selected="true"]')?.textContent.includes('Prazos'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => location.hash === '#/prazos');
  // documentos: escreve parte do título, desce até ao documento e abre
  await page.keyboard.press('Control+k');
  await page.keyboard.type('administradores');
  await page.waitForSelector('#palList li[role=option] >> text=Parecer dos administradores');
  const total = await page.locator('#palList li[role=option]').count();
  for (let i = 0; i < total - 1; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForFunction((id) => location.hash.startsWith('#/doc/' + id), doc.id);
  // Esc fecha; não abre por cima de outra janela
  await page.keyboard.press('Control+k');
  await page.waitForSelector('dialog.palette[open]');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog.palette[open]'));
  await page.close();
});

test('interface: enviar para a lixeira mostra «Desfazer» e o documento volta', { skip, timeout: 60000 }, async () => {
  const f = new FormData();
  f.append('files', new Blob([Buffer.from('Documento que vai e volta da lixeira, com texto suficiente para a ficha.', 'utf8')]), 'undo.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  const doc = await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'Vai e volta' }) })).json();
  const page = await ctx.newPage();
  await page.goto(`${base}/#/doc/${doc.id}`);
  await page.waitForSelector('#bDel');
  await page.click('#bDel');
  await page.click('dialog[open] button.solid');
  await page.waitForSelector('.toast .toast-btn');
  assert.ok((await (await fetch(base + `/api/documents/${doc.id}`)).json()).deletedAt, 'está na lixeira');
  await page.click('.toast .toast-btn');
  await page.waitForFunction((id) => location.hash === '#/doc/' + id, doc.id);
  assert.equal((await (await fetch(base + `/api/documents/${doc.id}`)).json()).deletedAt, '', 'voltou');
  await page.close();
});

test('interface: movimento: a página anima ao entrar, mostra progresso e esqueleto se demorar, e respeita «Reduzir animações»', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('#view h1');
  await page.evaluate(() => { location.hash = '#/colecoes'; });
  await page.waitForFunction(() => document.querySelector('#view').classList.contains('enter') && /Coleções/.test(document.querySelector('#view h1')?.textContent || ''));
  const dur = await page.evaluate(() => getComputedStyle(document.querySelector('#view > *')).animationName);
  assert.equal(dur, 'rise', 'o primeiro bloco sobe ao entrar');
  // um pedido lento mostra a barra de progresso e o esqueleto
  await page.route('**/api/stats', async (route) => { await new Promise((r) => setTimeout(r, 900)); await route.continue(); });
  await page.evaluate(() => { location.hash = '#/'; });
  await page.waitForSelector('#progress.on', { timeout: 3000 });
  await page.waitForSelector('#view .skeleton', { timeout: 3000 });
  assert.equal(await page.getAttribute('#view', 'aria-busy'), 'true');
  await page.waitForFunction(() => !document.querySelector('#view .skeleton') && !document.querySelector('#view').hasAttribute('aria-busy'), null, { timeout: 8000 });
  await page.unroute('**/api/stats');
  // «Reduzir animações» desliga tudo
  await page.evaluate(() => document.documentElement.setAttribute('data-motion', 'reduce'));
  const reduced = await page.evaluate(() => { const t = document.createElement('div'); t.className = 'toast'; document.querySelector('#toasts').append(t); const d = getComputedStyle(t).animationDuration; t.remove(); return d; });
  assert.ok(parseFloat(reduced) < 0.01, 'duração ' + reduced);
  await page.close();
});

test('interface: «Ir para…» também faz ações (novo prazo, nova coleção) e a lista de primeiros passos aparece e esconde-se', { skip, timeout: 90000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('#view h1');
  // lista de primeiros passos
  await page.waitForSelector('.checklist');
  assert.match(await page.textContent('.checklist h2'), /\d de 6/);
  assert.equal(await page.getAttribute('.ck-bar', 'role'), 'progressbar');
  // ações na paleta
  await page.keyboard.press('Control+k');
  await page.keyboard.type('novo prazo');
  await page.waitForFunction(() => document.querySelector('#palList [aria-selected="true"]')?.textContent.includes('Novo prazo'));
  await page.keyboard.press('Enter');
  await page.waitForSelector('dialog[open] #dl_title');
  await page.fill('#dl_title', 'Prazo criado pela paleta');
  await page.fill('#dl_date', '2032-05-06');
  await page.click('dialog[open] button.primary');
  await page.waitForFunction(() => location.hash === '#/prazos' && /Prazo criado pela paleta/.test(document.body.innerText));
  await page.keyboard.press('Control+k');
  await page.keyboard.type('nova colec');
  await page.waitForFunction(() => document.querySelector('#palList [aria-selected="true"]')?.textContent.includes('Nova coleção'));
  await page.keyboard.press('Enter');
  await page.waitForSelector('dialog[open] #co_name');
  assert.equal(await page.evaluate(() => location.hash), '#/colecoes', 'o ?novo=1 sai do endereço');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  // esconder a lista e voltar a mostrá-la
  await page.goto(`${base}/#/`);
  await page.waitForSelector('#ckHide');
  await page.click('#ckHide');
  await page.waitForFunction(() => !document.querySelector('.checklist'));
  assert.equal((await (await fetch(base + '/api/settings')).json()).checklistHidden, true);
  await page.goto(`${base}/#/ajuda`);
  const contacto = page.locator('#contacto');
  await contacto.waitFor();
  assert.match(await contacto.innerText(), /dúvidas que tenha ou bugs que queira relatar, contacte \+351933928689 ou digitalbullsoftware@gmail\.com/);
  assert.equal(await contacto.locator('a[href="tel:+351933928689"]').count(), 1);
  assert.equal(await contacto.locator('a[href="mailto:digitalbullsoftware@gmail.com"]').count(), 1);
  assert.ok((await page.locator('h1').boundingBox()).y < (await contacto.boundingBox()).y && (await contacto.boundingBox()).y < (await page.locator('.faq').boundingBox()).y, 'o aviso está no topo, antes das perguntas');
  await page.click('#showChecklist');
  await page.waitForFunction(() => /volta a aparecer/.test(document.body.innerText));
  assert.equal((await (await fetch(base + '/api/settings')).json()).checklistHidden, false);
  await page.close();
});

test('interface: editar autor, natureza e data na própria tabela (Enter guarda, Esc cancela)', { skip, timeout: 90000 }, async () => {
  const f = new FormData();
  f.append('files', new Blob([Buffer.from('Texto do documento a corrigir na tabela da biblioteca, com palavras suficientes.', 'utf8')]), 'editar.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  const doc = await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'Documento para corrigir', author: 'Autor Errado', nature: 'Parecer', date: '2020-01-01' }) })).json();
  const page = await ctx.newPage();
  await page.goto(`${base}/#/library?${new URLSearchParams({ q: 'corrigir' })}`);
  await page.waitForSelector(`tr[data-id="${doc.id}"]`);
  const row = page.locator(`tr[data-id="${doc.id}"]`);
  // Enter guarda
  await row.locator('td[data-f=author] .cellbtn').click();
  await page.fill('.cell-input', 'Ana Costa');
  await page.keyboard.press('Enter');
  await page.waitForFunction((id) => document.querySelector(`tr[data-id="${id}"] td[data-f=author]`)?.textContent.includes('Ana Costa'), doc.id);
  assert.equal((await (await fetch(base + `/api/documents/${doc.id}`)).json()).author, 'Ana Costa');
  // Esc cancela
  await row.locator('td[data-f=nature] .cellbtn').click();
  await page.fill('.cell-input', 'Acórdão');
  await page.keyboard.press('Escape');
  await page.waitForFunction((id) => !document.querySelector(`tr[data-id="${id}"] .cell-input`), doc.id);
  assert.equal((await (await fetch(base + `/api/documents/${doc.id}`)).json()).nature, 'Parecer', 'cancelado: nada mudou');
  // duplo clique abre o editor; uma data inválida é recusada e a célula volta ao que era
  await row.locator('td[data-f=date]').dblclick();
  await page.fill('.cell-input', 'ontem');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.toast.err');
  assert.equal((await (await fetch(base + `/api/documents/${doc.id}`)).json()).date, '2020-01-01');
  await row.locator('td[data-f=date] .cellbtn').click();
  await page.fill('.cell-input', '2024-03-15');
  await page.keyboard.press('Enter');
  await page.waitForFunction((id) => /2024/.test(document.querySelector(`tr[data-id="${id}"] td[data-f=date]`)?.textContent || ''), doc.id);
  assert.equal((await (await fetch(base + `/api/documents/${doc.id}`)).json()).date, '2024-03-15');
  await page.close();
});

test('interface: as janelas fecham com uma saída suave e devolvem o resultado certo', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/clausulas`);
  await page.click('#newCl');
  await page.waitForSelector('dialog[open] #cl_t');
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog.closing', { timeout: 1000 });
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  // guardar fecha também com saída suave e grava
  await page.click('#newCl');
  await page.fill('#cl_t', 'Cláusula da janela');
  await page.fill('#cl_b', 'Texto da cláusula guardada pela janela com saída suave.');
  await page.click('dialog[open] button.primary');
  await page.waitForFunction(() => /Cláusula da janela/.test(document.body.innerText) && !document.querySelector('dialog[open]'));
  await page.close();
});

test('interface: listas compridas mostram-se por partes e o resto vem com «Mostrar mais»', { skip, timeout: 120000 }, async () => {
  for (let i = 0; i < 130; i++) await fetch(base + '/api/clauses', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: `Lista longa ${String(i).padStart(3, '0')}`, body: `Texto da cláusula número ${i} para a lista comprida.` }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/clausulas?${new URLSearchParams({ q: 'lista longa' })}`);
  await page.waitForSelector('article.clause');
  assert.equal(await page.locator('article.clause').count(), 100);
  await page.click('text=Mostrar mais');
  await page.waitForFunction(() => document.querySelectorAll('article.clause').length === 130);
  await page.close();
});

async function ingestTxt(title, text) {
  const f = new FormData();
  f.append('files', new Blob([Buffer.from(text, 'utf8')]), title.replace(/\W+/g, '_') + '.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  return (await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title }) })).json());
}

test('interface: na biblioteca, j e k movem o cursor, x seleciona e Shift + clique seleciona um intervalo', { skip, timeout: 90000 }, async () => {
  for (const n of ['A', 'B', 'C', 'D']) await ingestTxt(`Atalho ${n}`, `Documento ${n} para testar os atalhos do teclado na lista da biblioteca, com texto suficiente.`);
  const page = await ctx.newPage();
  await page.goto(`${base}/#/library?q=${encodeURIComponent('atalhos')}`);
  // um teste anterior desligou os atalhos de uma tecla: voltar a ligá-los
  await page.evaluate(() => { const k = 'jurisindex.a11y'; const p = JSON.parse(localStorage.getItem(k) || '{}'); p.keys = 'on'; localStorage.setItem(k, JSON.stringify(p)); return fetch('/api/settings', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a11y: p }) }); });
  await page.reload();
  await page.waitForSelector('tbody tr[data-id]');
  await page.locator('#view').focus();
  await page.keyboard.press('j');
  await page.waitForSelector('tbody tr.kb');
  await page.keyboard.press('j');
  assert.equal(await page.locator('tbody tr.kb').count(), 1, 'só uma linha tem o cursor');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('tbody tr[data-id]')].findIndex((r) => r.classList.contains('kb'))), 1);
  await page.keyboard.press('x');
  await page.waitForSelector('.bulkbar');
  assert.match(await page.locator('.bulkbar b').innerText(), /^1 selecionado/);
  await page.keyboard.press('x');
  await page.waitForFunction(() => !document.querySelector('.bulkbar'));
  await page.keyboard.press('k');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('tbody tr[data-id]')].findIndex((r) => r.classList.contains('kb'))), 0);
  // intervalo com Shift
  await page.locator('[data-sel]').nth(0).click();
  await page.locator('[data-sel]').nth(3).click({ modifiers: ['Shift'] });
  assert.match(await page.locator('.bulkbar b').innerText(), /^4 selecionados/);
  // a tecla escrita num campo de texto não mexe na lista
  await page.fill('#libQ', 'j');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('tbody tr[data-id]')].findIndex((r) => r.classList.contains('kb'))), 0);
  await page.close();
});

test('interface: preparar audiência mostra as passagens por categoria e deixa escolher quais ver', { skip, timeout: 90000 }, async () => {
  const d = await ingestTxt('Peça da audiência', 'Texto da peça processual para a audiência, com a renda e o despejo, bastante longo.');
  const send = (m, url, body) => fetch(base + url, { method: m, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
  const col = (await send('POST', '/api/collections', { name: 'Processo da audiência' })).id;
  await send('POST', `/api/collections/${col}/docs`, { ids: [d.id] });
  await send('POST', `/api/documents/${d.id}/annotations`, { kind: 'excerpt', page: 0, quote: 'A renda não foi paga em março', color: '' });
  await send('POST', `/api/documents/${d.id}/annotations`, { kind: 'excerpt', page: 0, quote: 'Aplica-se o artigo 1083.º', color: 'verde' });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/audiencia?collection=${col}`);
  await page.waitForSelector('.audq');
  assert.equal(await page.locator('.audq').count(), 2);
  await settled(page);
  await page.addScriptTag({ content: axeSource });
  const res = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] }));
  assert.deepEqual(res.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id), []);
  await page.locator('[data-cat="verde"]').uncheck();
  await page.waitForFunction(() => document.querySelectorAll('.audq').length === 1);
  assert.match(await page.locator('.audq').innerText(), /renda/);
  await page.locator('#audFull').click();
  assert.equal(await page.evaluate(() => document.body.classList.contains('aud-full')), true);
  await page.locator('#audFull').click();
  assert.equal(await page.evaluate(() => document.body.classList.contains('aud-full')), false);
  await page.close();
});

test('interface: nos excertos, a categoria filtra a lista', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/excertos`);
  await page.waitForSelector('.excerpt');
  const all = await page.locator('.excerpt').count();
  assert.ok(all >= 2);
  await page.selectOption('#exCat', 'verde');
  await page.waitForFunction((n) => document.querySelectorAll('.excerpt').length < n, all);
  assert.ok((await page.locator('.excerpt .cat-verde').count()) >= 1);
  assert.equal(await page.locator('.excerpt .cat-amarelo').count(), 0);
  await page.close();
});

test('interface: calendário de prazos mostra o mês, assinala feriados e cria um prazo ao carregar no dia', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/prazos?vista=mes&mes=2030-01`);
  await page.waitForSelector('table.cal');
  assert.match(await page.locator('#calTitle').innerText(), /janeiro de 2030/i);
  assert.match(await page.locator('td:has(button[data-newday="2030-01-15"]) .calitem').innerText(), /Contestação/);
  assert.equal(await page.locator('td.hol:has(button[data-newday="2030-01-01"]) .hn').innerText(), 'Ano Novo');
  assert.equal(await page.locator('table.cal tbody tr').first().locator('td').count(), 7);
  await page.locator('button[data-newday="2030-01-20"]').click();
  await page.waitForSelector('dialog[open] input[type=date]');
  assert.equal(await page.locator('dialog[open] input[type=date]').inputValue(), '2030-01-20');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Mês seguinte' }).click();
  await page.waitForFunction(() => /fevereiro de 2030/i.test(document.querySelector('#calTitle')?.textContent || ''));
  await page.close();
});

test('interface: nos excertos e nas cláusulas, j e k movem o cursor e as teclas abrem as ações', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/clausulas`);
  await page.evaluate(() => { const k = 'jurisindex.a11y'; const p = JSON.parse(localStorage.getItem(k) || '{}'); p.keys = 'on'; localStorage.setItem(k, JSON.stringify(p)); return fetch('/api/settings', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a11y: p }) }); });
  await page.reload();
  await page.waitForSelector('article.clause');
  await page.locator('#view').focus();
  await page.keyboard.press('j');
  await page.waitForSelector('article.clause.kb');
  await page.keyboard.press('e');
  await page.waitForSelector('dialog[open] #cl_t');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  await page.goto(`${base}/#/excertos`);
  await page.waitForSelector('.excerpt');
  await page.locator('#view').focus();
  await page.keyboard.press('j');
  await page.keyboard.press('j');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('.excerpt')].findIndex((r) => r.classList.contains('kb'))), 1);
  await page.keyboard.press('k');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('.excerpt')].findIndex((r) => r.classList.contains('kb'))), 0);
  await page.keyboard.press('o');
  await page.waitForFunction(() => location.hash.startsWith('#/doc/'));
  await page.close();
});

test('interface: «quase duplicado» abre um balão explicativo ao passar o rato; sem data diz «sem data» e o autor do ficheiro fica nos detalhes', { skip, timeout: 90000 }, async () => {
  const base1 = Array.from({ length: 160 }, (_, i) => `termo${i}`).join(' ');
  await ingestTxt('Versão um do estudo', base1);
  const two = await ingestTxt('Versão dois do estudo', base1 + ' acrescento final da segunda versão do estudo jurídico');
  const page = await ctx.newPage();
  await page.goto(`${base}/#/doc/${two.id}`);
  const chip = page.locator('.chip.near');
  await chip.waitFor();
  assert.match(await chip.innerText(), /Quase duplicado · \d+ %/);
  assert.equal(await page.locator('.tipbox').isVisible(), false, 'o balão está escondido até haver rato ou foco');
  await chip.hover();
  await page.locator('.tipbox').waitFor({ state: 'visible' });
  const tip = await page.locator('.tipbox').innerText();
  assert.match(tip, /não é uma cópia exata/i);
  assert.match(tip, /Versão um do estudo/);
  assert.match(tip, /O que fazer/);
  // o teclado também o abre, e o balão é ligado à etiqueta para os leitores de ecrã
  await page.mouse.move(0, 0);
  await chip.focus();
  await page.locator('.tipbox').waitFor({ state: 'visible' });
  assert.equal(await chip.getAttribute('aria-describedby'), await page.locator('.tipbox').getAttribute('id'));
  // sem data no texto: «sem data», nunca a data de criação do ficheiro
  assert.match(await page.locator('#meta').innerText(), /Data de publicação\s*sem data/);
  assert.equal(await page.locator('details.more').getAttribute('open'), null, 'os detalhes adicionais começam fechados');
  await page.locator('details.more summary').click();
  assert.match(await page.locator('details.more').innerText(), /Guardado por/);
  assert.match(await page.locator('details.more').innerText(), /Ficheiro criado em/);
  await page.close();
});

const axeBad = async (page) => {
  await settled(page);
  await page.addScriptTag({ content: axeSource });
  const res = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], resultTypes: ['violations'] }));
  return res.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
};

test('interface: duas decisões marcadas na tabela vêm lado a lado, com as normas em comum', { skip, timeout: 90000 }, async () => {
  const hdr = { 'content-type': 'application/json' };
  const a = await ingestTxt('Decisão lado a lado A', 'Acórdão A sobre a resolução do contrato por falta de pagamento da renda, com texto suficiente.');
  const b = await ingestTxt('Decisão lado a lado B', 'Acórdão B sobre o despejo por mora no pagamento da renda, com texto suficiente.');
  await fetch(`${base}/api/documents/${a.id}/decision`, { method: 'PUT', headers: hdr, body: JSON.stringify({ question: 'Há resolução?', outcome: 'Procedente', grounds: 'Mora superior a dois meses.', norms: 'art. 1083.º CC; art. 1084.º CC' }) });
  await fetch(`${base}/api/documents/${b.id}/decision`, { method: 'PUT', headers: hdr, body: JSON.stringify({ question: 'Há despejo?', outcome: 'Improcedente', grounds: 'Pagamento feito a tempo.', norms: 'art. 1083.º CC' }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/decisoes`);
  await page.waitForSelector('.dectable');
  assert.equal(await page.locator('#decCompare').isDisabled(), true);
  await page.locator(`[data-pick="${a.id}"]`).check();
  assert.equal(await page.locator('#decCompare').isDisabled(), true, 'uma só não chega');
  await page.locator(`[data-pick="${b.id}"]`).check();
  assert.equal(await page.locator('#decCompare').isDisabled(), false);
  await page.locator('#decCompare').click();
  await page.waitForSelector('.decside');
  const t = await page.locator('#view').innerText();
  assert.match(t, /Sentido diferente/);
  assert.match(t, /Há resolução\?/); assert.match(t, /Há despejo\?/);
  assert.match(t, /Normas em comum:\s*art\. 1083\.º CC/);
  assert.equal(await page.locator('.decside .chip', { hasText: 'em comum' }).count(), 2);
  assert.deepEqual(await axeBad(page), []);
  await page.locator('#decSwap').click();
  await page.waitForFunction((id) => document.querySelector('.decside thead th:nth-child(2)')?.textContent.includes('Decisão lado a lado B'), a.id);
  await page.close();
});

test('interface: a cronologia aparece na preparação da audiência, com a marca de hoje', { skip, timeout: 90000 }, async () => {
  const hdr = { 'content-type': 'application/json' };
  const d = await ingestTxt('Peça com data para a cronologia', 'Texto da peça processual com data conhecida, bastante longo para o teste da cronologia do processo.');
  await fetch(`${base}/api/documents/${d.id}`, { method: 'PUT', headers: hdr, body: JSON.stringify({ title: d.title, date: '2020-02-03', keywords: [], tags: [] }) });
  const col = (await (await fetch(base + '/api/collections', { method: 'POST', headers: hdr, body: JSON.stringify({ name: 'Processo da cronologia UI' }) })).json()).id;
  await fetch(`${base}/api/collections/${col}/docs`, { method: 'POST', headers: hdr, body: JSON.stringify({ ids: [d.id] }) });
  await fetch(base + '/api/deadlines', { method: 'POST', headers: hdr, body: JSON.stringify({ title: 'Prazo futuro da cronologia', date: '2099-01-02', kind: 'prazo', collectionId: col }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/audiencia?collection=${col}`);
  await page.waitForSelector('.audtl');
  const items = await page.locator('.audtl li').allInnerTexts();
  assert.equal(items.length, 3);
  assert.match(items[0], /3 fev\. 2020.*Documento/);
  assert.match(items[1], /^Hoje,/);
  assert.match(items[2], /2 jan\. 2099.*Prazo futuro/);
  assert.deepEqual(await axeBad(page), []);
  await page.close();
});

test('interface: o painel lembra os documentos por ler e «Ver quais» abre a lista filtrada; o lembrete adia-se', { skip, timeout: 90000 }, async () => {
  const store = await import('../src/db.js');
  const d = await ingestTxt('Documento por ler há dias', 'Texto de um documento que ninguém abriu desde que foi adicionado, bastante longo para o teste.');
  store.db.prepare('UPDATE documents SET created_at = ? WHERE id = ?').run(new Date(Date.now() - 6 * 864e5).toISOString(), d.id);
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  const note = page.locator('#unreadNote');
  await note.waitFor();
  assert.match(await note.innerText(), /ainda não abriu/);
  assert.deepEqual(await axeBad(page), []);
  await note.getByRole('link', { name: 'Ver quais' }).click();
  await page.waitForSelector('#unreadOnly');
  assert.equal(await page.locator('#unreadOnly').isChecked(), true);
  assert.match(await page.locator('#view').innerText(), /Documento por ler há dias/);
  await page.goto(`${base}/#/`);
  await page.locator('#unreadSnooze').click();
  await page.waitForFunction(() => !document.querySelector('#unreadNote'));
  await page.close();
});

test('interface: Manutenção tem a releitura dos dados e o botão «Exportar para Word» está nos excertos', { skip, timeout: 90000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/manutencao`);
  await page.locator('#bRescan').waitFor();
  await page.locator('#bRescan').click();
  await page.waitForFunction(() => /Tudo em ordem|correç/.test(document.querySelector('#rescanOut')?.textContent || ''), null, { timeout: 30000 });
  assert.deepEqual(await axeBad(page), []);
  await page.goto(`${base}/#/excertos`);
  await page.locator('#exDocx').waitFor();
  assert.match(await page.locator('#exDocx').innerText(), /Exportar para Word/);
  await page.close();
});

test('interface: «Sugerir com o assistente» só aparece com o assistente ligado e mostra o erro se ele não responder', { skip, timeout: 90000 }, async () => {
  const hdr = { 'content-type': 'application/json' };
  const set = (o) => fetch(base + '/api/settings', { method: 'PUT', headers: hdr, body: JSON.stringify(o) });
  const d = await ingestTxt('Documento para o assistente', 'Texto de um documento para experimentar a sugestão com o assistente, bastante longo para o teste.');
  try {
    await set({ aiEnabled: false, aiModel: '' });
    const page = await ctx.newPage();
    await page.goto(`${base}/#/doc/${d.id}`);
    await page.locator('#bEdit, [data-edit], button:has-text("Editar")').first().click();
    await page.waitForSelector('#bSug');
    assert.equal(await page.locator('[data-aisug]').count(), 0, 'desligado: não há botão');
    await page.close();
    await set({ aiEnabled: true, aiUrl: 'http://127.0.0.1:9', aiModel: 'modelo-qualquer' });
    const p2 = await ctx.newPage();
    await p2.goto(`${base}/#/doc/${d.id}`);
    await p2.locator('#bEdit, [data-edit], button:has-text("Editar")').first().click();
    await p2.waitForSelector('[data-aisug]');
    await p2.locator('[data-aisug]').click();
    await p2.locator('.toast, [role=status]').filter({ hasText: /assistente/i }).first().waitFor({ timeout: 20000 });
    await p2.close();
  } finally { await set({ aiEnabled: false, aiModel: '', aiUrl: '' }); }
});

test('interface: anotar por parágrafos guarda o excerto (ou só a frase selecionada) e liga a nota ao excerto e vice-versa', { skip, timeout: 90000 }, async () => {
  const texto = 'Primeiro parágrafo sobre a mora do devedor e os seus efeitos.\n\nSegundo parágrafo: o credor pode resolver o contrato se a mora persistir.\n\nTerceiro parágrafo com a conclusão do estudo.';
  const d = await ingestTxt('Estudo para anotar por parágrafos', texto);
  const page = await ctx.newPage();
  await page.goto(`${base}/#/doc/${d.id}`);
  await page.locator('#bParas').click();
  await page.waitForSelector('.para');
  assert.equal(await page.locator('.para').count(), 3);
  assert.equal(await page.locator('#bParas').getAttribute('aria-pressed'), 'true');
  // no tema escuro a área de leitura não fica branca (o texto claro desaparecia)
  const tema = await page.evaluate(() => { const t = document.documentElement.dataset.theme || ''; document.documentElement.dataset.theme = 'dark'; return t; });
  assert.notEqual(await page.locator('.viewer.paramode').evaluate((e) => getComputedStyle(e).backgroundColor), 'rgb(255, 255, 255)');
  await page.evaluate((t) => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }, tema);
  // anotar o primeiro parágrafo inteiro
  await page.locator('[data-note="0"]').click();
  await page.waitForSelector('dialog[open] #pn_cat');
  await page.selectOption('dialog[open] #pn_cat', 'verde');
  await page.fill('dialog[open] #pn_note', 'Ver art. 804.º CC');
  await page.click('dialog[open] button.primary');
  await page.waitForSelector('.para.has-note');
  assert.equal(await page.locator('#bParas').getAttribute('aria-pressed'), 'true', 'o modo mantém-se depois de guardar');
  assert.match(await page.locator('#para0').innerText(), /Ver art\. 804\.º CC/);
  // anotar só uma frase do segundo parágrafo
  await page.evaluate(() => {
    const p = document.querySelector('#para1 p'); const t = p.firstChild; const i = t.textContent.indexOf('o credor pode resolver');
    const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 'o credor pode resolver o contrato'.length);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    p.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
  });
  await page.locator('[data-note="1"]').click();
  await page.waitForSelector('dialog[open] #pn_cat');
  await page.click('dialog[open] button.primary');
  await page.waitForFunction(() => document.querySelectorAll('.para.has-note').length === 2);
  const quotes = await page.locator('.annitem blockquote').allTextContents();
  assert.ok(quotes.some((q) => q.includes('o credor pode resolver o contrato') && !q.includes('Segundo parágrafo')), 'só a frase selecionada');
  assert.ok(quotes.some((q) => q.includes('Primeiro parágrafo')));
  // ligação da nota ao excerto e do excerto ao parágrafo
  await page.locator('[data-goann]').first().click();
  await page.waitForFunction(() => document.querySelector('.annitem.flash'));
  await page.locator('[data-gopara]').nth(1).click();
  await page.waitForFunction(() => document.querySelector('.para.flash'));
  assert.deepEqual(await axeBad(page), []);
  // voltar ao documento original
  await page.locator('#bParas').click();
  await page.waitForSelector('#viewerFrame');
  assert.equal(await page.locator('.para').count(), 0);
  await page.close();
});

test('interface: o painel avisa dos diplomas revogados ainda citados e a ficha tem a ligação para a base do tribunal e exporta as notas', { skip, timeout: 90000 }, async () => {
  const hdr = { 'content-type': 'application/json' };
  const d = await ingestTxt('Acórdão com processo e diploma', 'Supremo Tribunal de Justiça. Processo n.º 1234/19.4T8LSB.L1-2. Relator: Ana Costa. Nos termos do Decreto-Lei n.º 47344/1966, o arrendamento é regulado, bastante texto para o teste.');
  await fetch(`${base}/api/documents/${d.id}`, { method: 'PUT', headers: hdr, body: JSON.stringify({ title: d.title, nature: 'Jurisprudência', keywords: [], tags: [] }) });
  await fetch(base + '/api/diploma-checks', { method: 'PUT', headers: hdr, body: JSON.stringify({ key: 'decreto-lei:47344:1966', status: 'revogado' }) });
  await fetch(`${base}/api/documents/${d.id}/annotations`, { method: 'POST', headers: hdr, body: JSON.stringify({ kind: 'excerpt', quote: 'o arrendamento é regulado', color: 'verde', note: 'Base legal' }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  const note = page.locator('.notice.err', { hasText: 'revogado' });
  await note.waitFor();
  assert.match(await note.innerText(), /Decreto-Lei n\.º 47344\/1966/);
  assert.deepEqual(await axeBad(page), []);
  assert.match(await note.getByRole('link').first().getAttribute('href'), /^#\/doc\/\d+$/);
  await page.goto(`${base}/#/doc/${d.id}`);
  await page.waitForSelector('#annDocx');
  const links = await page.locator('#meta a[href*="dgsi.pt"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  assert.ok(links.includes('https://www.dgsi.pt/jstj.nsf?OpenDatabase'), 'abre a base do STJ');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#annDocx').click()]);
  assert.match(dl.suggestedFilename(), /^Notas - .*\.docx$/);
  await page.close();
  await fetch(base + '/api/diploma-checks?key=decreto-lei:47344:1966', { method: 'DELETE' });
});

test('interface: a pesquisa por significado aceita várias coleções (ou todas menos elas) e pode ser guardada', { skip, timeout: 90000 }, async () => {
  const hdr = { 'content-type': 'application/json' };
  const set = (o) => fetch(base + '/api/settings', { method: 'PUT', headers: hdr, body: JSON.stringify(o) });
  const mk = async (name) => (await (await fetch(base + '/api/collections', { method: 'POST', headers: hdr, body: JSON.stringify({ name }) })).json()).id;
  const c1 = await mk('Processo A do significado'), c2 = await mk('Processo B do significado');
  const d = await ingestTxt('Documento do significado', 'Texto sobre a renda do arrendamento, suficiente para o teste da pesquisa por significado.');
  const pedidos = [];
  try {
    await set({ aiEnabled: true, aiUrl: 'http://127.0.0.1:9', aiModel: 'modelo-qualquer', aiEmbedModel: 'modelo-embed' });
    const page = await ctx.newPage();
    await page.route('**/api/semantic/search?*', (route) => {
      pedidos.push(decodeURIComponent(route.request().url()));
      route.fulfill({ json: { scope: 'docs', collection: c1, collections: [c1, c2], except: true, results: [{ id: d.id, title: d.title, ext: 'txt', score: 0.8, page: 0, snippet: 'renda do arrendamento', keywords: [], tags: [] }] } });
    });
    await page.goto(`${base}/#/search`);
    await page.locator('input[name=modo][value=sentido]').check();
    await page.locator('#colecoes input[name=col]', { hasText: '' }).first().waitFor();
    await page.locator('#colecoes label', { hasText: 'Processo A do significado' }).locator('input').check();
    await page.locator('#colecoes label', { hasText: 'Processo B do significado' }).locator('input').check();
    await page.locator('#colmodo').selectOption('except');
    await page.locator('#bigq').fill('renda do arrendamento');
    await page.locator('#sf .bigsearch button').click();
    await page.locator('#saveSearchBtn').waitFor();
    assert.ok(pedidos.at(-1).includes(`collection=${c1},${c2}`) && pedidos.at(-1).includes('collectionMode=except'), pedidos.at(-1));
    assert.equal(await page.locator('#colmodo').inputValue(), 'except', 'o modo mantém-se depois de pesquisar');
    assert.equal(await page.locator('#colecoes input:checked').count(), 2);
    assert.deepEqual(await axeBad(page), []);
    await page.locator('#saveSearchBtn').click();
    await page.locator('dialog[open] input[name=name]').fill('Renda sem os processos');
    await page.locator('dialog[open] button.primary').click();
    await page.locator('.savedchip', { hasText: 'Renda sem os processos' }).getByText('significado').waitFor();
    await page.locator('.savedchip a', { hasText: 'Renda sem os processos' }).click();
    await page.locator('#colecoes input:checked').first().waitFor();
    assert.equal(await page.locator('input[name=modo][value=sentido]').isChecked(), true);
    assert.equal(await page.locator('#colmodo').inputValue(), 'except');
    await page.locator('.savedchip', { hasText: 'Renda sem os processos' }).locator('[data-del]').click();
    await page.close();
  } finally { await set({ aiEnabled: false, aiModel: '', aiUrl: '', aiEmbedModel: '' }); }
});

test('interface: «Onde mais aparece» nos excertos mostra os outros documentos com as mesmas palavras e avisa que o significado está desligado', { skip, timeout: 90000 }, async () => {
  const hdr = { 'content-type': 'application/json' };
  const frase = 'A usucapião exige posse pública pacífica e continuada durante vinte anos';
  const a = await ingestTxt('Estudo sobre usucapião (origem)', `${frase}. Texto de apoio suficiente para o teste.`);
  const b = await ingestTxt('Outro estudo sobre usucapião', `Para a aquisição, a posse pacífica e pública tem de ser continuada. ${frase.toLowerCase()}. Mais texto.`);
  await fetch(`${base}/api/documents/${a.id}/annotations`, { method: 'POST', headers: hdr, body: JSON.stringify({ kind: 'excerpt', quote: frase, color: 'verde' }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/excertos?q=usucapi`);
  await page.locator('[data-similar]').first().click();
  const dlg = page.locator('dialog[open]');
  await dlg.getByText('Pelas mesmas palavras').waitFor();
  assert.match(await dlg.innerText(), /Outro estudo sobre usucapião/);
  assert.doesNotMatch(await dlg.locator('ul').first().innerText(), /\(origem\)/, 'não repete o próprio documento');
  assert.match(await dlg.innerText(), /pesquisa por significado está desligada/);
  assert.deepEqual(await axeBad(page), []);
  await dlg.locator('a', { hasText: 'Outro estudo' }).click();
  await page.waitForURL(new RegExp(`#/doc/${b.id}`));
  assert.equal(await page.locator('dialog[open]').count(), 0, 'a janela fecha ao abrir o documento');
  assert.match(decodeURIComponent(page.url()), /q=usucapião/, 'leva as palavras do excerto');
  await page.locator('.para mark.found').waitFor(); // um texto sem páginas abre já parágrafo a parágrafo, com a frase assinalada
  assert.match(await page.locator('mark.found').textContent(), /posse|usucapião/);
  await page.locator('.related', { hasText: 'Onde aparece' }).waitFor();
  assert.match(await page.locator('.related').first().textContent(), /posse/, 'mostra os trechos onde as palavras aparecem');
  await page.close();
});

async function pdfDoc(text, title) {
  const pdf = await new Promise((resolve) => {
    const d = new PDFDocument(), chunks = [];
    d.on('data', (c) => chunks.push(c)); d.on('end', () => resolve(Buffer.concat(chunks)));
    d.fontSize(14).text(text); d.end();
  });
  const f = new FormData();
  f.append('files', new Blob([pdf]), title + '.pdf');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  return (await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title }) })).json());
}

test('interface: num PDF real, a pesquisa assinala as palavras e a frase vinda de «Onde mais aparece» fica sublinhada no texto', { skip, timeout: 90000 }, async () => {
  const doc = await pdfDoc('Cláusula quinta. O arrendatário obriga-se a pagar a renda mensal até ao dia oito de cada mês.', 'PDF com frase');
  const page = await ctx.newPage();
  await page.goto(`${base}/#/doc/${doc.id}?q=renda%20mensal`);
  await page.waitForSelector('.pdfv-page canvas', { timeout: 20000 });
  await page.waitForSelector('.pdfv-found', { timeout: 15000 });
  assert.ok((await page.locator('.pdfv-found').count()) >= 1, 'as palavras pesquisadas ficam assinaladas no PDF');
  await page.goto(`${base}/#/doc/${doc.id}?frase=${encodeURIComponent('obriga-se a pagar a renda mensal')}`);
  await page.reload(); // o PDF é desenhado de raiz, só com a frase
  await page.waitForSelector('.pdfv-found.now', { timeout: 20000 });
  assert.equal(await page.inputValue('#pdfq'), 'obriga-se a pagar a renda mensal', 'a frase exata fica na pesquisa do visualizador');
  assert.ok((await page.locator('.pdfv-found').count()) >= 1, 'a frase fica assinalada no PDF');
  await page.close();
});

test('interface: a página do processo lista as peças por ordem de data e cria a coleção', { skip, timeout: 90000 }, async () => {
  const mk = async (name, text) => {
    const f = new FormData();
    f.append('files', new Blob([Buffer.from(text, 'utf8')]), name);
    const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
    return (await (await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: name.replace('.txt', '') }) })).json());
  };
  const a = await mk('Petição do processo UI.txt', 'Exmo. Senhor Doutor Juiz de Direito\nProcesso n.º 321/24.5T8UIX\nPetição inicial\nA Autora vem propor a presente ação.');
  const b = await mk('Contestação do processo UI.txt', 'Exmo. Senhor Doutor Juiz de Direito\nProcesso n.º 321/24.5T8UIX\nContestação\nA Ré vem contestar a ação.');
  const hdr = { 'content-type': 'application/json' };
  await fetch(base + `/api/documents/${b.id}/field`, { method: 'PATCH', headers: hdr, body: JSON.stringify({ field: 'date', value: '2024-05-10' }) });
  await fetch(base + `/api/documents/${a.id}/field`, { method: 'PATCH', headers: hdr, body: JSON.stringify({ field: 'date', value: '2024-03-01' }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/processo?n=321/24.5T8UIX`);
  await page.waitForSelector('table.docs tbody tr', { timeout: 15000 });
  const rows = await page.locator('table.docs tbody tr').allTextContents();
  assert.equal(rows.length, 2);
  assert.match(rows[0], /Petição inicial/);
  assert.match(rows[1], /Contestação/);
  await page.click('#mkCol');
  await page.waitForURL(/#\/library\?.*collection=/, { timeout: 15000 });
  const cols = await (await fetch(base + '/api/collections')).json();
  assert.equal(cols.find((c) => c.name === 'Processo 321/24.5T8UIX')?.n, 2);
  await page.close();
});

test('interface: o painel de carregamento mostra a balança, a barra e dicas que deslizam', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/upload`);
  await page.waitForSelector('#drop');
  await page.evaluate(async () => {
    const { loadPanel } = await import('/loadpanel.js');
    window.__lp = loadPanel({ title: 'A ler 3 ficheiros…', total: 3, cancel: () => { window.__cancelado = true; } });
    document.querySelector('#loadSlot').append(window.__lp.el);
  });
  assert.equal(await page.locator('.loadpanel svg.lp-scale').count(), 1, 'a balança aparece no topo');
  assert.equal(await page.getAttribute('.loadpanel .lp-bar', 'aria-valuenow'), '0');
  await page.evaluate(() => window.__lp.set({ fraction: 0.5, done: 1, count: 3, status: 'A ler: acordao.pdf' }));
  assert.equal(await page.getAttribute('.loadpanel .lp-bar', 'aria-valuenow'), '50');
  assert.match(await page.textContent('.loadpanel .lp-status'), /acordao\.pdf/);
  assert.match(await page.textContent('.loadpanel .lp-n'), /1 de 3/);
  // dicas: avançar desliza de lado (a nova entra pela direita, a antiga sai pela esquerda)
  const antes = await page.textContent('.loadpanel .lp-tip:not(.out)');
  await page.click('.loadpanel .lp-next');
  assert.equal(await page.locator('.loadpanel .lp-tip.in-r').count(), 1);
  assert.equal(await page.locator('.loadpanel .lp-tip.out-l').count(), 1);
  assert.notEqual(await page.textContent('.loadpanel .lp-tip.in-r'), antes);
  assert.match(await page.textContent('.loadpanel .lp-tipn'), /Dica \d+ de \d+/);
  await page.click('.loadpanel .lp-pause');
  assert.equal(await page.getAttribute('.loadpanel .lp-pause', 'aria-pressed'), 'true');
  await page.click('.loadpanel .lp-parar');
  assert.equal(await page.evaluate(() => window.__cancelado), true);
  // o carregamento real: três ficheiros chegam à lista, e o painel desaparece no fim
  await page.evaluate(() => window.__lp.remove());
  await page.setInputFiles('#pick', [1, 2, 3].map((n) => ({ name: `painel-${n}.txt`, mimeType: 'text/plain', buffer: Buffer.from(`Texto inventado número ${n} sobre servidão predial e o seu registo.`) })));
  await page.waitForFunction(() => document.querySelectorAll('#queue .up-card').length === 3, null, { timeout: 30000 });
  await page.waitForFunction(() => !document.querySelector('.loadpanel'), null, { timeout: 10000 });
  await page.close();
});

test('interface: o filtro das palavras-chave esconde as que não coincidem (sem diferenciar acentos) e o menu não tem o botão de fechar', { skip, timeout: 60000 }, async () => {
  const f = new FormData();
  f.append('files', new Blob(['Texto inventado sobre prescrição e responsabilidade civil.']), 'palavras.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'Palavras para filtrar', keywords: ['Prescrição', 'Responsabilidade civil'] }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/organizar`);
  await page.waitForSelector('#flt_keyword');
  const visiveis = () => page.evaluate(() => [...document.querySelectorAll('[data-rows=keyword] .row')].filter((r) => r.offsetParent).map((r) => r.dataset.name));
  assert.ok((await visiveis()).length >= 2);
  await page.fill('#flt_keyword', 'PRESCRICAO');
  assert.deepEqual(await visiveis(), ['prescricao']);
  await page.fill('#flt_keyword', '');
  assert.ok((await visiveis()).length >= 2);
  assert.equal(await page.locator('#quitBtn').count(), 0);
  await page.close();
});

test('interface: a manutenção não tem botões fora das caixas e o painel avisa de uma versão nova ao abrir', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.route('**/api/update/check', (r) => r.fulfill({ json: { current: '1.1.2', latest: '9.9.9', newer: true, pageUrl: 'https://example.com/notas', installerSha256: '' } }));
  await fetch(base + '/api/settings', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ onlineUpdates: true }) });
  await page.goto(`${base}/#/`);
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await page.waitForSelector('#updSlot .notice', { timeout: 10000 });
  assert.match(await page.textContent('#updSlot'), /9\.9\.9/);
  await page.evaluate(() => { location.hash = '#/manutencao'; });
  await page.waitForSelector('.maint');
  for (const largura of [1280, 700]) {
    await page.setViewportSize({ width: largura, height: 900 });
    const fora = await page.evaluate(() => [...document.querySelectorAll('.maint .btn')].filter((b) => b.getBoundingClientRect().right > b.closest('.card').getBoundingClientRect().right + 1).map((b) => b.textContent.trim()));
    assert.deepEqual(fora, [], `botões fora da caixa a ${largura}px`);
  }
  await fetch(base + '/api/settings', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ onlineUpdates: false }) });
  await page.close();
});

test('interface: acessibilidade fecha ao clicar fora, guarda na biblioteca e largar um ficheiro em qualquer página abre «Adicionar»', { skip, timeout: 90000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('#a11yTop');
  await page.click('#a11yTop');
  await page.waitForSelector('#dlg[open]');
  await page.click('label.opt:has-text("Papel creme")');
  await page.click('label.switch:has-text("Botões maiores")'); // opções com duas alternativas são interruptores
  await page.waitForFunction(() => document.documentElement.dataset.tap === 'large'); // a mudança faz uma transição
  await page.click('label.switch:has-text("Botões maiores")');
  await page.waitForFunction(() => !document.documentElement.dataset.tap);
  await page.waitForTimeout(900); // a onda de cores demora um instante
  await page.mouse.click(5, 5); // fora da caixa
  await page.waitForFunction(() => !document.querySelector('#dlg').open, null, { timeout: 5000 });
  await page.waitForTimeout(600);
  const guardado = await (await fetch(base + '/api/settings')).json();
  assert.equal(guardado.a11y?.theme, 'sepia', 'a escolha ficou guardada na biblioteca');
  // sem armazenamento local, a escolha volta da biblioteca
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'sepia', null, { timeout: 5000 });
  // largar um ficheiro noutra página
  await page.goto(`${base}/#/library`);
  await page.waitForSelector('#view');
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['Texto sobre arrendamento urbano.'], 'largado.txt', { type: 'text/plain' }));
    document.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
  });
  await page.waitForSelector('[data-basics]', { timeout: 15000 });
  assert.equal(await page.evaluate(() => location.hash), '#/upload');
  await fetch(base + '/api/settings', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a11y: { theme: 'light' } }) });
  await page.close();
});

test('interface: o nome da app leva ao painel (sem botão «Painel») e o menu esconde-se e volta com o botão pequeno', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/library`);
  await page.waitForSelector('#sideToggle');
  assert.equal(await page.locator('.menu-esq nav a', { hasText: /^Painel$/ }).count(), 0);
  await page.click('.brand');
  await page.waitForFunction(() => location.hash === '#/' || location.hash === '');
  await page.click('#sideToggle');
  await page.waitForFunction(() => document.documentElement.dataset.side === 'hidden');
  assert.equal(await page.locator('.menu-esq').isVisible(), false);
  assert.equal(await page.getAttribute('#sideToggle', 'aria-expanded'), 'false');
  await page.reload();
  await page.waitForSelector('#sideToggle');
  assert.equal(await page.locator('.menu-esq').isVisible(), false, 'continua escondido depois de recarregar');
  await page.click('#sideToggle');
  await page.waitForFunction(() => !document.documentElement.dataset.side);
  assert.equal(await page.locator('.menu-esq').isVisible(), true);
  await page.close();
});

test('interface: «Juntar à minha biblioteca» acrescenta o que falta de uma cópia, sem repetir, e o cartão «Levar a biblioteca» aparece', { skip, timeout: 90000 }, async () => {
  const page = await ctx.newPage();
  const zip = Buffer.from(await (await fetch(base + '/api/backup')).arrayBuffer());
  const antes = (await (await fetch(base + '/api/search?q=&pageSize=100')).json()).total;
  await page.goto(`${base}/#/manutencao`);
  await page.waitForSelector('#trocar');
  assert.match(await page.textContent('#trocar'), /Juntar à minha biblioteca/);
  await page.setInputFiles('#mergePick', { name: 'copia.zip', mimeType: 'application/zip', buffer: zip });
  await page.waitForSelector('dialog[open] button[value="ok"]', { timeout: 10000 });
  assert.match(await page.textContent('dialog[open]'), /Nada do que já tem é substituído/);
  assert.equal(await page.locator('dialog[open] button.danger').count(), 0, 'juntar não é uma ação destrutiva');
  await page.click('dialog[open] button[value="ok"]');
  await page.waitForSelector('.toast', { timeout: 20000 });
  assert.match(await page.textContent('.toast'), /Juntado: 0 documentos novos, \d+ já existiam|Juntado: 0 documentos novos, 1 já existia/);
  assert.equal((await (await fetch(base + '/api/search?q=&pageSize=100')).json()).total, antes, 'nada se repetiu');
  await page.close();
});

/* ----- melhorias de interface: menu, avisos, tabela, guardar sem rever e língua ----- */
test('interface: o estilo do leitor de PDF não repinta o menu da esquerda (ficava branco e ilegível depois de abrir um documento)', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/library`);
  await page.waitForSelector('.menu-esq');
  const cor = () => page.evaluate(() => { const s = getComputedStyle(document.querySelector('.menu-esq')); return [s.backgroundColor, s.position, s.width]; });
  const antes = await cor();
  await page.addStyleTag({ url: `${base}/vendor/pdfjs/web/pdf_viewer.css` }); // é o que o leitor carrega ao abrir um PDF
  await page.waitForTimeout(400);
  assert.deepEqual(await cor(), antes, 'o menu mudou de cor, posição ou largura');
  assert.notEqual(antes[0], 'rgb(255, 255, 255)');
  await page.close();
});

test('interface: cada aviso do painel tem um × que o fecha e continua fechado ao mudar de página', { skip, timeout: 60000 }, async () => {
  // um prazo para amanhã garante que há pelo menos um aviso no painel, seja qual for o estado das outras provas
  const amanha = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  await fetch(`${base}/api/deadlines`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Prazo para amanhã', date: amanha, kind: 'prazo', remindDays: 5 }) });
  const page = await ctx.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('.notice-x');
  const n = await page.locator('.notice-x').count();
  assert.ok(n >= 1);
  await page.locator('.notice-x').first().click();
  assert.equal(await page.locator('.notice-x').count(), n - 1);
  await page.evaluate(() => { location.hash = '#/library'; });
  await page.waitForSelector('#view h1');
  await page.evaluate(() => { location.hash = '#/'; });
  await page.waitForSelector('.hero');
  await page.waitForTimeout(500);
  assert.equal(await page.locator('.notice-x').count(), n - 1, 'o aviso fechado voltou a aparecer');
  await page.evaluate(() => sessionStorage.clear());
  await page.close();
});

test('interface: com todas as colunas a tabela da biblioteca cabe na largura, e o menu escondido dá-lhe mais espaço', { skip, timeout: 60000 }, async () => {
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem('jx.cols', JSON.stringify(['author', 'nature', 'date', 'tribunal', 'relator', 'keywords', 'tags'])));
  await page.goto(`${base}/#/library`);
  await page.waitForSelector('table.docs');
  const medir = () => page.evaluate(() => { const t = document.querySelector('table.docs'); const w = t.closest('.tablewrap'); return { tabela: t.scrollWidth, caixa: w.clientWidth, pagina: document.documentElement.scrollWidth, janela: innerWidth }; });
  let m = await medir();
  assert.ok(m.tabela <= m.caixa + 1, `a tabela tem deslocação lateral (${m.tabela} > ${m.caixa})`);
  assert.ok(m.pagina <= m.janela + 1, 'a página tem deslocação lateral');
  const larguraAntes = m.caixa;
  await page.click('#sideClose');
  await page.waitForTimeout(400);
  assert.equal(await page.isVisible('.menu-esq'), false);
  assert.ok(await page.isVisible('.topbrand'), 'sem menu, o logótipo aparece no topo');
  m = await medir();
  assert.ok(m.caixa > larguraAntes, 'a tabela não ganhou espaço');
  assert.ok(m.tabela <= m.caixa + 1);
  await page.click('#sideToggle');
  await page.waitForTimeout(400);
  assert.equal(await page.isVisible('.menu-esq'), true);
  await page.close();
});

test('interface: «Guardar já, sem rever» guarda com a etiqueta «Por rever» e deixa os repetidos na lista', { skip, timeout: 90000 }, async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/upload`);
  await page.waitForSelector('#autoSave');
  await page.check('#autoSave');
  const ficheiro = (nome) => ({ name: nome, mimeType: 'text/plain', buffer: Buffer.from('Acórdão do Tribunal da Relação do Porto sobre a responsabilidade do locador. '.repeat(30) + nome, 'utf8') });
  await page.setInputFiles('#pick', ficheiro('sem-rever-a.txt'));
  await page.waitForFunction(() => [...document.querySelectorAll('.up-card .status')].some((s) => s.textContent === 'Guardado'), null, { timeout: 30000 });
  const facets = await (await fetch(`${base}/api/facets`)).json();
  assert.ok(facets.tags.some((t) => t.value === 'Por rever'), 'o documento não ficou com a etiqueta «Por rever»');
  // o mesmo conteúdo outra vez: é repetido e fica na lista para decidir
  await page.reload();
  await page.waitForSelector('#autoSave');
  assert.ok(await page.isChecked('#autoSave'), 'a escolha devia ficar guardada');
  await page.setInputFiles('#pick', ficheiro('sem-rever-a.txt'));
  await page.waitForSelector('.up-card');
  await page.waitForTimeout(2500);
  const estados = await page.locator('.up-card .status').allTextContents();
  assert.deepEqual(estados, ['Por guardar']);
  await page.evaluate(() => localStorage.removeItem('jurisindex.guardarSemRever'));
  await page.close();
});

test('interface: em inglês o menu, a barra do topo e o painel passam a inglês, e a língua escolhe-se na janela de acessibilidade', { skip, timeout: 60000 }, async () => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  const page = await c.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(`${base}/#/`);
  await page.waitForSelector('.hero');
  await page.click('#a11yTop');
  await page.click('[data-lang="en"]'); // recarrega a página já em inglês
  await page.waitForSelector('.hero');
  await page.waitForTimeout(800);
  const nav = await page.locator('.menu-esq nav a').allTextContents();
  for (const t of ['Library', 'Favourites', 'Collections', 'Deadlines', 'Advanced search', 'Bin', 'Maintenance']) assert.ok(nav.some((x) => x.trim() === t), `falta «${t}» no menu: ${nav.join(' | ')}`);
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.match(await page.locator('.hero h1').innerText(), /Your legal library/);
  await page.evaluate(() => { location.hash = '#/library'; });
  await page.waitForSelector('table.docs');
  await page.waitForTimeout(500);
  assert.match(await page.locator('#view h1').first().innerText(), /^Library$/);
  assert.deepEqual(erros, []);
  await c.close();
});

test('interface: nenhuma classe do nosso CSS coincide com uma regra global do estilo do leitor de PDF (foi assim que o menu ficou branco)', { skip, timeout: 60000 }, async () => {
  const pdfCss = fs.readFileSync(path.join(path.dirname(require.resolve('pdfjs-dist/package.json')), 'web', 'pdf_viewer.css'), 'utf8');
  const nossas = new Set([...fs.readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8').matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]));
  const page = await ctx.newPage();
  // classes com que começam os seletores do estilo do leitor (as outras só valem dentro de uma classe dele)
  const globais = await page.evaluate((css) => {
    const folha = new CSSStyleSheet(); folha.replaceSync(css);
    const out = new Set();
    const ver = (regras) => { for (const r of regras) { if (r.selectorText !== undefined) { for (const sel of r.selectorText.split(',')) { const m = /^\s*(?:[a-z]+)?\.([A-Za-z_][\w-]*)/.exec(sel); if (m) out.add(m[1]); } } else if (r.cssRules) ver(r.cssRules); } };
    ver(folha.cssRules);
    return [...out];
  }, pdfCss);
  await page.close();
  const PERMITIDAS = new Set(['textLayer']); // desenhamos nós a camada de texto do leitor, de propósito
  const choques = globais.filter((c) => nossas.has(c) && !PERMITIDAS.has(c));
  assert.deepEqual(choques, [], 'classes nossas que o estilo do leitor de PDF também define: ' + choques.join(', '));
});

test('interface: «Guardar já, sem rever» junta todos à categoria e à coleção escolhidas', { skip, timeout: 90000 }, async () => {
  const col = (await (await fetch(`${base}/api/collections`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Coleção do guardar já' }) })).json()).id;
  const page = await ctx.newPage();
  await page.goto(`${base}/#/upload`);
  await page.waitForSelector('#autoSave');
  assert.equal(await page.isVisible('#autoCat'), false, 'os campos só aparecem com a opção ligada');
  await page.check('#autoSave');
  await page.waitForSelector('#autoCol option[value="' + col + '"]', { state: 'attached' });
  await page.fill('#autoCat', 'Arrendamento');
  await page.selectOption('#autoCol', String(col));
  await page.setInputFiles('#pick', { name: 'comum.txt', mimeType: 'text/plain', buffer: Buffer.from('Parecer sobre a denúncia do contrato de arrendamento comercial pelo senhorio. '.repeat(30), 'utf8') });
  await page.waitForFunction(() => [...document.querySelectorAll('.up-card .status')].some((s) => s.textContent === 'Guardado'), null, { timeout: 30000 });
  const c = (await (await fetch(`${base}/api/collections`)).json()).find((x) => x.id === col);
  assert.equal(c.n, 1, 'o documento não ficou na coleção');
  const r = await (await fetch(`${base}/api/search?${new URLSearchParams({ category: 'Arrendamento' })}`)).json();
  assert.ok(r.results.some((d) => /arrendamento/i.test(d.category)), 'o documento não ficou na categoria');
  await page.evaluate(() => localStorage.removeItem('jurisindex.guardarSemRever'));
  await page.close();
});

test('interface: num sistema que não está em português pergunta a língua uma vez, e lembra-se da resposta', { skip, timeout: 60000 }, async () => {
  const quer = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-GB' });
  let page = await quer.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('#dlg[open]');
  assert.match(await page.locator('#dlg').innerText(), /Language/);
  await page.click('#dlg .row button.primary'); // Use English
  await page.waitForSelector('.hero');
  await page.waitForTimeout(600);
  assert.match(await page.locator('.hero h1').innerText(), /Your legal library/);
  await quer.close();

  const nao = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-GB' });
  page = await nao.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('#dlg[open]');
  await page.click('#dlg .row button:not(.primary)'); // Continuar em português
  await page.waitForSelector('.hero');
  assert.match(await page.locator('.hero h1').innerText(), /A sua biblioteca jurídica/);
  await page.reload();
  await page.waitForSelector('.hero');
  assert.equal(await page.locator('#dlg[open]').count(), 0, 'não devia voltar a perguntar');
  await nao.close();

  const pt = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  page = await pt.newPage();
  await page.goto(`${base}/#/`);
  await page.waitForSelector('.hero');
  assert.equal(await page.locator('#dlg[open]').count(), 0, 'em português não pergunta');
  await pt.close();
});

test('interface: em inglês o tutorial aparece em inglês e as descrições das páginas não ficam por traduzir', { skip, timeout: 120000 }, async () => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  await c.addInitScript(() => { try { localStorage.setItem('jurisindex.lang', 'en'); } catch { /* quadros isolados (a pré-visualização) não têm armazenamento */ } });
  const page = await c.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message + ' @ ' + page.url() + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto(`${base}/#/ajuda`);
  await page.waitForSelector('#replayTutorial');
  await page.click('#replayTutorial');
  await page.waitForSelector('#tutorial');
  const { WORDS } = await import('../public/i18n-en.js');
  const passos = (await import('../public/tutorial-en.js')).default; // os textos em inglês vêm dos ficheiros de tradução
  assert.match(await page.locator('#tutCount').textContent(), /^Step 1 of 14$/);
  assert.equal(await page.locator('#tutTitle').innerText(), passos[0].title);
  assert.equal(await page.locator('#tutSkip').innerText(), WORDS['Já sei como a app funciona']);
  await page.click('#tutNext');
  await page.waitForTimeout(500);
  assert.equal(await page.locator('#tutTitle').innerText(), passos[1].title);
  await page.click('#tutSkip');
  // parágrafos descritivos das páginas (os dados do utilizador ficam em tabelas e listas, não em parágrafos soltos)
  const por = [];
  for (const rota of ['prazos', 'clausulas', 'comparar', 'decisoes', 'colecoes', 'manutencao', 'upload', 'excertos', 'lixeira', 'audiencia', 'organizar', 'artigos', 'duplicados', 'diagnostico', 'rever']) {
    await page.goto(`${base}/#/${rota}`);
    await page.waitForTimeout(700);
    por.push(...(await page.evaluate((r) => [...document.querySelectorAll('#view p:not(.clause-body), #view label, #view summary')].flatMap((p) => [...p.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue.replace(/\s+/g, ' ').trim())).filter((t) => t.length >= 25 && !/[“«]/.test(t) && /[ãõç]|\b(não|para|que|uma|dos|das|pode|ainda)\b/i.test(t)).map((t) => r + ': ' + t), rota)));
  }
  assert.deepEqual(por, [], 'texto por traduzir:\n' + por.join('\n'));
  assert.deepEqual(erros, []);
  await c.close();
});

test('interface: em inglês a página de ajuda mostra as perguntas e os atalhos em inglês', { skip, timeout: 60000 }, async () => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  await c.addInitScript(() => { try { localStorage.setItem('jurisindex.lang', 'en'); } catch { /* quadros isolados não têm armazenamento */ } });
  const page = await c.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(`${base}/#/ajuda`);
  await page.waitForSelector('.faq details');
  const perguntas = (await import('../public/help-en.js')).default.map((p) => p[0]);
  const vistas = await page.locator('.faq summary').allTextContents();
  assert.deepEqual(vistas, perguntas);
  await page.locator('.faq summary').first().click();
  assert.match(await page.locator('.faq details[open] .faqbody').first().innerText(), /drag the files/);
  const atalhos = await page.locator('.kv dd').allTextContents();
  const porTraduzir = atalhos.filter((t) => /[ãõç]|\b(na|nos|nas|para|ou|uma?)\b/i.test(t));
  assert.deepEqual(porTraduzir, [], 'atalhos por traduzir');
  assert.deepEqual(erros, []);
  await c.close();
});

test('interface: em inglês o erro de um ficheiro vazio aparece em inglês no cartão de carregamento', { skip, timeout: 60000 }, async () => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  await c.addInitScript(() => { try { localStorage.setItem('jurisindex.lang', 'en'); } catch { /* quadros isolados não têm armazenamento */ } });
  const page = await c.newPage();
  await page.goto(`${base}/#/upload`);
  await page.waitForSelector('#pick', { state: 'attached' });
  await page.setInputFiles('#pick', { name: 'vazio.txt', mimeType: 'text/plain', buffer: Buffer.alloc(0) });
  // um ficheiro recusado (aqui, vazio) tem de ficar à vista: antes o passo 3 ficava fechado e a pessoa não via nada
  await page.waitForSelector('.up-card .notice.err', { state: 'visible', timeout: 15000 });
  assert.ok(await page.locator('#step3').evaluate((d) => d.open), 'o passo 3 devia abrir-se');
  assert.match(await page.locator('.up-card').first().innerText(), /Not added[\s\S]*The file is empty\./);
  await c.close();
});

test('interface: um ficheiro que o servidor recusa por inteiro (acima do limite) fica num cartão visível, em inglês', { skip, timeout: 60000 }, async () => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  await c.addInitScript(() => { try { localStorage.setItem('jurisindex.lang', 'en'); } catch { /* quadros isolados não têm armazenamento */ } });
  const page = await c.newPage();
  await page.route('**/api/uploads', (r) => r.fulfill({ status: 413, contentType: 'application/json', body: JSON.stringify({ error: 'O ficheiro excede o limite de 100 MB.' }) }));
  await page.goto(`${base}/#/upload`);
  await page.waitForSelector('#pick', { state: 'attached' });
  await page.setInputFiles('#pick', { name: 'enorme.txt', mimeType: 'text/plain', buffer: Buffer.from('conteúdo') });
  await page.waitForSelector('.up-card .notice.err', { state: 'visible', timeout: 15000 });
  assert.ok(await page.locator('#step3').evaluate((d) => d.open), 'o passo 3 devia abrir-se');
  assert.match(await page.locator('.up-card').first().innerText(), /Not added[\s\S]*exceeds the 100 MB limit/);
  await c.close();
});

test('interface: a manutenção avisa quando a pasta vigiada não está acessível (e em inglês também)', { skip, timeout: 60000 }, async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'juris-ausente-'));
  const put = (b) => fetch(`${base}/api/watch`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
  assert.equal((await put({ enabled: true, folder: pasta })).status, 200);
  fs.rmSync(pasta, { recursive: true, force: true });
  try {
    for (const [lang, re] of [['pt', /não está acessível/], ['en', /not accessible/]]) {
      const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
      await c.addInitScript((l) => { try { localStorage.setItem('jurisindex.lang', l); } catch { /* quadros isolados não têm armazenamento */ } }, lang);
      const page = await c.newPage();
      await page.goto(`${base}/#/manutencao`);
      await page.waitForSelector('#watchMissing', { state: 'attached', timeout: 15000 });
      assert.match(await page.locator('#watchMissing').textContent(), re);
      await c.close();
    }
  } finally { await put({ enabled: false, folder: '' }); }
});

test('interface: em inglês traduz a natureza («Sentença») mas deixa em paz os títulos de documentos e prazos com o mesmo texto', { skip, timeout: 60000 }, async () => {
  const f = new FormData();
  f.append('files', new Blob([Buffer.from('Sentença do tribunal sobre uma renda em atraso.', 'utf8')]), 'sentenca.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  const r = await fetch(base + '/api/documents', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'Contestação', nature: 'Sentença' }) });
  const doc = await r.json();
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  await c.addInitScript(() => { try { localStorage.setItem('jurisindex.lang', 'en'); } catch { /* quadros isolados não têm armazenamento */ } });
  const page = await c.newPage();
  await page.goto(`${base}/#/library`);
  const linha = page.locator('tr', { has: page.locator(`a.doc-title[href="#/doc/${doc.id}"]`) });
  await linha.waitFor({ state: 'attached', timeout: 15000 });
  const txt = await linha.evaluate((e) => e.textContent);
  assert.match(txt, /Contestação/, 'o título do documento não se traduz');
  assert.doesNotMatch(txt, /Defence/);
  assert.match(txt, /First-instance judgment/, 'a natureza traduz-se');
  await page.goto(`${base}/#/doc/${doc.id}`);
  await page.waitForFunction(() => document.querySelector('#docTitle')?.textContent);
  assert.equal(await page.locator('#docTitle').textContent(), 'Contestação');
  await page.goto(`${base}/#/prazos`);
  await page.waitForSelector('.dl', { state: 'attached', timeout: 15000 });
  const prazos = (await page.locator('.dl').allTextContents()).join(' ');
  assert.match(prazos, /Contestação/, 'o título do prazo não se traduz');
  assert.doesNotMatch(prazos, /Defence/);
  await c.close();
});

test('interface: em inglês as linhas compostas (prazos com coleção e página de audiência) saem inteiras em inglês e os tamanhos usam o ponto decimal', { skip, timeout: 90000 }, async () => {
  const J = { 'content-type': 'application/json' };
  const col = (await (await fetch(base + '/api/collections', { method: 'POST', headers: J, body: JSON.stringify({ name: 'Processo 77/2030' }) })).json()).id;
  const dia = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
  await fetch(base + '/api/deadlines', { method: 'POST', headers: J, body: JSON.stringify({ title: 'Audiência de julgamento', date: dia, kind: 'audiência', collectionId: col }) });
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  await c.addInitScript(() => { try { localStorage.setItem('jurisindex.lang', 'en'); } catch { /* quadros isolados não têm armazenamento */ } });
  const page = await c.newPage();
  await page.goto(`${base}/#/prazos`);
  await page.waitForSelector('.dl', { state: 'attached', timeout: 15000 });
  const linha = page.locator('.dl', { hasText: 'Audiência de julgamento' }).first();
  await linha.waitFor({ state: 'attached', timeout: 15000 });
  await page.waitForFunction(() => /hearing · \d+ days left/.test(document.body.innerText), null, { timeout: 15000 });
  const t = (await linha.textContent()).replace(/\s+/g, ' ');
  assert.match(t, /\((Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\) · hearing · 5 days left · Processo 77\/2030/, t);
  await page.goto(`${base}/#/audiencia?collection=${col}`);
  await page.waitForSelector('h1', { state: 'attached', timeout: 15000 });
  await page.waitForFunction(() => /Hearing:/.test(document.body.innerText), null, { timeout: 15000 });
  assert.doesNotMatch(await page.evaluate(() => document.body.innerText), /Audiência:/);
  const tamanhos = await page.evaluate(async () => { const m = await import('/core.js'); return [m.fmtSize(1536 * 1024), m.fmtSize(2048)]; });
  assert.deepEqual(tamanhos, ['1.5 MB', '2 KB']);
  await page.evaluate(() => localStorage.setItem('jurisindex.lang', 'pt'));
  const pt = await page.evaluate(async () => { const m = await import('/core.js'); return m.fmtSize(1536 * 1024); });
  assert.equal(pt, '1,5 MB', 'em português a vírgula decimal mantém-se');
  await c.close();
});

test('interface: em inglês as linhas de resultados, os cartões iniciais e o histórico de alterações saem em inglês, com os dados do utilizador intactos', { skip, timeout: 120000 }, async () => {
  const J = { 'content-type': 'application/json' };
  const f = new FormData();
  f.append('files', new Blob([Buffer.from('Acórdão sobre usucapião e posse de boa-fé do prédio rústico. '.repeat(30), 'utf8')]), 'usucapiao.txt');
  const u = (await (await fetch(base + '/api/uploads', { method: 'POST', body: f })).json())[0];
  const doc = await (await fetch(base + '/api/documents', { method: 'POST', headers: J, body: JSON.stringify({ uploadId: u.uploadId, ...u.suggestions, title: 'Acórdão da usucapião', nature: 'Jurisprudência', tribunal: 'Tribunal da Relação de Évora', author: 'Maria Helena Antunes', date: '2021-03-14' }) })).json();
  await fetch(`${base}/api/documents/${doc.id}/field`, { method: 'PATCH', headers: J, body: JSON.stringify({ field: 'nature', value: 'Parecer' }) });
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-PT' });
  await c.addInitScript(() => { try { localStorage.setItem('jurisindex.lang', 'en'); } catch { /* quadros isolados não têm armazenamento */ } });
  const page = await c.newPage();
  const texto = () => page.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const r = []; let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (p && !p.closest('[data-no-i18n], script, style')) r.push(n.nodeValue.replace(/\s+/g, ' ').trim()); }
    return r.filter(Boolean).join(' | ');
  });
  // resultados da pesquisa
  await page.goto(`${base}/#/library?q=usucapi%C3%A3o`);
  await page.waitForFunction(() => /Opinion/.test(document.body.innerText), null, { timeout: 15000 });
  let t = await texto();
  assert.match(t, /Opinion/);
  assert.match(t, /Maria Helena Antunes/, 'o nome do autor mantém-se');
  assert.doesNotMatch(t, /\bParecer\b/, 'a natureza não fica em português');
  // cartões da página inicial
  await page.goto(`${base}/#/`);
  await page.waitForFunction(() => /Opinion|Recent|recent/.test(document.body.innerText), null, { timeout: 15000 });
  t = await texto();
  assert.doesNotMatch(t, /\b(Natureza|Jurisprudência|Legislação|adicionados|guardados)\b/, 'a página inicial não deixa vocabulário em português: ' + t.slice(0, 300));
  // histórico de alterações da ficha
  await page.goto(`${base}/#/doc/${doc.id}`);
  await page.waitForSelector('#histBox', { state: 'attached', timeout: 15000 });
  await page.evaluate(() => { document.querySelector('#histBox').open = true; });
  await page.waitForFunction(() => /Type|Nature/.test(document.querySelector('#histBody')?.innerText || ''), null, { timeout: 15000 });
  const h = (await page.locator('#histBody').innerText()).replace(/\s+/g, ' ');
  assert.doesNotMatch(h, /\b(Natureza|de|para)\b/, 'o histórico traduz os nomes dos campos: ' + h);
  assert.match(h, /Case law|Jurisprudência/, 'os valores antigos aparecem');
  await c.close();
});
