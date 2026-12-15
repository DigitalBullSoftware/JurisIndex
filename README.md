# JurisIndex

**English** · [Português](#português)

<!-- idioma:en -->

[![CI](https://img.shields.io/github/actions/workflow/status/DigitalBullSoftware/JurisIndex/ci.yml?branch=main&label=CI&logo=github)](https://github.com/DigitalBullSoftware/JurisIndex/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/DigitalBullSoftware/JurisIndex?label=release&color=orange)](https://github.com/DigitalBullSoftware/JurisIndex/releases/latest)
[![licence](https://img.shields.io/badge/licence-PolyForm%20Noncommercial%201.0.0-blue)](LICENSE)
[![platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078D4?logo=windows&logoColor=white)](#how-to-install-windows)
[![node](https://img.shields.io/badge/node.js-24-339933?logo=nodedotjs&logoColor=white)](package.json)
[![electron](https://img.shields.io/badge/electron-desktop%20app-47848F?logo=electron&logoColor=white)](main.cjs)
[![search](https://img.shields.io/badge/search-SQLite%20FTS5-003B57?logo=sqlite&logoColor=white)](src/db.js)
[![ocr](https://img.shields.io/badge/OCR-PT%20%C2%B7%20EN%20%C2%B7%20FR%20%C2%B7%20ES-8A2BE2)](src/ocr.js)
[![network](https://img.shields.io/badge/network-local%20only-brightgreen)](#are-your-documents-safe)
[![language](https://img.shields.io/badge/app%20language-PT--PT%20%C2%B7%20EN-lightgrey)](#language)

**Your legal library on your own computer.** Keep judgments, opinions, articles, contracts and e-mails in one place and find anything in seconds, even a sentence buried in a 200-page PDF.

It works **only on your computer**: your documents never leave it and are never sent to any online service. No account and no password needed.

> The app is in European Portuguese (it is built for Portuguese lawyers and researchers) and has a complete English interface (menus, help, tutorial, messages and the files it generates) that you can choose under Accessibility → Language. Your own documents stay in the language they are written in. This README and the release notes are provided in English first, then in Portuguese.

## What it is for

- **Store** your documents (PDF, Word, e-mails, web pages, photos of pages) and sort them by subject, case or client.
- **Find** a document by typing a word or a phrase. The app searches titles, your notes and **the full text** of every file, and shows the page where the text appears.
- **Highlight and annotate** the important passages (the "excerpts") and come back to them whenever you need, with the right page and citation.
- **Never miss a deadline:** it calculates deadlines (working days, public holidays, court holidays) and warns you on the home screen.
- **Prepare a hearing** or a case: it gathers deadlines, the latest documents and the passages you marked on one page, and exports everything to PDF or Word.

## How to install (Windows)

1. Open the file **`JurisIndex-Setup-<version>.exe`** (double-click).
2. If Windows shows **"Windows protected your PC"**, click **"More info"** and then **"Run anyway"**. This happens with new programs that Microsoft does not know yet; it does not mean anything is wrong.
3. Follow the installer steps (you can leave everything as it is). It does not ask for an administrator password.
4. At the end the app opens by itself in its own window (no browser needed). Next time, open **"JurisIndex"** from the Start menu.

To **quit**, close the JurisIndex window (or press Ctrl+Q) or use the "Close JurisIndex" shortcut in the Start menu. If you forget, the app closes itself about 3 minutes after you close the window.

## First steps

The first time, a **tutorial of about 3 minutes** opens and shows, step by step, where everything is. You can skip it at any time and watch it again with "Ver o tutorial" (at the end of the menu) or on the **"Ajuda e tutorial"** page, which also answers the most common questions.

The simplest way:

1. In **"Adicionar documento"**, drag your files into the window (or use "Importar uma pasta inteira" if you have many).
2. The app reads each document and **suggests** the title, author and date. Confirm or correct them and click "Guardar documento".
3. Type a word in the search box at the top to find what you are looking for.

If a PDF does not show up in searches, it is probably a scan (a photograph of the pages). On the document's page, click **"Tornar pesquisável (OCR)"** and the app reads the text in the background.

## Are your documents safe?

- Everything stays in a folder on your computer (`%LOCALAPPDATA%\JurisIndex`). Nothing is sent over the internet.
- A deleted document goes to the **bin** and can be recovered for 30 days.
- Make **backups** under "Manutenção" and keep them **outside the computer** (an external drive or a cloud folder). You can turn on automatic backup to a folder of your choice.
- When you update to a new version, the app first makes its own copy of the library before migrating it.

**What the app does not do yet (important):**

- **There is no password lock and the library is not encrypted.** Anyone who can sign in to your Windows account, or who gets hold of the disk, can open the documents. If you have sensitive documents (for example clients' or cases'), protect the computer: use a strong Windows password, lock the screen when you step away and turn on disk encryption (BitLocker, under "Device encryption").
- **Backups are not encrypted either.** Keep them somewhere only you control.
- The app only answers on this computer (address `127.0.0.1`), but other user accounts on the same computer could, in theory, reach it while it is open. Close it when you are done.

## Assistant and search by meaning (optional)

If you have the free program [Ollama](https://ollama.com) installed, the app can **summarise** a document, **explain it in plain language**, answer questions about a case and search **by meaning** (it finds "termination of the contract" even if the text says "ending of the lease"). Everything runs on your computer and comes **switched off**; turn it on under "Manutenção". The assistant can be wrong: always check the text of the document.

## Uninstall

Use Windows **"Apps & features"** (under "Settings"), the "Desinstalar o JurisIndex" shortcut in the Start menu or the `unins000.exe` file in the app folder, **with the app closed**. If it is open, the uninstaller stops and tells you to close it first, without deleting anything. Note: it removes **everything** that belongs to JurisIndex (app files, shortcuts, the daily deadline reminder, the OCR cache and the library with documents, records, notes and excerpts), after asking you to confirm. Make a backup under "Manutenção" first. Backups saved in other folders are not deleted.

## Licence

JurisIndex is **free to use, but not for commercial use**, under the [PolyForm Noncommercial 1.0.0](LICENSE) licence. You may use, study and modify it for personal use, study and research, and it is free for educational institutions, charities and public bodies. **It may not be used commercially**, for example for paid work in a company or a law firm, nor sold or included in a paid product. For commercial use, ask the author for permission. The official text is in [LICENSE](LICENSE) (in English, the only version that counts legally) and is shown, with a summary in Portuguese, during installation. The program is provided "as is", without warranty.

## Questions or problems

First see the **"Ajuda e tutorial"** page inside the app. At the top of that page are the contacts for questions and for reporting errors.

---

# For developers

The rest of this file is technical: how to run from source, the full feature list, the architecture and the tests.

## Run from source

```
npm install
npm start          # http://127.0.0.1:3000
```

Optional variables: `PORT`, `HOST` (default `127.0.0.1`, local only), `JURIS_DATA` (data folder, default `./data`), `JURIS_MAX_MB` (limit per file, 100).

To build the installer (needs [Inno Setup 6](https://jrsoftware.org/isinfo.php)): `npm run build:installer` → `dist\JurisIndex-Setup-<version>.exe`. `installer\test-installer.ps1` tests installation, the uninstaller refusing to run with the app open, automatic shutdown and full removal.

## Full feature list

- **Faithful text from multi-column PDFs:** extraction reads by word position: pages in two or three columns (judgments, articles) are read column by column, simple tables keep their cells separated by "|" and words hyphenated at the end of a line are joined again. To apply this to PDFs already imported, use "Reanalisar PDF" under Manutenção.
- **Documents:** PDF, Word (DOCX/DOC), TXT, RTF, ODT, HTML, e-mails (EML and MSG, with attachments; folder import keeps the **e-mail date**, sets the nature to "E-mail", and attachments inherit the date and get the tag "anexo") and images (JPG/PNG/WEBP/BMP); **direct scanning** with a scanner (Windows). Upload with review of the suggested metadata, in bulk, or import whole folders; **save web pages** (text-only copy); a watched folder that imports by itself.
- **Search:** title, author, keywords, nature, description, notes and full text; ignores case and accents, accepts singular/plural, quoted phrases and filters; **"Did you mean…?"** fixes typos using the library's own vocabulary; favours words that appear together. Results show the PDF **page**.
- **OCR** (Portuguese, English, French, Spanish): reads scanned documents and images in the background, straightens crooked pages and skips blank pages.
- **Organisation:** categories, tags, keywords, collections, favourites, private notes, saved searches, **guided review** of imported documents, **change history** of each record.
- **Legal:** recognises statutes, case numbers and ECLI; links judgments and opinions to the statutes they cite; **index of cited articles** ("article 483 of the Civil Code"); **documents with similar text**; saved excerpts with page and citation.
- **Built-in PDF viewer:** pages are loaded only when they appear (large PDFs stay smooth), thumbnails, zoom, search with the term highlighted and **highlights** in several colours, saved as excerpts with the page.
- **Deadlines and reminders:** calculator (calendar or working days, national holidays, court holidays), reminders on the home screen, deadlines linked to documents and collections, export to the calendar (`.ics`) and a **daily Windows reminder** (a scheduled task that works with the app closed; the uninstaller removes it).
- **Timeline** of a collection (case), **comparison of two versions** of a document and a **bank of clauses and templates**.
- **Citation map:** a drawing of the documents that cite other documents in the library (arrows) and of the statutes cited by several of them, for the whole library or one collection; there is always an equivalent text list.
- **Case summary** (collection) as **PDF or Word**: documents, timeline, deadlines, excerpts and cited statutes. Private notes are included only if the person asks.
- **Document templates with fields:** in a clause, `[[field name]]` turns it into a template (`[[date|data]]`, `[[amount|numero]]`, `[[facts|longo]]`, `[[hoje]]`); it is filled in a window with a preview and copied or downloaded as Word. Fields left empty stay visible in square brackets.
- **Decision record and comparison of decisions:** for each judgment, the question decided, the outcome (upheld, granted, confirmed…), the legal provisions and the reasoning; a table compares the records, with filters by text, outcome, court and collection, and export to `.csv`.
- **Decision record suggestion:** the app reads the judgment and proposes the outcome, the question to decide, the summary (as reasoning) and the most cited provisions. It is a keyword-based guess: it fills only empty fields and nothing is saved until the person confirms. Records can also be **imported from a `.csv`** (the exported file goes back in), linked to the document by title or number.
- **"Look again" reminders:** from any document, with a date and a notice on the home screen (they are a special kind of deadline).
- **Very similar documents:** besides exact duplicates, it finds versions of the same text with small differences (MinHash signatures stored and recomputed only if the text changes), with a link to see the differences.
- **Smooth interface:** pages enter with a discreet animation, a progress bar and the page skeleton appear when something takes time, dialogs and notices come and go smoothly, and all of this is switched off with "Reduce animations" (on by default if Windows asks for it). **"Go to…" (Ctrl + K)** jumps to any page, action or document by typing a few letters. When documents are sent to the bin, the notice has an **"Undo"** button.
- **"Go to…" also performs actions:** new deadline, new collection, new clause, backup, check the library and export references, besides jumping to pages and documents.
- **First steps:** the home screen shows a short list (add a document, search, organise, create a collection, make a backup, watch the tutorial) that ticks itself off, can be hidden and disappears when complete.
- **Direct editing in the library table:** correct a document's author, nature or date in place (✎ or double-click; Enter saves, Esc cancels), recorded in the record's history.
- **Large lists:** very long lists (clauses, decisions) are shown in parts, with "Show more", and the browser only draws what is in view. With 3,000 clauses, the page goes from about 750 ms to about 30 ms to draw.
- **Keyboard shortcuts:** `g` + letter to navigate, `n` to add, `f` for focused reading and `?` for the list. They do not work while typing and can be switched off under "Accessibility and reading" (in the Portuguese interface, "Acessibilidade e leitura").
- **Saved searches with "new":** each saved search shows how many documents were added since you last looked; it opens only those and you can mark the search as seen.
- **Weekly integrity check** of the library, with a notice on the home screen if there are problems (can be switched off under Manutenção); **export of the whole library** as BibTeX, RIS or `.csv`, where imported references come back out with DOI, volume and pages.
- **Focused reading:** on a document's page it hides the menu and panels, to read without distractions (Esc to leave).
- **Import references** in BibTeX (`.bib`) or RIS (`.ris`), for example from Zotero, Mendeley or EndNote: each reference becomes a searchable record (title, authors, date, source, DOI, abstract), with duplicate detection. The PDFs of the references are not in the file.
- **Filters by court, rapporteur and year** (recognised in the text of judgments), table columns of your choice and **coloured tags**.
- **Official links** (Diário da República and EUR-Lex) for the cited statutes. The app does **not** check by itself whether a statute has been repealed (EUR-Lex blocks robots and the Diário da República is a dynamic page): instead it **records the validity the person confirmed**, with the date, and warns when more than 6 months have passed.
- **Search by meaning (optional):** with an Ollama embedding model, advanced search finds passages by meaning; the index is built on this computer.
- **Questions to a collection:** the local assistant answers only with the closest passages from the collection's documents, with numbered sources; search by meaning also covers excerpts and clauses.
- **Real author and "Saved by":** the name stored in the file counts as the author only if it appears in the text; otherwise it goes under "Additional details" (with the file's creation date). With no date in the text it shows "no date". A **"near duplicate"** warning (text ≥ 80 % identical) with an explanatory tooltip on hover, at upload and on the record.
- **Deadline calendar** (month view with holidays), **hearing export as PDF and Word** and a **legend of the categories in the highlighted PDF**.
- **Highlight categories:** fact, law, quotation and to be contested, with a filter in the viewer and in the excerpts.
- **Hearing preparation:** one page per case with deadlines, recent documents, passages by category and decisions, for full screen or printing.
- **Shortcuts in lists:** `j`/`k`, `x`, `o`, `e`, `s` and Shift + click in the library.
- **Local AI assistant (optional):** summaries and questions about a document through Ollama, only at addresses on the computer itself; off by default.
- **Highlights and drawing on the PDF:** besides highlighting text, you can **draw freehand** (several colours and thicknesses, eraser and "Undo stroke"); "Descarregar PDF com realces" creates a copy with highlights, comments and drawings (the original does not change). Drawings stay in the library and in backups, but are not included in sharing packages. Also a library **integrity check**, with safe repairs.
- **Automatic update** (optional): downloads the installer from GitHub, checks the published SHA-256 and opens it only after the person confirms and the app has closed. While downloading, the button shows the progress ("45 of 121 MB").
- **Citations** (NP 405, APA, OSCOLA), a collection's **bibliography** (print, copy or Word) and export of references (CSV, BibTeX, RIS).
- **Sharing** with a colleague: a `.jurisindex` package (documents, records, notes, excerpts, already-read text) that can be imported into another installation without duplicating.
- **Move to another computer:** "Restaurar" replaces the library with a backup; "Juntar" adds to the current library only what is missing from a backup (documents, notes, excerpts, drawings, favourites, collections and deadlines), without replacing anything.
- **Accessibility:** text size up to 220 %, typefaces (Atkinson Hyperlegible, **OpenDyslexic**, Lexend, serif), themes (automatic following Windows, light, dark, cream, **high contrast**), line/letter/word spacing, text width, larger buttons, underlined links, focus highlight, fewer animations and **read aloud**. The preferences also apply to the document preview. The **language** (Portuguese or English) is chosen in the same place; the choice is remembered and applies to the whole app, including the summaries and hearing preparations it exports.
- **Data safety:** bin (30 days), duplicates, **automatic incremental backup** to a folder (copies only what is new, keeps 7 versions, verifies), full `.zip` backup, restore, diagnostics with an error log.

## Data and backups (detail)

Everything is in one data folder: `jurisindex.db` (SQLite) and `files/` (originals). Use **Manutenção** to make backups and keep them outside the computer. Restoring never deletes the current library: it moves it to `_antes-do-restauro-…`. Creating/restoring backups, the watched folder and maintenance are only accepted from the computer itself.

## Architecture

- **Backend:** Node 22+ / Express, `node:sqlite` with FTS5 (`unicode61 remove_diacritics 2`, weighted BM25). `search_meta` (records and notes, rewritten on edit) and `search_pages` (full text, **one row per page**). Cursor pagination; vocabulary for typo correction via `fts5vocab`.
- **Heavy work outside the server:** file reading (memory and time limits) and OCR in *worker threads* with a queue and resume; folder watching through operating-system events.
- **Security:** file validation by signature, a limit against *zip bombs*, sandboxed previews, web capture that refuses internal addresses (including redirects and misleading DNS).
- **Frontend:** a plain JavaScript SPA (ES modules, no build), local fonts.
- **Migration:** libraries from earlier versions are migrated at start-up, after an **automatic copy** of the database (folder `_antes-da-atualizacao`).
- **Storage:** identical files are stored only once on disk.
- No authentication: local use. Do not expose `HOST` to the network without an authenticating proxy.

## Tests and performance

```
npm run seed        # generates sample files in ./samples (including a scanned PDF)
npm test            # tests (API, features, units, language); also runs on GitHub Actions
npm run idioma      # checks that the visible text is in European Portuguese
node scripts/bench.js 1500 10    # load test: 1500 PDFs of 10 pages
node scripts/make-scans.js         # generates test scans with reference text (sharp, tilted, noisy, low resolution)
npm run bench:ocr -- folder      # OCR speed and accuracy with real scans (a .txt with the correct text next to each file)
```

The interface tests (`test/ui.test.js`) open each page in Edge or Chrome, confirm there are no errors and run axe-core (accessibility). If no browser is installed, they are skipped.

## Language

All text in the app, the documentation and the comments is in European Portuguese, except this README and the release notes, which are given in English first and then in Portuguese. Only what is not text for people stays in English: file, function and variable names in the code, keywords of tools (npm, GitHub Actions, Inno Setup) and the licence texts of the bundled fonts, which belong to third parties. `npm run idioma` and the test `test/idioma.test.js` stop English words or Brazilian Portuguese terms from appearing in the visible text (the English sections are marked in the files and skipped).

<!-- idioma:pt -->

# Português

[English](#jurisindex) · **Português**

**A sua biblioteca jurídica no computador.** Guarde acórdãos, pareceres, artigos, contratos e e-mails num só sítio e encontre qualquer coisa em segundos, mesmo uma frase que esteja dentro de um PDF com 200 páginas.

Funciona **só no seu computador**: os documentos não saem de lá nem vão para nenhum serviço na internet. Não precisa de conta nem de palavra-passe.

> A aplicação está em português de Portugal e tem uma interface completa em inglês (menus, ajuda, tutorial, mensagens e ficheiros que gera), que se escolhe em Acessibilidade → Língua. Os seus documentos ficam na língua em que estão escritos.

## Para que serve

- **Guardar** os seus documentos (PDF, Word, e-mails, páginas da internet, fotografias de páginas) e arrumá-los por assunto, processo ou cliente.
- **Encontrar** um documento escrevendo uma palavra ou uma frase. A aplicação procura nos títulos, nas suas notas e **dentro do texto** de cada ficheiro, e mostra a página onde o texto aparece.
- **Sublinhar e anotar** as passagens importantes (os «excertos») e voltar a elas quando precisar, com a página e a citação certas.
- **Não perder prazos:** calcula prazos (dias úteis, feriados, férias judiciais) e avisa-o no ecrã inicial.
- **Preparar uma audiência** ou um processo: reúne numa só página os prazos, os documentos mais recentes e as passagens que marcou, e exporta tudo para PDF ou Word.

## Como instalar (Windows)

1. Abra o ficheiro **`JurisIndex-Setup-<versão>.exe`** (duplo clique).
2. Se o Windows mostrar a mensagem **«O Windows protegeu o seu computador»**, carregue em **«Mais informações»** e depois em **«Executar mesmo assim»**. Acontece com programas novos que ainda não são conhecidos da Microsoft; não significa que haja um problema.
3. Siga os passos do instalador (pode deixar tudo como está). Não pede palavra-passe de administrador.
4. No fim, a aplicação abre sozinha na sua própria janela (não precisa de navegador). Nas vezes seguintes, abra o **«JurisIndex»** no menu Iniciar.

Para **fechar**, feche a janela do JurisIndex (ou carregue em Ctrl+Q) ou use o atalho «Fechar o JurisIndex» do menu Iniciar. Se se esquecer, a aplicação fecha-se sozinha uns 3 minutos depois de fechar a janela.

## Primeiros passos

Na primeira vez abre um **tutorial de cerca de 3 minutos** que mostra, passo a passo, onde está cada coisa. Pode saltá-lo quando quiser e voltar a vê-lo em «Ver o tutorial» (no fim do menu) ou na página **«Ajuda e tutorial»**, que também responde às perguntas mais comuns.

O caminho mais simples:

1. Em **«Adicionar documento»**, arraste os seus ficheiros para a janela (ou use «Importar uma pasta inteira» se tiver muitos).
2. A aplicação lê cada documento e **sugere** o título, o autor e a data. Confirme ou corrija e carregue em «Guardar documento».
3. Escreva uma palavra na caixa de pesquisa do topo para encontrar o que procura.

Se um PDF não aparecer nas pesquisas, é provável que seja uma digitalização (uma fotografia das páginas). Na ficha do documento, carregue em **«Tornar pesquisável (OCR)»** e a aplicação lê o texto em segundo plano.

## Os seus documentos estão seguros?

- Tudo fica numa pasta do seu computador (`%LOCALAPPDATA%\JurisIndex`). Nada é enviado para a internet.
- Um documento apagado vai para a **lixeira** e pode ser recuperado durante 30 dias.
- Faça **cópias de segurança** em «Manutenção» e guarde-as **fora do computador** (disco externo ou outra pasta na nuvem). Pode ativar a cópia automática para uma pasta à sua escolha.
- Ao atualizar para uma versão nova, a aplicação faz sozinha uma cópia da biblioteca antes de a migrar.

**O que a aplicação ainda não faz (importante):**

- **Não tem bloqueio por palavra-passe e a biblioteca não é cifrada.** Quem puder entrar na sua conta do Windows, ou ficar com o disco, consegue abrir os documentos. Se tem documentos sensíveis (por exemplo, de clientes ou processos), proteja o computador: use uma palavra-passe forte no Windows, bloqueie o ecrã quando se ausentar e ative a cifra do disco (BitLocker, em «Cifragem do dispositivo»).
- **As cópias de segurança também não são cifradas.** Guarde-as num sítio que só você controla.
- A aplicação responde apenas neste computador (endereço `127.0.0.1`), mas outras contas de utilizador do mesmo computador podem, em teoria, aceder-lhe enquanto estiver aberta. Feche-a quando terminar.

## Assistente e pesquisa por significado (opcionais)

Se tiver o programa gratuito [Ollama](https://ollama.com) instalado, a aplicação pode **resumir** um documento, **explicá-lo em linguagem simples**, responder a perguntas sobre um processo e pesquisar **pelo sentido** (encontra «cessação do contrato» mesmo que o texto diga «resolução do arrendamento»). Tudo corre no seu computador e vem **desligado**; ative-o em «Manutenção». O assistente pode enganar-se: confirme sempre no texto do documento.

## Desinstalar

Use **«Aplicações e funcionalidades»** do Windows (em «Definições»), o atalho «Desinstalar o JurisIndex» do menu Iniciar ou o ficheiro `unins000.exe` da pasta da aplicação, **com a aplicação fechada**. Se estiver aberta, o desinstalador pára e avisa-o de que tem de a fechar primeiro, sem apagar nada. Atenção: remove **tudo** o que pertence ao JurisIndex (ficheiros da aplicação, atalhos, aviso diário de prazos, cache do OCR e a biblioteca com documentos, fichas, notas e excertos), depois de lhe pedir confirmação. Faça antes uma cópia de segurança em «Manutenção». As cópias guardadas noutras pastas não são apagadas.

## Licença

O JurisIndex é de **uso livre e gratuito, mas não comercial**, ao abrigo da licença [PolyForm Noncommercial 1.0.0](LICENSE). Pode usá-lo, estudá-lo e modificá-lo para uso pessoal, estudo e investigação, e é de uso livre para instituições de ensino, organizações de caridade e organismos públicos. **Não pode ser usado para fins comerciais**, por exemplo, para trabalho remunerado numa empresa ou num escritório, nem vendido ou incluído num produto pago. Para um uso comercial, peça autorização ao autor. O texto oficial está em [LICENSE](LICENSE) (em inglês, é o único que vale juridicamente) e é mostrado, com um resumo em português, durante a instalação. O programa é fornecido «tal como está», sem garantias.

## Dúvidas ou problemas

Veja primeiro a página **«Ajuda e tutorial»** dentro da aplicação. No topo dessa página estão os contactos para dúvidas e para relatar erros.

---

# Para quem desenvolve

O resto deste ficheiro é técnico: como executar a partir do código, a lista completa de funcionalidades, a arquitetura e os testes.

## Executar a partir do código

```
npm install
npm start          # http://127.0.0.1:3000
```

Variáveis opcionais: `PORT`, `HOST` (por omissão `127.0.0.1`, apenas local), `JURIS_DATA` (pasta de dados, por omissão `./data`), `JURIS_MAX_MB` (limite por ficheiro, 100).

Para construir o instalador (precisa de [Inno Setup 6](https://jrsoftware.org/isinfo.php)): `npm run build:installer` → `dist\JurisIndex-Setup-<versão>.exe`. `installer\test-installer.ps1` testa instalação, bloqueio do desinstalador com a app aberta, fecho automático e remoção total.

## Lista completa de funcionalidades

- **Texto fiel em PDF com colunas:** a extração lê pela posição das palavras: páginas em duas ou três colunas (acórdãos, artigos) são lidas coluna a coluna, as tabelas simples ficam com as células separadas por «|» e as palavras cortadas no fim da linha voltam a juntar-se. Para aplicar a PDF já importados, use «Reanalisar PDF» em Manutenção.
- **Documentos:** PDF, Word (DOCX/DOC), TXT, RTF, ODT, HTML, e-mails (EML e MSG, com os anexos; a importação de pastas mantém a **data do e-mail**, marca a natureza «E-mail» e os anexos herdam a data e ficam com a etiqueta «anexo») e imagens (JPG/PNG/WEBP/BMP); **digitalização direta** com o scanner (Windows). Carregar com revisão dos metadados sugeridos, em lote, ou importar pastas inteiras; **guardar páginas web** (cópia só com texto); pasta vigiada que importa sozinha.
- **Pesquisa:** título, autor, palavras-chave, natureza, descrição, notas e texto integral; ignora maiúsculas e acentos, aceita singular/plural, frases entre aspas e filtros; **"Quis dizer…?"** corrige gralhas com o vocabulário da biblioteca; favorece palavras que aparecem juntas. Os resultados indicam a **página** do PDF.
- **OCR** (português, inglês, francês, espanhol): lê documentos digitalizados e imagens em segundo plano, endireita páginas tortas e ignora páginas em branco.
- **Organização:** categorias, etiquetas, palavras-chave, coleções, favoritos, notas privadas, pesquisas guardadas, **revisão guiada** dos documentos importados, **histórico de alterações** de cada ficha.
- **Jurídico:** reconhece diplomas, números de processo e ECLI; liga acórdãos e pareceres aos diplomas que citam; **índice de artigos citados** («artigo 483.º do Código Civil»); **documentos com texto semelhante**; excertos guardados com página e citação.
- **Visualizador de PDF próprio:** páginas carregadas só quando aparecem (PDF grandes ficam fluidos), miniaturas, zoom, pesquisa com o termo realçado e **realces** em várias cores, guardados como excertos com a página.
- **Prazos e lembretes:** calculadora (dias corridos ou úteis, feriados nacionais, férias judiciais), lembretes no painel inicial, prazos ligados a documentos e coleções, exportação para o calendário (`.ics`) e **aviso diário do Windows** (tarefa agendada, funciona com a aplicação fechada; o desinstalador remove-a).
- **Cronologia** de uma coleção (processo), **comparação de duas versões** de um documento e **banco de cláusulas e modelos**.
- **Mapa de citações:** desenho dos documentos que citam outros documentos da biblioteca (setas) e dos diplomas citados por vários deles, para toda a biblioteca ou uma coleção; tem sempre a lista equivalente em texto.
- **Resumo de um processo** (coleção) em **PDF ou Word**: documentos, cronologia, prazos, excertos e diplomas citados. As notas privadas só entram se a pessoa o pedir.
- **Modelos de peças com campos:** numa cláusula, `[[nome do campo]]` torna-a um modelo (`[[data|data]]`, `[[valor|numero]]`, `[[factos|longo]]`, `[[hoje]]`); preenche-se numa janela com pré-visualização e copia-se ou descarrega-se em Word. Os campos por preencher ficam visíveis entre parênteses retos.
- **Ficha de decisão e comparação de decisões:** em cada acórdão, a questão decidida, o sentido da decisão (procedente, provido, confirmada…), as normas e o fundamento; uma tabela compara as fichas, com filtros por texto, decisão, tribunal e coleção, e exportação para `.csv`.
- **Sugestão da ficha de decisão:** a aplicação lê o texto do acórdão e propõe o sentido da decisão, a questão a decidir, o sumário (como fundamento) e as normas mais citadas. É um palpite por palavras-chave: preenche só os campos vazios e nada é guardado sem a pessoa confirmar. As fichas também se **importam de um `.csv`** (o ficheiro exportado volta a entrar), ligadas ao documento pelo título ou pelo número.
- **Lembretes «voltar a ver»:** a partir de qualquer documento, com data e aviso no painel inicial (são prazos de um tipo especial).
- **Documentos muito parecidos:** além dos duplicados exatos, encontra versões de um mesmo texto com pequenas diferenças (assinaturas MinHash guardadas e refeitas só se o texto mudar), com ligação para ver as diferenças.
- **Interface fluida:** as páginas entram com uma animação discreta, aparece uma barra de progresso e o esqueleto da página quando algo demora, as janelas e os avisos entram e saem com suavidade, e tudo isto desliga-se com «Reduzir animações» (a opção vem ligada por si se o Windows o pedir). **«Ir para…» (Ctrl + K)** salta para qualquer página, ação ou documento escrevendo algumas letras. Ao enviar documentos para a lixeira, o aviso traz o botão **«Desfazer»**.
- **«Ir para…» também faz ações:** novo prazo, nova coleção, nova cláusula, cópia de segurança, verificar a biblioteca e exportar referências, além de saltar para páginas e documentos.
- **Primeiros passos:** o painel inicial mostra uma lista curta (adicionar um documento, pesquisar, organizar, criar uma coleção, fazer uma cópia, ver o tutorial) que se vai riscando sozinha, pode ser escondida e desaparece quando está completa.
- **Edição direta na tabela da biblioteca:** corrija o autor, a natureza ou a data de um documento no próprio sítio (✎ ou duplo clique; Enter guarda, Esc cancela), com registo no histórico da ficha.
- **Listas grandes:** as listas muito compridas (cláusulas, decisões) mostram-se por partes, com «Mostrar mais», e o browser só desenha o que está à vista. Com 3000 cláusulas, a página passa de cerca de 750 ms a cerca de 30 ms a desenhar-se.
- **Atalhos de teclado:** `g` + letra para navegar, `n` para adicionar, `f` para a leitura focada e `?` para a lista. Não funcionam enquanto se escreve e podem ser desligados em «Acessibilidade e leitura».
- **Pesquisas guardadas com «novos»:** cada pesquisa guardada mostra quantos documentos foram adicionados desde a última vez; abre só esses e pode marcar a pesquisa como vista.
- **Verificação semanal da integridade** da biblioteca, com aviso no painel inicial se houver problemas (pode ser desligada em Manutenção); **exportação de toda a biblioteca** em BibTeX, RIS ou `.csv`, em que as referências importadas voltam a sair com DOI, volume e páginas.
- **Leitura focada:** na ficha de um documento esconde o menu e os painéis, para ler sem distrações (Esc para sair).
- **Importar referências** em BibTeX (`.bib`) ou RIS (`.ris`), por exemplo do Zotero, Mendeley ou EndNote: cada referência fica uma ficha pesquisável (título, autores, data, fonte, DOI, resumo), com deteção de duplicados. Os PDF das referências não vêm no ficheiro.
- **Filtros por tribunal, relator e ano** (reconhecidos no texto dos acórdãos), colunas da tabela à escolha e **etiquetas com cor**.
- **Ligações oficiais** (Diário da República e EUR-Lex) para os diplomas citados. A aplicação **não** verifica sozinha se um diploma foi revogado (o EUR-Lex bloqueia robôs e o Diário da República é uma página dinâmica): em vez disso, **regista a vigência que a pessoa confirmou**, com a data, e avisa quando passam mais de 6 meses.
- **Pesquisa por significado (opcional):** com um modelo de vetores do Ollama, a pesquisa avançada encontra passagens pelo sentido; o índice cria-se neste computador.
- **Perguntas a uma coleção:** o assistente local responde só com as passagens mais próximas dos documentos da coleção, com fontes numeradas; a pesquisa por significado também cobre excertos e cláusulas.
- **Autor real e «Guardado por»:** o nome gravado no ficheiro só é autor se constar do texto; senão fica em «Detalhes adicionais» (com a data de criação do ficheiro). Sem data no texto aparece «sem data». Aviso de **«quase duplicado»** (texto ≥ 80 % igual) com balão explicativo ao passar o rato, no carregamento e na ficha.
- **Calendário de prazos** (vista de mês com feriados), **exportação da audiência em PDF e Word** e **legenda das categorias no PDF com realces**.
- **Categorias dos realces:** facto, direito, citação e a contestar, com filtro no visualizador e nos excertos.
- **Preparar audiência:** uma página por processo com prazos, documentos recentes, passagens por categoria e decisões, para ecrã inteiro ou impressão.
- **Atalhos nas listas:** `j`/`k`, `x`, `o`, `e`, `s` e Shift + clique na biblioteca.
- **Assistente de IA local (opcional):** resumos e perguntas sobre um documento através do Ollama, só em endereços do próprio computador; desligado por omissão.
- **Realces e desenho no PDF:** além de realçar texto, pode **desenhar à mão livre** (várias cores e espessuras, borracha e «Desfazer traço»); «Descarregar PDF com realces» cria uma cópia com realces, comentários e desenhos (o original não muda). Os desenhos ficam na biblioteca e nas cópias de segurança, mas não vão nos pacotes de partilha. e **verificação de integridade** da biblioteca, com reparações seguras.
- **Atualização automática** (opcional): descarrega o instalador do GitHub, confere o SHA-256 publicado e só o abre depois de a pessoa confirmar e de a aplicação fechar. Enquanto descarrega, o botão mostra o andamento («45 de 121 MB»).
- **Citações** (NP 405, APA, OSCOLA), **bibliografia** de uma coleção (imprimir, copiar ou Word) e exportação de referências (CSV, BibTeX, RIS).
- **Partilha** com um colega: pacote `.jurisindex` (documentos, fichas, notas, excertos, texto já lido) importável noutra instalação, sem duplicar.
- **Levar para outro computador:** «Restaurar» substitui a biblioteca por uma cópia de segurança; «Juntar» acrescenta à biblioteca atual só o que falta numa cópia (documentos, notas, excertos, desenhos, favoritos, coleções e prazos), sem substituir nada.
- **Acessibilidade:** tamanho do texto até 220 %, tipos de letra (Atkinson Hyperlegible, **OpenDyslexic**, Lexend, serifa), temas (automático conforme o Windows, claro, escuro, creme, **alto contraste**), espaçamento de linhas/letras/palavras, largura do texto, botões maiores, ligações sublinhadas, realce de foco, menos animações e **leitura em voz alta**. As preferências aplicam-se também à pré-visualização dos documentos. A **língua** (português ou inglês) escolhe-se no mesmo sítio; a escolha fica guardada e vale para toda a aplicação, incluindo os resumos e as preparações de audiência que exporta.
- **Segurança dos dados:** lixeira (30 dias), duplicados, **cópia automática incremental** para uma pasta (só copia o novo, guarda 7 versões, verifica), cópia completa em `.zip`, restauro, diagnóstico com registo de erros.

## Dados e cópias de segurança (detalhe)

Tudo fica numa pasta de dados: `jurisindex.db` (SQLite) e `files/` (originais). Use **Manutenção** para criar cópias e guarde-as fora do computador. O restauro nunca apaga a biblioteca atual: move-a para `_antes-do-restauro-…`. A criação/restauro de cópias, a pasta vigiada e a manutenção só são aceites a partir do próprio computador.

## Arquitetura

- **Backend:** Node 22+ / Express, `node:sqlite` com FTS5 (`unicode61 remove_diacritics 2`, BM25 ponderado). `search_meta` (fichas e notas, reescrito ao editar) e `search_pages` (texto integral, **uma linha por página**). Paginação por cursor; vocabulário para correção de gralhas via `fts5vocab`.
- **Tarefas pesadas fora do servidor:** leitura de ficheiros (limites de memória e de tempo) e OCR em *worker threads* com fila e retoma; vigilância de pastas por eventos do sistema.
- **Segurança:** validação por assinatura dos ficheiros, limite contra *zip bombs*, pré-visualizações em *sandbox*, captura web que recusa endereços internos (incluindo redirecionamentos e DNS enganador).
- **Frontend:** SPA em JavaScript puro (módulos ES, sem build), fontes locais.
- **Migração:** bibliotecas de versões anteriores são migradas ao arrancar, depois de uma **cópia automática** da base de dados (pasta `_antes-da-atualizacao`).
- **Armazenamento:** ficheiros iguais guardam-se uma só vez no disco.
- Sem autenticação: uso local. Não exponha `HOST` à rede sem um proxy com autenticação.

## Testes e desempenho

```
npm run seed        # gera ficheiros de exemplo em ./samples (incluindo um PDF digitalizado)
npm test            # testes (API, funcionalidades, unidades, idioma); corre também no GitHub Actions
npm run idioma      # verifica que o texto visível está em português de Portugal
node scripts/bench.js 1500 10    # teste de carga: 1500 PDF de 10 páginas
node scripts/make-scans.js         # gera digitalizações de teste com texto de referência (nítida, inclinada, com ruído, baixa resolução)
npm run bench:ocr -- pasta       # velocidade e exatidão do OCR com digitalizações reais (um .txt com o texto correto ao lado de cada ficheiro)
```

Os testes da interface (`test/ui.test.js`) abrem cada página no Edge ou no Chrome, confirmam que não há erros e correm o axe-core (acessibilidade). Se não houver nenhum browser instalado, são ignorados.

## Língua

Todo o texto da aplicação, da documentação e dos comentários está em português de Portugal, exceto este README e as notas da versão, que se apresentam primeiro em inglês e depois em português. Ficam em inglês apenas o que não é texto para pessoas: nomes de ficheiros, funções e variáveis do código, palavras-chave das ferramentas (npm, GitHub Actions, Inno Setup) e os textos das licenças das fontes de letra incluídas, que são de terceiros. `npm run idioma` e o teste `test/idioma.test.js` impedem que apareçam palavras inglesas ou brasileirismos no texto visível (as secções em inglês estão assinaladas nos ficheiros e são ignoradas).
