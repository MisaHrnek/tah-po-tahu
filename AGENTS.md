# Tah po tahu

## Spolupráce a Git

- Na začátku zkontroluj `git status -sb`. Rozliš rozpracované změny uživatele od vlastních. Zachovej práci z předchozích kroků.
- Při žádosti o plán pouze prozkoumej projekt a vysvětli postup. Při implementaci dokonči zadaný krok včetně testů. Další kroky ze ZADANI.md počkají na samostatné zadání.
- Uživatel kontroluje změny ve VS Code. Stage, commit, merge, push a nasazení prováděj jen na jeho výslovný pokyn. Nezahazuj jeho práci ani nepřepisuj historii.
- Na závěr stručně vysvětli jednu důležitou změnu na konkrétním příkladu z kódu. Uveď upravené soubory, výsledky kontrol a postup, jak změnu vyzkoušet.

## Aplikace a testování

- Mluv s uživatelem česky. Vysvětli podstatnou změnu jednoduše pro studenta JavaScriptu. Zachovej české rozhraní, dotykové ovládání a možnost skrýt notaci.
- Před úpravou přečti README.md a relevantní moduly. Upravuj src, testy a případně build.js. dist vzniká příkazem npm run build. Nikdy neopravuj pouze dist.
- Používej Node 22+, npm ci pro čistou instalaci, npm test a npm run build před předáním. Zachovej spuštění dist/index.html offline. Otestuj obrazovky kolem 360 px i desktop, dotyk, klávesnici, krokování, pozastavení, vlastní zápis, F2L a fingertricky. Nahlas, co nebylo možné ověřit.
- Model v cube.js musí být nezávislý na DOM. Data odděluj od UI. Používej ID sady a případu, ne překládané popisky. Vlastní algoritmus nesmí přepsat vestavěný případ.
- Neměň varianty PLL bez zadání. Zápis, lekce, číslování, video a průběh animace musí odpovídat. Půlotáčka může mít různý směr, ale musí skončit ve stejném stavu. Doporučený prstoklad nezaměňuj za prokázaný.
- tests/positions.json zachycuje počáteční pozice před refaktoringem. Při selhání zjisti příčinu, nepřepisuj automaticky referenční hodnoty. Testy UI používají náhražku DOM a nenahrazují kontrolu v prohlížeči.
- Časovač odděl od rychlosti animace a od klávesových zkratek přehrávače. Při přepínání obrazovek ukonči nepotřebné posluchače a animace.
- Nerozšiřuj rozsah úkolu bez důvodu. Před nasazením z místního projektu si s uživatelem potvrď cílové prostředí. Nezveřejňuj soukromé soubory.
