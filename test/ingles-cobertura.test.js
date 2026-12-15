// Garante que os avisos e as janelas de confirmação escritos no código têm tradução para a interface em inglês.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORDS, PATTERNS, INLINE } from '../public/i18n-en.js';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const ficheiros = [...fs.readdirSync(raiz).filter((f) => f.endsWith('.js')).map((f) => path.join(raiz, f)), ...fs.readdirSync(path.join(raiz, 'views')).map((f) => path.join(raiz, 'views', f))];
const IGNORAR = /i18n|tutorial-en|help-en|shortcuts/;

// tradução como a faz a interface (public/i18n.js): texto exato, padrões e, por fim, as substituições em linha
const traduz = (t) => {
  if (WORDS[t] !== undefined) return WORDS[t];
  for (const [re, fn] of PATTERNS) { const m = re.exec(t); if (m) { try { const r = fn(m, traduz); if (r) return r; } catch { /* ignora */ } } }
  let r = t;
  for (const [re, to] of INLINE) r = r.replace(re, to);
  return r;
};
// sobras de português num texto «traduzido» (os nomes entre aspas, de documentos ou de diplomas, não contam)
const SOBRAS = /[ãõçáàâéêíóôú]|\b(de|da|dos|das|para|não|uma?|com|por|ou|mais|sem|pode|ainda|já|aqui|todos|todas|está|são|foi|os|em|que|definitivamente)\b/i;
const traduzido = (t) => {
  const r = traduz(t);
  return r !== t && !SOBRAS.test(r.replace(/«[^»]*»|“[^”]*”|‘[^’]*’|Diário da República|Questão, Decisão, Fundamento|Língua \/ Language/g, ''));
};

