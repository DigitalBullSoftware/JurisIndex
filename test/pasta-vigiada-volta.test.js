// A pasta vigiada apanha um ficheiro acabado de chegar e recupera quando a pasta desaparece e volta (disco externo, rede).
process.env.JURIS_WATCH_STABLE_MS = '400';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.JURIS_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'juris-pv-'));
const DATA = process.env.JURIS_DATA;
const { app } = await import('../src/server.js');
const { closePools } = await import('../src/pool.js');
const { stopWatcher, startWatcher } = await import('../src/watch.js');
startWatcher((m) => m); // o servidor de testes não o arranca sozinho
let server, base;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'juris-pv-pasta-'));
before(() => new Promise((r) => { server = app.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${server.address().port}`; r(); }); }));
after(async () => {
  stopWatcher(); server.close(); server.closeAllConnections?.(); await closePools();
  for (const t of [DATA, dir]) try { fs.rmSync(t, { recursive: true, force: true }); } catch { /* Windows pode manter ficheiros abertos */ }
});
const J = { 'content-type': 'application/json' };
const total = async () => (await (await fetch(base + '/api/stats')).json()).total;
const esperar = async (cond, ms = 15000) => { const fim = Date.now() + ms; while (Date.now() < fim) { if (await cond()) return true; await new Promise((r) => setTimeout(r, 200)); } return false; };
const texto = (n) => `Documento ${n} da pasta vigiada. Responsabilidade civil e cláusula penal. `.repeat(30);

test('pasta vigiada: um ficheiro acabado de chegar é importado quando estabiliza e a vigilância refaz-se se a pasta voltar', { timeout: 60000 }, async () => {
  fs.writeFileSync(path.join(dir, 'um.txt'), texto(1)); // ainda «fresco» quando a vigilância arranca
  const r = await fetch(base + '/api/watch', { method: 'PUT', headers: J, body: JSON.stringify({ enabled: true, folder: dir }) });
  assert.equal(r.status, 200);
  assert.ok(await esperar(async () => (await total()) === 1), 'o ficheiro fresco devia ser importado depois de estabilizar');
  // a pasta desaparece e volta com um ficheiro novo
  fs.rmSync(dir, { recursive: true, force: true });
  await new Promise((r2) => setTimeout(r2, 2500));
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'dois.txt'), texto(2));
  assert.ok(await esperar(async () => (await total()) === 2), 'depois de a pasta voltar, o ficheiro novo devia ser importado');
});
