# Tah po tahu

Český 3D přehrávač pro trénink 3×3. Obsahuje všech 21 PLL, vlastní zápis, zvýraznění F2L páru a doporučení k pohybu prstů. Zdrojový kód je v JavaScriptu bez aplikačního frameworku.

## Jen chci trénovat

Rozbal celý ZIP a otevři dist/index.html v moderním prohlížeči. Funguje i offline, kromě externích odkazů na návody. Vlastní zadání je dočasné.

## Chci upravovat aplikaci ve VS Code

Otevři celou složku Tah-po-tahu, ve které je package.json. Pro vývoj použij Node.js 22 nebo novější s npm. V terminálu v této složce spusť postupně následující příkazy. Ve Windows můžeš při potížích s PowerShellem použít npm.cmd.

```sh
npm ci
npm test
npm run dev
```

První příkaz potřebuje internet. Otevři http://127.0.0.1:8080/ a po změnách v src obnov stránku. Server zastavíš Ctrl+C. Pokud je port obsazený, uvolni ho nebo změň v build.js. Přímo ze souboru otevírej pouze dist/index.html, protože moduly v src potřebují lokální server.

Po úpravách spusť npm test a npm run build. Výsledkem je aktualizovaný dist. Formátování celého projektu spouští npm run format. Nástroje esbuild a Prettier jsou pouze vývojové závislosti.

## Jak kód číst

1. src/catalog.js registruje sady a případy pod stabilními ID, například pll/Rb. Změnu zápisu zkus nejprve v editoru v aplikaci.
2. src/cube.js rozebere zápis a přes inverzi vytvoří počáteční stav. frames ukládá i výsledky jednotlivých tahů. Osy míří doprava, nahoru a dopředu.
3. src/player.js řídí rozhraní a čas animace. Pozice 2.5 znamená dva dokončené tahy a polovinu času třetího.
4. src/renderer.js vykresluje geometrii přes Canvas 2D. src/ui.js obsahuje paletu a přístup k prvkům.
5. src/technique.js navrhuje úchop, src/lessons.js obsahuje poznámky a odkazy, src/guide.js kreslí kontakt a detail. Volba prstů je doporučení. Testy ověřují geometrii, ne ergonomii.
6. src/index.html, base.css a guide.css určují rozložení a vzhled.

## Předání projektu

Codexu otevři celý rozbalený adresář a použij ZADANI.md. AGENTS.md shrnuje pravidla. Při založení vlastního repozitáře začni uložením této verze jako výchozího commitu. Archiv neobsahuje historii Gitu ani konfiguraci soukromého hostingu. Úpravy v místní kopii se automaticky nepromítnou do online verze.

## Limity

Aktuální verze obsahuje jedinou sadu PLL. Připravená registrace dalších sad ještě neřeší jejich výběr v UI. Přehrávač končí složenou kostkou, což je simulace jedné možné situace. Podporuje závorky s opakováním a nejvýše 300 rozbalených tahů. Pro některé vlastní tahy se zobrazí jen animace. Časovač, účty, historie a OLL zatím nejsou implementované.
