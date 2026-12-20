# První zpráva pro Codex

Pokračuj ve vývoji existující aplikace Tah po tahu. Přečti AGENTS.md a README.md, prohlédni si src a testy. Spusť výchozí testy a sestavení. Pokud něco selže, popiš příčinu. Zachovej všech 21 PLL, jejich natočení, vlastní zadání, interaktivní kostku, volbu F2L páru a česká doporučení k fingertrickům. Chci při práci rozumět kódu.

Jako první samostatnou změnu přidej obrazovku Časovač a jednoduché přepínání mezi ní a Tréninkem. Při návratu zachovej zvolený případ a pozici. Zastav přehrávání na pozadí. Kód měření a ukládání odděl od DOM a simulace kostky.

- Použij mezerník a velkou dotykovou plochu. Při podržení 300 ms ukaž připravenost, po uvolnění začni měřit. Další stisk měření zastaví. Krátký dotyk před startem, automatické opakování klávesy ani uvolnění po stopnutí nesmí založit pokus. Ošetři ztrátu fokusu a zrušený dotyk.
- Čas počítej z rozdílu hodnot performance.now(). Ukládej celé milisekundy, zobrazuj setiny. Zkratky nesmějí ovládat přehrávač při tréninku časů ani zasahovat do formulářů.
- Ukaž poslední pokusy a osobní rekord. Ulož je lokálně pod verzovaným klíčem. Při chybě úložiště umožni měření a viditelně upozorni na dočasnost dat. Otestuj obnovení stránky.
- Přidej testy přechodů stavů s řízeným časem. Ověř mobilní rozložení, klávesnici a návrat do přehrávače. Spusť npm test a npm run build. Shrň změny a zbývající rizika. Zatím nic nepublikuj.

## Další etapa, až o ni požádám

Přidej výběr sady a začni několika OLL případy. Ověř rozpoznání podle orientace horní vrstvy a zachování F2L. OLL nemusí řešit permutaci. Připrav test s různými permutacemi, ať úspěch nezávisí jen na použití inverze téhož algoritmu. Nezobrazuj rady PLL u stejnojmenných OLL. Až po ověření dat, UI a zdrojů rozšiř sadu na 57 případů.