test('inglês: todos os avisos e janelas de confirmação do código têm tradução', () => {
  const sem = [];
  for (const f of ficheiros) {
    if (IGNORAR.test(f)) continue;
    const src = fs.readFileSync(f, 'utf8');
    const textos = [];
    for (const m of src.matchAll(/\b(?:toast|announce)\(\s*(['`])((?:\\.|(?!\1)[^\\])*)\1/g)) textos.push(m[2]);
    for (const m of src.matchAll(/\b(?:confirmDlg|dialog)\(\s*\{?\s*(?:title:\s*)?(['`])((?:\\.|(?!\1)[^\\])*)\1(?:\s*,\s*(['`])((?:\\.|(?!\3)[^\\])*)\3)?/g)) textos.push(m[2], m[4]);
    for (const bruto of textos) {
      if (!bruto) continue;
      const t = bruto.replace(/\\'/g, "'");
      if (t.includes('${') || !/\p{L}/u.test(t) || /[«\s:]$/.test(t)) continue; // textos dinâmicos: o resto vem de uma variável
      if (t === 'Language / Língua') continue; // está nas duas línguas de propósito
      if (!traduzido(t)) sem.push(`${path.basename(f)}: ${t}`);
    }
  }
  assert.deepEqual(sem, [], 'avisos sem tradução para inglês:\n' + sem.join('\n'));
});

test('inglês: as mensagens de erro do servidor têm tradução', () => {
  const src = path.join(raiz, '..', 'src');
  const sem = [];
  for (const f of fs.readdirSync(src).filter((x) => x.endsWith('.js'))) {
    const texto = fs.readFileSync(path.join(src, f), 'utf8');
    for (const m of texto.matchAll(/(?:httpErr\(\d+,\s*|new (?:Error|FileError)\(|error:\s*)(['`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
      const t = m[2].replace(/\\\\/g, '\\').replace(/(«|“|\\"|')\$\{[^}]*\}/g, '$1exemplo.pdf').replace(/\$\{[^}]*\}/g, '1').replace(/\\'/g, "'");
      if (!/\p{L}/u.test(t) || t.length < 6 || /[:\s]$/.test(t) || /^[A-Za-z_ ]+$/.test(t)) continue; // textos só em inglês ou dinâmicos
      if (!traduzido(t)) sem.push(`${f}: ${t}`);
    }
  }
  // varrimento geral: qualquer frase em português escrita no servidor tem de ter tradução, exceto as que são conteúdo (documentos gerados, instruções ao modelo, registos)
  const GERADOS = /^(prep|summary|excerpts-export|docstr)\.js$/;
  const CONTEUDO = /^(UPDATE|SELECT|INSERT|DELETE)\b|^(Indica a página|Pergunta:|Evita|Resume|Responde)|^(Sem atividade|Importado de um pacote|Referências importadas|Não foi possível abrir o instalador)/;
  for (const f of fs.readdirSync(src).filter((x) => x.endsWith('.js') && !GERADOS.test(x))) {
    fs.readFileSync(path.join(src, f), 'utf8').split('\n').forEach((l, i) => {
      const code = l.replace(/\s\/\/.*$/, '');
      if (/^\s*(\/\/|\*|\/\*)/.test(code)) return;
      for (const m of code.matchAll(/(['`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
        const t = m[2].replace(/\\\\/g, '\\').replace(/\\'/g, "'").replace(/\$\{[^}]*\}/g, '1');
        if (t.length < 14 || !t.includes(' ') || !/[.!?]$/.test(t) || !/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(t) || CONTEUDO.test(t)) continue;
        if (/\b(the|and|for|with|from)\b/i.test(t) && !/[ãõçáéíóú]/.test(t)) continue;
        if (!traduzido(t) && !sem.includes(`${f}: ${t}`)) sem.push(`${f}:${i + 1}: ${t}`);
      }
    });
  }
  // erros do sistema de ficheiros (util.js) e da base de dados
  const util = fs.readFileSync(path.join(src, 'util.js'), 'utf8');
  const bloco = util.slice(util.indexOf('const FS_ERRORS'), util.indexOf('/** Aplica'));
  for (const m of bloco.matchAll(/: '((?:\\.|[^'\\])+)'/g)) if (!traduzido(m[1].replace(/\\'/g, "'"))) sem.push('util.js: ' + m[1]);
  if (!traduzido('Não foi possível criar a cópia nesse local. O caminho pode ser demasiado longo ou não permitir escrita.')) sem.push('util.js: cópia em caminho longo');
  // mensagens escolhidas por operadores ternários (o gestor de erros do servidor), que a pesquisa acima não vê
  for (const t of ['O ficheiro excede o limite de 100 MB.', 'Demasiados ficheiros de uma só vez.', 'Erro no carregamento.', 'Ocorreu um problema inesperado. Tente novamente; se persistir, reinicie a aplicação.']) if (!traduzido(t)) sem.push('server.js: ' + t);
  assert.deepEqual(sem, [], 'erros do servidor sem tradução para inglês:\n' + sem.join('\n'));
});

// nomes próprios, siglas e formatos que ficam iguais nas duas línguas
const NAO_TRADUZ = /^(Language \/ Língua|Your system is not set|Língua \/ Language|Use English|Continuar em português|English|Português|Enter|Ollama|RIS\b|BibTeX|Word \(DOCX\)|CSV|PDF|OCR|DOI|ECLI|URL|JurisIndex|Word|Excel|Zotero|https?:)/;

test('inglês: os textos fixos das páginas (todos os botões, dicas e mensagens de estado, tenham ou não acentos) têm tradução', () => {
  const sem = [];
  for (const f of ficheiros) {
    if (/i18n|tutorial|help|shortcuts/.test(path.basename(f))) continue;
    const src = fs.readFileSync(f, 'utf8');
    const cands = [];
    for (const m of src.matchAll(/>([^<>`${}\n]{4,}?)</g)) cands.push(m[1]);
    for (const m of src.matchAll(/\b(?:title|placeholder|aria-label|alt)="([^"${}]{4,})"/g)) cands.push(m[1]);
    for (const c of cands) {
      const t = c.replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
      if (t.length < 3 || !/\p{L}/u.test(t) || /'\s*[+:]|\\|[=|;{}\[\]^]|\?\?| \? |\.\w+\(|\w\.\w|'$|\($/.test(t)) continue; // pedaços de código e caminhos de exemplo
      if (NAO_TRADUZ.test(t)) continue;
      if (!traduzido(t)) sem.push(`${path.basename(f)}: ${t}`);
    }
  }
  assert.deepEqual(sem, [], 'textos das páginas sem tradução para inglês:\n' + sem.join('\n'));
});

test('inglês: percentagens e contagens usam a escrita inglesa', () => {
  // o mesmo caminho de tradução que a interface usa (public/i18n.js)
  const tr = (t) => {
    if (WORDS[t] !== undefined) return WORDS[t];
    for (const [re, fn] of PATTERNS) { const m = re.exec(t); if (m) { const r = fn(m, tr); if (r) return r; } }
    return t;
  };
  assert.equal(tr('Quase duplicado · 98 %'), 'Near duplicate · 98%');
  assert.equal(tr('0 %'), '0%');
  assert.equal(tr('6 KB · 5,440 caracteres pesquisáveis'), '6 KB · 5,440 searchable characters');
  assert.equal(tr('Nota guardada às 14:05.'), 'Note saved at 14:05.');
});

test('inglês: os textos escolhidos por operadores ternários dentro do HTML das páginas têm tradução', () => {
  const sem = [];
  for (const f of ficheiros) {
    if (/i18n|tutorial|help|shortcuts/.test(path.basename(f))) continue;
    fs.readFileSync(f, 'utf8').split('\n').forEach((linha, i) => {
      if (!/<(h\d|p|span|b|button|a|label|div|li|td|th|small|summary)\b/.test(linha)) return;
      for (const m of linha.matchAll(/[?:]\s*'((?:\\.|[^'\\\n$`])+)'/g)) {
        const t = m[1].replace(/\\'/g, "'").trim();
        if (t.length < 8 || !/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ¿«“]/.test(t) || !t.includes(' ') || NAO_TRADUZ.test(t) || /[=<>{}$]|\.\w|#\//.test(t)) continue;
        if (!traduzido(t)) sem.push(`${path.basename(f)}:${i + 1}: ${t}`);
      }
    });
  }
  assert.deepEqual(sem, [], 'textos (ternários) sem tradução para inglês:\n' + sem.join('\n'));
});

test('inglês: os rótulos de botões e de diálogos passados como argumentos (label, ok, título de confirmação) têm tradução', () => {
  const sem = [];
  for (const f of ficheiros) {
    if (/i18n|tutorial|help|shortcuts/.test(path.basename(f))) continue;
    fs.readFileSync(f, 'utf8').split('\n').forEach((linha, i) => {
      const cands = [];
      for (const m of linha.matchAll(/\b(?:label|ok|cancel|okLabel|hint|empty|text|title)\s*:\s*'((?:\\.|[^'\\\n$`])+)'/g)) cands.push(m[1]);
      for (const m of linha.matchAll(/confirmDlg\(\s*'((?:\\.|[^'\\\n])+)'\s*,\s*'((?:\\.|[^'\\\n])+)'(?:\s*,\s*'((?:\\.|[^'\\\n])+)')?/g)) cands.push(m[1], m[2], m[3]);
      for (const c of cands) {
        const t = String(c ?? '').replace(/\\'/g, "'").trim();
        if (t.length < 3 || !/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ¿«“]/.test(t) || NAO_TRADUZ.test(t) || /[=<>{}$]|\.\w|#\//.test(t)) continue;
        if (!traduzido(t)) sem.push(`${path.basename(f)}:${i + 1}: ${t}`);
      }
    });
  }
  assert.deepEqual(sem, [], 'rótulos sem tradução para inglês:\n' + sem.join('\n'));
});

test('inglês: a recusa de um formato não suportado traduz também a lista de formatos aceites', async () => {
  const { SUPPORTED_LIST } = await import('../src/extract.js');
  assert.ok(traduzido(`Formato ".xyz" não suportado. Use ${SUPPORTED_LIST}.`), traduz(`Formato ".xyz" não suportado. Use ${SUPPORTED_LIST}.`));
});
