# Tah po tahu

Česká aplikace pro trénink skládání Rubikovy kostky 3×3 metodou CFOP. Na interaktivní 3D kostce si můžeš projít algoritmus tah po tahu, označit si případy k procvičení a na stopkách změřit čas celého složení.

## Rychlé spuštění

1. Na GitHubu vyber **Code → Download ZIP** a rozbal celý archiv.
2. V rozbalené složce otevři [`dist/index.html`](dist/index.html) v moderním prohlížeči. Soubory ve složce `dist` nech pohromadě.
3. Na úvodní obrazovce najdeš **Timer**. Pro trénink přejdi do **Učení algoritmů**.

Aplikace funguje offline. K tréninku nepotřebuješ účet ani instalaci Node.js.

## Učení algoritmů

| Sada | Případy | Co trénuješ |
| --- | ---: | --- |
| **PLL** | 21 | Přesun rohů a hran poslední vrstvy na správná místa. |
| **OLL** | 57 | Otočení dílků poslední vrstvy žlutou nahoru. U každého případu najdeš obtížnost od 1 do 5 a její vysvětlení. |
| **F2L** | 41 | Vložení posledního páru do pravého předního slotu. Každý případ má tři varianty řešení a nápovědu **Jak na to**. |

**Zkus F2L 22.** Přehraj první variantu se sedmi tahy a potom druhou s pěti. Obě začínají ze stejné pozice a složí první dvě vrstvy. Vypni zvýraznění páru a porovnej, jak se po každém postupu změní horní vrstva.

### Ovládání přehrávače

| Ovládání | Akce |
| --- | --- |
| Mezerník | Spustí nebo pozastaví přehrávání. |
| ← / → | Vrátí se o tah zpět nebo přehraje další tah. |
| Kliknutí na tah v zápisu | Přesune kostku na začátek vybraného tahu. |
| Tažení myší nebo prstem | Otočí pohled na kostku. |
| Dvojitý pohled | Zobrazí stejnou kostku ze dvou protilehlých stran. Kliknutím nebo dotykem zvětšíš vybraný pohled. |
| Výchozí pohled | Vrátí původní úhel pohledu a zachová pozici v algoritmu. |

Pod kostkou můžeš změnit rychlost, zapnout opakování nebo skrýt zápis. Při vstupu do F2L se zobrazí jedna kostka. Dvojitý pohled můžeš kdykoliv zapnout.

Přes **Vlastní algoritmus** můžeš vyzkoušet i vlastní zápis, například `(R U R' U')2`. Závorka se provede dvakrát. Limit je 300 tahů po rozbalení opakování. Vlastní zápis je dočasný a nemění vestavěné algoritmy.

### Jak sledovat pokrok

- **Fajfkou** označ, že případ umíš. Zelené číslo u sady ukazuje počet zvládnutých případů, červené počet zbývajících.
- **Vlajkou** zapni výběr k procvičení, označ jeden nebo více případů a opětovným stiskem vlajky výběr dokonči. Vybrané případy mají červené pozadí. Fajfky a vlajky fungují nezávisle.
- U F2L platí označení pro všechny tři varianty daného případu.

Prohlížeč ukládá označení vestavěných případů do `localStorage`. Pro zachování pokroku používej stejný profil prohlížeče a stejnou adresu včetně portu. Například `localhost:5000` a `localhost:8080` mají oddělená data. Při otevření přímo z disku závisí ukládání na prohlížeči. Pokrok se mezi zařízeními nesynchronizuje.

## Timer

1. **Start** proběhne při puštění mezerníku. Můžeš ho předem držet, jak dlouho chceš.
2. **Zastavení** proběhne při dalším stisku mezerníku.
3. **Vynulování** provedeš dalším stiskem. Pro nový pokus mezerník znovu stiskni a pusť.

Stejné tři akce můžeš postupně provést klepnutím na ciferník. Stopky zobrazují setiny sekundy a jeden oběh trvá minutu. Přechodem k algoritmům se měření zastaví. Po návratu uvidíš výsledek, dokud ho nevynuluješ nebo stránku neobnovíš. Historie časů se neukládá.

## Vývoj

Projekt používá JavaScript bez aplikačního frameworku. Pro vývoj potřebuješ Node.js 22 nebo novější a npm. V kořenové složce projektu spusť následující příkazy.

```sh
npm ci
npm run dev
```

Otevři [vývojový server](http://127.0.0.1:8080/) a po změnách obnov stránku. Server zastavíš pomocí `Ctrl+C`. Ve Windows můžeš místo `npm` použít `npm.cmd`.

### Kde co najdeš

| Soubor | Úloha |
| --- | --- |
| [src/app.js](src/app.js) | Přepínání obrazovek a jejich klávesových zkratek. |
| [src/catalog.js](src/catalog.js) | Katalog případů včetně PLL. Data pro další sady jsou v [oll.json](research/oll.json) a [f2l.json](research/f2l.json). |
| [src/cube.js](src/cube.js) | Čtení zápisu, otáčení dílků a výpočet stavů kostky po jednotlivých tazích. |
| [src/renderer.js](src/renderer.js) | Vykreslení 3D kostky a náhledů pomocí Canvas 2D. |
| [src/player.js](src/player.js) | Výběr případů, přehrávání, ovládání pohledů a ukládání pokroku. |
| [src/timer.js](src/timer.js) a [src/timer-view.js](src/timer-view.js) | Měření času, ovládání stopek a vykreslení ciferníku. |
| [src/index.html](src/index.html), [base.css](src/base.css) a [training.css](src/training.css) | Struktura stránky a vzhled na počítači i mobilu. |

### Testy a sestavení

```sh
npm test
npm run build
```

Automatické [testy](tests/) kontrolují mimo jiné počáteční pozice kostky, všech 123 řešení F2L, přehrávání, ukládání značek a měření času. Část testů simuluje rozhraní prohlížeče. Rozložení na různých obrazovkách, klávesnici a dotyk proto ověř také v prohlížeči.

Zdrojové soubory upravuj v `src`. Příkaz `npm run build` pomocí [build.js](build.js) znovu vytvoří offline verzi v `dist`. Před commitem zkontroluj i změny v této složce.
