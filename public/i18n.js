// Língua da interface: português (por omissão) ou inglês. A escolha fica guardada neste computador.
// O inglês traduz os textos fixos já desenhados no ecrã, em vez de mudar cada página: o que não tiver tradução fica em português.
const KEY = 'jurisindex.lang';

export const getLang = () => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'pt'; } catch { return 'pt'; } };
export const setLang = (l, recarregar = true) => { try { localStorage.setItem(KEY, l === 'en' ? 'en' : 'pt'); } catch { /* sem armazenamento: não muda */ } if (recarregar) location.reload(); };
/** Na primeira utilização, se o sistema não estiver em português, pergunta-se uma vez qual a língua (a resposta fica guardada). */
export const devePerguntarLingua = () => { try { return localStorage.getItem(KEY) === null && !/^pt/i.test(navigator.language || 'pt'); } catch { return false; } };
export const locale = () => (getLang() === 'en' ? 'en-GB' : 'pt-PT');

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
const SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/;
let dict = null;
const cache = new Map();

/** Traduz um bocado de texto; devolve o próprio texto se não houver tradução. */
function tr(text) {
  const t = text.trim();
  if (!t || !/\p{L}/u.test(t)) return text;
  let out = cache.get(t);
  if (out === undefined) {
    out = dict.WORDS[t];
    if (out === undefined) {
      for (const [re, fn] of dict.PATTERNS) {
        const m = re.exec(t);
        if (m) { const r = fn(m, tr); if (r) { out = r; break; } }
      }
    }
    if (out === undefined) { let r = t; for (const [re, to] of dict.INLINE) r = r.replace(re, to); if (r !== t) out = r; }
    out = out ?? t;
    cache.set(t, out);
  }
  return out === t ? text : text.replace(t, () => out);
}

function node(n) {
  if (n.nodeType === 3) {
    if (!n.parentElement || SKIP.test(n.parentElement.tagName) || n.parentElement.closest('[data-no-i18n]')) return;
    const v = tr(n.nodeValue);
    if (v !== n.nodeValue) n.nodeValue = v;
  } else if (n.nodeType === 1 && !n.closest('[data-no-i18n]')) {
    for (const a of ATTRS) { const v = n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }
    // os atributos (p. ex. o texto de ajuda de uma caixa de texto) traduzem-se sempre; o conteúdo de caixas de texto e de código fica como está
    if (!SKIP.test(n.tagName)) for (const c of n.childNodes) node(c);
  }
}

export async function initI18n() {
  if (getLang() !== 'en') return;
  dict = await import('./i18n-en.js');
  document.documentElement.lang = 'en';
  document.title = tr(document.title);
  node(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(node);
      else if (m.type === 'characterData') node(m.target);
      else if (m.type === 'attributes') node(m.target);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
