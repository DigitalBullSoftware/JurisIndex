/**
 * OCR em todos os idiomas instalados: lê uma imagem com uma frase em cada língua e confirma as palavras
 * principais, incluindo as acentuadas em português. Os idiomas que o instalador deixou de fora são ignorados.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { ocrFile, availableLangs } from '../src/ocr.js';

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'juris-ocr-idiomas-'));
const FRASES = {
  por: { linhas: ['O tribunal condenou o réu', 'ao pagamento da indemnização', 'por responsabilidade civil.'], esperado: [/tribunal/, /ré[ui]/, /indemniza[cç][aã]o/, /responsabilidade/] },
  eng: { linhas: ['The court dismissed the appeal', 'and ordered the defendant', 'to pay the damages.'], esperado: [/court/, /appeal/, /defendant/, /damages/] },
  fra: { linhas: ['Le tribunal a rejeté le recours', 'et condamné le défendeur', 'aux dépens de la procédure.'], esperado: [/tribunal/, /recours/, /d[eé]fendeur/, /proc[eé]dure/] },
  spa: { linhas: ['El tribunal desestimó el recurso', 'y condenó al demandado', 'al pago de las costas.'], esperado: [/tribunal/, /recurso/, /demandado/, /costas/] },
};

function imagem(linhas, nome) {
  const c = createCanvas(1400, 600), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#000'; g.font = '54px Arial';
  linhas.forEach((l, i) => g.fillText(l, 80, 160 + i * 120));
  const f = path.join(DIR, nome + '.png');
  fs.writeFileSync(f, c.toBuffer('image/png'));
  return f;
}

for (const [lang, { linhas, esperado }] of Object.entries(FRASES)) {
  const instalado = !!availableLangs()[lang];
  test(`OCR (${lang}): lê uma imagem com texto nesta língua`, { skip: instalado ? false : 'idioma não instalado', timeout: 120000 }, async () => {
    const [texto] = await ocrFile(imagem(linhas, lang), 'png', [''], [lang]);
    const t = texto.toLowerCase();
    // o OCR pode errar uma ou outra letra: basta acertar em pelo menos três das quatro palavras
    const certas = esperado.filter((re) => re.test(t)).length;
    assert.ok(certas >= 3, `só ${certas} de ${esperado.length} palavras lidas: «${texto.replace(/\s+/g, ' ')}»`);
  });
}

test('OCR: uma imagem em branco não devolve texto inventado', { timeout: 60000 }, async () => {
  const c = createCanvas(800, 400), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 800, 400);
  const f = path.join(DIR, 'branco.png');
  fs.writeFileSync(f, c.toBuffer('image/png'));
  const [texto] = await ocrFile(f, 'png', [''], ['por']);
  assert.ok(texto.trim().length < 5, `leu «${texto}» numa página em branco`);
});
