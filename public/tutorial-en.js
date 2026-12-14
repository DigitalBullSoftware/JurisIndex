// Tutorial em inglês: mesmos passos, na mesma ordem, de public/tutorial.js (só é carregado com a interface em inglês).
const SKIP = 'I already know how the app works';

export default [
  { title: 'Welcome to JurisIndex',
    text: `<p>JurisIndex is your <b>personal legal library</b>: it keeps your documents, helps you find them quickly and keeps everything organised.</p>
      <p>This tutorial takes about <b>3 minutes</b>. It shows you, step by step, where everything is. You can leave whenever you like with the “${SKIP}” button and see it again later under “Help and tutorial” in the menu.</p>` },
  { title: 'The home page',
    text: `<p>This is the <b>home page</b>. The big box is for <b>searching</b>: type what you are looking for (a name, a word, a topic) and click “Search”.</p>
      <p>Further down you see recently added and opened documents, your favourites and your collections.</p>` },
  { title: 'The menu on the left',
    text: `<p>The <b>menu on the left</b> takes you to every area of the app and is always visible, so you never get lost.</p>
      <p>Click the name <b>JurisIndex</b> at the top of the menu to go back to the home page. The small button next to the search box (or <kbd>Ctrl</kbd> + <kbd>B</kbd>) <b>hides the menu</b> to give you more room, and shows it again.</p>
      <p>The search box at the top of the page is always at hand too, on every screen.</p>
      <p>To jump quickly to any page, action or document, press <kbd>Ctrl</kbd> + <kbd>K</kbd> (or “Go to…”, at the top) and type a few letters.</p>` },
  { title: 'Adding documents',
    text: `<p>To save a document, <b>drag the file onto this area</b> or click “Choose files on the computer”. You can also drag files or folders onto <b>any page of the window</b>: the app opens this screen with them already loaded.</p>
      <p>It accepts PDF, Word, text, e-mails, scanned images and more. You can choose <b>several at once</b>, import a <b>whole folder</b> or save a <b>web page</b>.</p>` },
  { title: 'Review and save',
    text: `<p>After you choose a file, the app reads it and <b>suggests</b> the title, the author, the date and the keywords.</p>
      <p>Fields marked <b>“Suggested — please confirm”</b> should be reviewed. When everything is right, click the big <b>“Save document”</b> button at the bottom of the page.</p>
      <p>If the PDF is a scan (a photograph of pages), the app offers to <b>read the text</b> (OCR) so the document can be searched.</p>` },
  { title: 'The library',
    text: `<p>Here are <b>all your documents</b>. On the left, the <b>filters</b> (by type, category, author, keyword…). Click a column title to <b>sort</b>.</p>
      <p>Tick the box on several documents to organise them at once: assign a category, add to a collection, export or send to the bin.</p>` },
  { title: 'Searching',
    text: `<p>Type what you are looking for. Search <b>ignores capitals and accents</b>, accepts singular and plural and looks <b>inside the text</b> of the documents.</p>
      <p>For an exact phrase, use quotation marks, for example <i>“penalty clause”</i>. If you misspell a word, the app suggests <i>“Did you mean…?”</i>. In the results you see the <b>page</b> where the text appears.</p>` },
  { title: 'A document’s record',
    text: `<p>When you open a document, you see the <b>file on the left</b> and the <b>details on the right</b>.</p>
      <p>With the buttons you can <b>download</b>, <b>print</b>, <b>cite</b> (already formatted), <b>listen</b> to the record, <b>edit</b> the details and mark it as a <b>favourite</b>.</p>
      <p>On a PDF, the bar above the document has the pages, zoom, search and “Highlight selection”. The <b>“More”</b> button opens the highlight category, the highlight filter and freehand drawing.</p>` },
  { title: 'Excerpts, notes and collections',
    text: `<p>Here you can <b>save excerpts</b> (important passages, with the page and citation), write <b>private notes</b> and add the document to a <b>collection</b>, for example by case or by client.</p>
      <p>Further down you see the <b>cited articles</b>, the <b>related</b> documents and the <b>history</b> of changes.</p>` },
  { title: 'Collections',
    text: `<p>A <b>collection</b> brings documents on different subjects together in one place, like a working folder. A document can be in several collections.</p>
      <p>You can also organise everything with <b>categories</b>, <b>tags</b> and <b>keywords</b> (under “Keywords and categories”) and share a collection with a colleague.</p>` },
  { title: 'Deadlines and reminders',
    text: `<p>Record <b>deadlines</b> and hearings and let the app warn you when they are coming up. The <b>calculator</b> counts calendar or working days, with holidays and court vacations.</p>
      <p>It is an aid: always check the count against the applicable law.</p>` },
  { title: 'Protecting your documents',
    text: `<p>Make <b>backups</b> regularly. Here you can create a backup now or turn on <b>automatic backup</b> to a folder (for example, on an external drive).</p>
      <p>If you need the library <b>on another computer</b>, the card “Take the library to another computer”, further down, explains how: you take a backup and, on the other computer, <b>restore</b> it (if you have no documents yet) or <b>merge</b> it (if you already do, replacing nothing).</p>
      <p>If you delete a document by mistake, it goes to the <b>Bin</b> and stays there for 30 days, so you can recover it.</p>` },
  { title: 'Reading more comfortably',
    text: `<p>The <b>“Accessibility”</b> button lets you <b>enlarge the text</b>, choose a <b>dyslexia-friendly typeface</b>, change the colours (dark, cream, high contrast), adjust the spacing and have the app <b>read aloud</b>.</p>
      <p>Your choices are saved in the library itself: they stay whenever you close and reopen the app, and they go into a backup.</p>` },
  { title: 'You are ready!',
    text: `<p>You now know the essentials. If you have questions, the <b>“Help and tutorial”</b> page answers the most common ones and has this button to <b>repeat the tutorial</b> whenever you like.</p>
      <p>Start by adding your first document. Good work!</p>` },
];
