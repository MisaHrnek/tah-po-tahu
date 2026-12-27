# Tah po tahu

Český 3D přehrávač pro trénink 3×3. Obsahuje všech 21 PLL, vlastní zápis, zvýraznění F2L páru a doporučení k pohybu prstů. Zdrojový kód je v JavaScriptu bez aplikačního frameworku.

## Jen chci trénovat

Rozbal celý ZIP a otevři dist/index.html v moderním prohlížeči. Funguje i offline, kromě externích odkazů na návody. Vlastní zadání je dočasné.

## Chci upravovat aplikaci ve VS Code

Ve VS Code i Codexu otevři stejnou složku s `package.json`, `src` a `tests`. Použij Node.js 22 nebo novější s npm. V terminálu ověř aktuální větev a připrav prostředí. Ve Windows můžeš místo `npm` psát `npm.cmd`.

```sh
git status -sb
npm ci
npm test
npm run build
npm run dev
```

`npm ci` nainstaluje vývojové nástroje ve verzích z `package-lock.json`. Spusť ho v každém novém worktree a po změně závislostí. Obnoví celou složku `node_modules`, kterou Git nesleduje. Pokud balíčky nejsou v místní mezipaměti, potřebuješ internet. Samotné testy stávajícího přehrávače lze spustit i bez této instalace.

Po `npm run dev` otevři http://127.0.0.1:8080/ a po změnách v `src` obnov stránku. Server zastavíš pomocí Ctrl+C. Obě pracovní složky standardně používají stejný port, takže spusť server vždy jen v té, kterou právě testuješ. Přímo ze souboru otevírej pouze `dist/index.html`, protože moduly v `src` potřebují lokální server.

Po úpravách spusť npm test a npm run build. Výsledkem je aktualizovaný dist. Formátování celého projektu spouští npm run format. Nástroje esbuild a Prettier jsou pouze vývojové závislosti.

## Jak kód číst

1. src/catalog.js registruje sady a případy pod stabilními ID, například pll/Rb. Změnu zápisu zkus nejprve v editoru v aplikaci.
2. src/cube.js rozebere zápis a přes inverzi vytvoří počáteční stav. frames ukládá i výsledky jednotlivých tahů. Osy míří doprava, nahoru a dopředu.
3. src/player.js řídí rozhraní a čas animace. Pozice 2.5 znamená dva dokončené tahy a polovinu času třetího.
4. src/renderer.js vykresluje geometrii přes Canvas 2D. src/ui.js obsahuje paletu a přístup k prvkům.
5. src/technique.js navrhuje úchop, src/lessons.js obsahuje poznámky a odkazy, src/guide.js kreslí kontakt a detail. Volba prstů je doporučení. Testy ověřují geometrii, ne ergonomii.
6. src/index.html, base.css a guide.css určují rozložení a vzhled.

## Jedna změna s Codexem

1. Ověř složku a větev pomocí `git worktree list` a `git status -sb`. Pokud už máš pracovní složku pro časovač, otevři ji přímo jako místní projekt. [AGENTS.md](AGENTS.md) obsahuje pravidla spolupráce a [ZADANI.md](ZADANI.md) jednotlivé kroky.
2. Ve VS Code otevři **Source Control** (Ctrl+Shift+G). Kliknutím na soubor v **Changes** porovnej starou a novou verzi. Výchozí úpravy dokumentace můžeš uložit do samostatného commitu ještě před implementací.
3. Po úpravě kódu ověř testy, sestavení a chování v prohlížeči. Tlačítkem **+** vyber soubory pro jeden commit. Zkontroluj **Staged Changes** včetně odpovídajících změn v `dist`. Použij **Commit** pro místní uložení.
4. Teprve po dokončení celé funkce zkontroluj čistý stav obou složek. Ve složce na větvi `main` stáhni informace z GitHubu, ověř stav větve a prohlédni si commity a soubory, které přebíráš.

```sh
git fetch origin
git status -sb
git log --oneline main..feature/timer
git diff --stat main...feature/timer
```

Pokud je čistá `main` pouze pozadu za `origin/main`, aktualizuj ji pomocí `git pull --ff-only`. Poté v ní můžeš spustit `git merge --ff-only feature/timer`. Git dovolí jen posun vpřed. Pokud se historie rozešly, zastav se a prohlédni si `git log --graph --oneline --all`.

Pokud se `main` mezitím posunula jinam, můžeš v čisté pracovní složce `feature/timer` začlenit `main` příkazem `git merge main`. Při konfliktu prohlédni obě verze, uprav výsledný kód, vyzkoušej ho a vyřešené soubory přidej do **Staged Changes**. Dokonči merge commitem. Rozpracované konfliktní sloučení lze místo toho zrušit pomocí `git merge --abort`. Po úspěchu zopakuj kontrolu a posun vpřed ve složce na `main`.

Po sloučení ověř výsledek i v hlavní složce. `git push origin main` odešle commity na GitHub. Před případným odstraněním worktree zkontroluj, že v něm nezbyly žádné potřebné soubory včetně ignorovaných, a ověř začlenění větve pomocí `git branch --merged main`. Pro odstranění použij z hlavní složky `git worktree remove` s cestou k pracovní složce a poté `git branch -d feature/timer`. Nepoužívej vynucené odstranění.

## Limity

Aktuální verze obsahuje jedinou sadu PLL. Připravená registrace dalších sad ještě neřeší jejich výběr v UI. Přehrávač končí složenou kostkou, což je simulace jedné možné situace. Podporuje závorky s opakováním a nejvýše 300 rozbalených tahů. Pro některé vlastní tahy se zobrazí jen animace. Časovač, účty, historie a OLL zatím nejsou implementované.
