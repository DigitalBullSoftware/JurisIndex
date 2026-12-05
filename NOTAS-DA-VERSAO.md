# JurisIndex 1.1.7

**English** · [Português](#português)

<!-- idioma:en -->

> Text for the GitHub release. Attach the file `JurisIndex-Setup-1.1.7.exe`.

**Your legal library on your computer.** Keep judgments, opinions, articles, contracts and e-mails in one place and find anything in seconds, even a sentence inside a 200-page PDF. It works only on your computer: your documents never leave it.

If something goes wrong, tell me (see "Questions and bugs" below).

## What's new in 1.1.7

This version fixes defects I found while testing the application end to end, and speeds up merging large copies.

- **Advanced search.** "Inside the text" repeated the same document once per page where the word appeared (and counted pages instead of documents). A malformed article filter caused an error. Sorting by **author** or **nature** put accented names last ("Ângelo" came after "bruno"); it now sorts ignoring case and accents.
- **Deadlines and calendar.** Dates that do not exist (30 February, 31 April) are no longer accepted. A deadline linked to a document or collection that no longer exists no longer causes an error. Lines in the calendar file (.ics) now respect the 75-octet limit of the standard, so Outlook and Google Calendar do not misread titles with accents.
- **Collections.** "Ações" and "ações" can no longer exist as two different collections. Adding a document that no longer exists to a collection no longer causes an error.
- **Excerpts and templates.** When editing, an excerpt or a note can no longer be left blank. In the filings template, the "today" field uses the local date (between midnight and 1 a.m. in summer it used to show yesterday's).
- **Date suggestion.** It no longer suggests impossible dates such as 31/02/2020 from the text.
- **Faster.** Merging large copies is about ten times faster, as is writing and reading the text pages and permanently deleting documents from the bin.
- **Batch import.** The pre-check no longer fails on invalid entries.

> **Note:** if you have **1.1.3 or 1.1.4**, you cannot update with the "Download and install" button (that button is the one with the defect). Download the installer from this page, close the application and run it over the existing installation: your library is kept. If you have 1.1.5 or 1.1.6 you can update with the button.

1.1.6 brought "Merge into my library", the card for taking the library to another computer, and the restore of backups larger than 100 MB. 1.1.5 fixed the automatic update (the installer never opened), made the window remember its size and position, and made the PDF reader toolbar more compact. 1.1.4 brought drag and drop anywhere, the left menu that hides (Ctrl + B), accessibility improvements and a smaller installer. 1.1.3 brought the application's own window (it no longer opens in the browser) and the three-step "Add document" screen.

If you already have 1.1.x, just run the new installer over it: your library is kept.

## How to install

1. Download **`JurisIndex-Setup-1.1.7.exe`** (under "Assets", at the bottom of this page) and double-click it.
2. If Windows shows **"Windows protected your PC"**, click **"More info"** and then **"Run anyway"**. This happens because the installer does not yet have a paid digital signature; it does not mean there is a problem.
3. Read the licence, click "I accept" and follow the steps. It does not ask for an administrator password.
4. At the end the application opens in its own window (it does not use the browser). Next time, open "JurisIndex" from the Start menu.

Requirements: 64-bit Windows 10 or 11, about 700 MB free (plus the space for your documents). You do not need to install anything else: the installer includes everything.

## How to uninstall

Use Windows **"Apps and features"** (in "Settings"), the "Uninstall JurisIndex" shortcut in the Start menu, or the `unins000.exe` file in the application folder.

- The application must be **closed**. If it is open, the uninstaller stops and tells you, without deleting anything.
- Uninstalling removes **everything** that belongs to JurisIndex: the application files, the shortcuts, the daily deadline reminder, the OCR cache and **the library** (documents, records, notes and excerpts). It asks for confirmation before deleting.
- Backups you saved in other folders are **not** deleted.
- Make a backup under "Maintenance" before uninstalling if you want to keep the library.

## What it does

- Stores PDF, Word, e-mails (`.eml` and `.msg`, with attachments), web pages and photos of pages.
- Searches the title, the notes and **inside the text** of each file, and shows the page where the text appears.
- Reads scans with OCR (Portuguese, English, French and Spanish) and helps review weak readings.
- Recognises statutes, case numbers and types of procedural documents; merges the documents of a case in date order.
- Highlights and annotates passages (excerpts), with the correct page and citation.
- Calculates deadlines (working days, holidays, judicial vacations) and warns you on the home screen.
- Prepares a hearing and exports to PDF and Word; exports the bibliography (BibTeX and RIS).
- Optional assistant (with the free Ollama program), off by default.

## Limits you should know

- **There is no lock and the library is not encrypted.** Anyone who gets into your Windows account, or takes the disk, can open it. Backups are not encrypted either. If you have sensitive documents, use a strong Windows password, lock the screen and turn on BitLocker.
- The installer is **not signed**, so Windows shows the warning described above.
- OCR can make mistakes: always check the original document. The assistant (if you turn it on) can also be wrong.
- The application is an aid and **does not replace consulting the official sources**: check deadlines and whether statutes are in force.
- It has been tested on a limited number of computers. If something fails, I want to know.

## Licence

**Free to use, but not commercial**, under the [PolyForm Noncommercial 1.0.0](LICENSE) licence. You may use, study and modify the program for personal use, study and research; educational institutions, charities and public bodies may use it freely. **It may not be used for commercial purposes** (for example, paid work at a company or a law firm) nor sold. The program is provided "as is", without warranties.

## Questions and bugs

Look first at the "Help and tutorial" page inside the application. To report a bug, open an "Issue" in this repository and say: the version (1.1.7), the Windows version, what you were doing and what happened. **Do not attach real documents or client data.**

---

<!-- idioma:pt -->

# Português

[English](#jurisindex-117) · **Português**

**A sua biblioteca jurídica no computador.** Guarde acórdãos, pareceres, artigos, contratos e e-mails num só sítio e encontre qualquer coisa em segundos, mesmo uma frase dentro de um PDF com 200 páginas. Funciona só no seu computador: os documentos não saem de lá.

Se algo correr mal, diga-me (veja «Dúvidas e erros» mais abaixo).

## Novidades da 1.1.7

Esta versão corrige defeitos que encontrei ao testar a aplicação de ponta a ponta, e acelera a junção de cópias grandes.

- **Pesquisa avançada.** «Dentro do texto» repetia o mesmo documento uma vez por página onde a palavra aparecia (e contava páginas em vez de documentos). Um filtro de artigo mal formado dava erro. Ordenar por **autor** ou **natureza** punha no fim os nomes com acento («Ângelo» ficava depois de «bruno»); agora ordena sem distinguir maiúsculas nem acentos.
- **Prazos e calendário.** Já não aceita datas que não existem (30 de fevereiro, 31 de abril). Um prazo ligado a um documento ou coleção que já não existe deixa de dar erro. As linhas do ficheiro de calendário (.ics) passam a respeitar o limite de 75 octetos da norma, para o Outlook e o Google Calendar não lerem mal os títulos com acentos.
- **Coleções.** «Ações» e «ações» deixam de poder existir como duas coleções diferentes. Adicionar a uma coleção um documento que já não existe deixa de dar erro.
- **Excertos e modelos.** Ao editar, já não se pode deixar um excerto ou uma nota em branco. No modelo de peças, o campo «hoje» usa a data local (entre a meia-noite e a uma da manhã, no verão, saía a de ontem).
- **Sugestão de data.** Deixa de sugerir, a partir do texto, datas impossíveis como 31/02/2020.
- **Mais rápido.** Juntar cópias grandes é cerca de dez vezes mais rápido, tal como escrever e ler as páginas de texto e eliminar de vez documentos da lixeira.
- **Importação em lote.** A verificação prévia deixa de falhar com entradas inválidas.

> **Atenção:** quem tem a **1.1.3 ou a 1.1.4** não consegue atualizar pelo botão «Descarregar e instalar» (é esse botão que tem o defeito). Descarregue o instalador desta página, feche a aplicação e execute-o por cima: a biblioteca mantém-se. Quem tem a 1.1.5 ou a 1.1.6 pode atualizar pelo botão.

A 1.1.6 trouxe o «Juntar à minha biblioteca», o cartão para levar a biblioteca para outro computador e o restauro de cópias com mais de 100 MB. A 1.1.5 corrigiu a atualização automática (o instalador nunca abria), fez a janela lembrar o tamanho e a posição e deixou a barra do leitor de PDF mais compacta. A 1.1.4 trouxe o arrastar e largar em qualquer sítio, o menu da esquerda que se esconde (Ctrl + B), as melhorias de acessibilidade e um instalador mais pequeno. A 1.1.3 trouxe a janela própria (a aplicação deixou de abrir no navegador) e o ecrã «Adicionar documento» em três passos.

Quem já tem a 1.1.x só precisa de executar o novo instalador por cima: a biblioteca mantém-se.

## Como instalar

1. Descarregue **`JurisIndex-Setup-1.1.7.exe`** (em «Assets», no fim desta página) e abra-o com duplo clique.
2. Se o Windows mostrar **«O Windows protegeu o seu computador»**, carregue em **«Mais informações»** e depois em **«Executar mesmo assim»**. Acontece porque o instalador ainda não tem assinatura digital paga; não significa que haja um problema.
3. Leia a licença, carregue em «Aceito» e siga os passos. Não pede palavra-passe de administrador.
4. No fim a aplicação abre na sua própria janela (não usa o navegador). Nas vezes seguintes, abra o «JurisIndex» no menu Iniciar.

Requisitos: Windows 10 ou 11 de 64 bits, cerca de 700 MB livres (mais o espaço dos seus documentos). Não precisa de instalar mais nada: o instalador já traz tudo.

## Como desinstalar

Use **«Aplicações e funcionalidades»** do Windows (em «Definições»), o atalho «Desinstalar o JurisIndex» do menu Iniciar ou o ficheiro `unins000.exe` da pasta da aplicação.

- Tem de ter a aplicação **fechada**. Se estiver aberta, o desinstalador pára e avisa-o, sem apagar nada.
- A desinstalação remove **tudo** o que pertence ao JurisIndex: os ficheiros da aplicação, os atalhos, o aviso diário de prazos, a cache do OCR e **a biblioteca** (documentos, fichas, notas e excertos). Antes de apagar, pede confirmação.
- As cópias de segurança que guardou noutras pastas **não** são apagadas.
- Faça uma cópia de segurança em «Manutenção» antes de desinstalar, se quiser guardar a biblioteca.

## O que faz

- Guarda PDF, Word, e-mails (`.eml` e `.msg`, com os anexos), páginas da internet e fotografias de páginas.
- Pesquisa no título, nas notas e **dentro do texto** de cada ficheiro, e mostra a página onde o texto aparece.
- Lê digitalizações por OCR (português, inglês, francês e espanhol) e ajuda a rever as leituras fracas.
- Reconhece diplomas, números de processo e tipos de peça processual; junta as peças de um processo por ordem de data.
- Sublinha e anota passagens (excertos), com a página e a citação certas.
- Calcula prazos (dias úteis, feriados, férias judiciais) e avisa no ecrã inicial.
- Prepara uma audiência e exporta para PDF e Word; exporta a bibliografia (BibTeX e RIS).
- Assistente opcional (com o programa gratuito Ollama), desligado por omissão.

## Limites que deve conhecer

- **Não tem bloqueio por palavra-passe e a biblioteca não é cifrada.** Quem entrar na sua conta do Windows, ou ficar com o disco, consegue abri-la. As cópias de segurança também não são cifradas. Se tem documentos sensíveis, use uma palavra-passe forte no Windows, bloqueie o ecrã e ative o BitLocker.
- O instalador **não está assinado**, por isso o Windows mostra o aviso descrito acima.
- O OCR pode enganar-se: confirme sempre no documento original. O assistente (se o ligar) também pode errar.
- A aplicação é uma ajuda e **não substitui a consulta das fontes oficiais**: confirme prazos e a vigência dos diplomas.
- Foi testada num número limitado de computadores. Se algo falhar, quero saber.

## Licença

**Uso livre, mas não comercial**, ao abrigo da licença [PolyForm Noncommercial 1.0.0](LICENSE). Pode usar, estudar e modificar o programa para uso pessoal, estudo e investigação; instituições de ensino, organizações de caridade e organismos públicos podem usá-lo livremente. **Não pode ser usado para fins comerciais** (por exemplo, trabalho remunerado numa empresa ou num escritório) nem vendido. O programa é fornecido «tal como está», sem garantias.

## Dúvidas e erros

Veja primeiro a página «Ajuda e tutorial», dentro da aplicação. Para relatar um erro, abra um «Issue» neste repositório e indique: a versão (1.1.7), a versão do Windows, o que estava a fazer e o que aconteceu. **Não anexe documentos reais nem dados de clientes.**
