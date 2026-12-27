# Tah po tahu 1.1 – Časovač

## První zpráva pro Codex

> Zatím nic neupravuj. Přečti AGENTS.md, README.md a ZADANI.md. Zkontroluj větev, rozpracované změny a spusť npm test. V src/player.js najdi, co dnes dělá mezerník a jak se zastaví animace. Ukaž mi na jednom příkladu, jak by se mohly ovladače přehrávače a časovače navzájem rušit. Navrhni rozhraní pro krok 1 a vysvětli, jak ho otestujeme bez čekání v reálném čase. Počkej na moje rozhodnutí.

## Cíl a rozsah

Zachovej všech 21 PLL, jejich natočení, vlastní zadání, interaktivní kostku, volbu F2L páru a česká doporučení k fingertrickům. Před implementací ověř výchozí testy a sestavení podle README.md. Pokud něco selže, popiš příčinu. Každý krok má jít otestovat zvlášť.

### Krok 1 – Měření bez obrazovky

Přidej samostatnou logiku měření a testy s řízeným časem. Čas předávej v milisekundách. V aplikaci bude zdrojem `performance.now()`. Výsledek vypočítej z rozdílu časů startu a zastavení. V této části vynech DOM, úložiště i simulaci kostky.

| Události v testu | Očekávaný výsledek |
| --- | --- |
| Stisk v čase 0 ms, uvolnění ve 299 ms | Časovač zůstane v klidu, žádný pokus. |
| Stisk v 0 ms, držení do 300 ms | Časovač je připravený. Čas ještě neběží. |
| Uvolnění přesně ve 300 ms, další stisk v 1 534 ms | Vznikne jediný výsledek 1 234 ms. |
| Držení do 900 ms, uvolnění, další stisk v 1 900 ms | Výsledek je 1 000 ms. Doba držení se nepočítá. |
| Opakovaný signál stisku při držení nebo uvolnění po zastavení | Žádný nový pokus ani další start. |
| Zrušení během přípravy a následné uvolnění | Žádný start. |

### Krok 2 – Obrazovka a ovládání

- Přidej přepínání mezi Tréninkem a Časovačem. Při odchodu z Tréninku zastav animaci. Po návratu zachovej případ i pozici včetně rozpracovaného tahu.
- Připoj mezerník a velkou dotykovou plochu. Po 300 ms držení viditelně signalizuj připravenost. Zobrazuj setiny sekundy. Ošetři automatické opakování kláves, ztrátu fokusu a zrušený dotyk.
- Ověř, že jeden stisk obsluhuje jen aktivní obrazovka, ve formuláři lze psát a po opakovaném přepínání se události nezpracují vícekrát. Otestuj dotyk na úzkém displeji i klávesnici na počítači.

### Krok 3 – Historie a osobní rekord

Ukaž poslední pokusy a osobní rekord. Ulož celé milisekundy lokálně pod verzovaným klíčem. Kód ukládání odděl od DOM a simulace kostky. Otestuj obnovení stránky a nedostupné nebo poškozené úložiště. Při chybě umožni měření a viditelně upozorni na dočasnost dat.

### Kontrola po každém implementovaném kroku

Spusť `npm test` a `npm run build`. Vysvětli změnu a konkrétní postup ověření. Uveď zbývající rizika. Nic nepublikuj.

## Další etapa, až o ni požádám

Přidej výběr sady a začni několika OLL případy. Ověř rozpoznání podle orientace horní vrstvy a zachování F2L. OLL nemusí řešit permutaci. Připrav test s různými permutacemi, ať úspěch nezávisí jen na použití inverze téhož algoritmu. Nezobrazuj rady PLL u stejnojmenných OLL. Až po ověření dat, UI a zdrojů rozšiř sadu na 57 případů.
