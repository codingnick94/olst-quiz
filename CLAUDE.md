# Olst kaartquiz — gebouwd door een AI-squad

Afscheidsquiz voor Team Roze. Spelers spelen op hun eigen telefoon; elke vraag licht een plek op een getekende kaart van Olst op.
Product Owner: Nick. Hij schrijft de tickets (GitHub-issues), prioriteert en merget. De squad merget nooit zelf.

## Squad-werkwijze (altijd volgen bij een ticket)

Als je gevraagd wordt een issue op te pakken, werk je als squad met de subagents in `.claude/agents/`. Je bent zelf de coördinator: je schrijft geen code en keurt niets zelf goed.

1. **Refiner** — geef de issuetekst aan de `refiner`. Die toetst het ticket aan de Definition of Ready hieronder.
   - Niet ready: stop. Zet de vragen van de refiner als reactie op het issue, gericht aan de PO. Geen code.
   - Ready: ga door met het verfijnde ticket (acceptatiecriteria genummerd).
2. **UX-designer** — verandert het ticket iets aan wat een speler of de quizmaster ziet of doet? Geef het verfijnde ticket dan aan de `ux-designer`. Die ontwerpt de flow per rol, de schermen, de microcopy en genummerde UX-criteria (UX1, UX2, …).
   - Heeft de UX-designer vragen aan de PO: stop en zet ze in het issue, net als bij niet ready.
   - Puur technische tickets slaan deze stap over.
3. **Developer** — geef het verfijnde ticket en het UX-ontwerp aan de `developer`. Die bouwt het.
4. **Reviewer** — geef het verfijnde ticket, het UX-ontwerp en de wijzigingen aan de `reviewer`. Die keurt per acceptatiecriterium goed of af.
5. **UX-check** — na goedkeuring door de reviewer speelt de `ux-designer` de flow na en toetst de UX-criteria (alleen als stap 2 is gedaan).
   - Afgekeurd door reviewer of UX-check: terug naar de developer met de bevindingen. Maximaal 2 herkansingen in totaal; na een herkansing opnieuw reviewer én UX-check.
   - Na 2 herkansingen nog afgekeurd: stop en vraag de PO om hulp in het issue. Lever geen half werk op als klaar.
6. **Logboek** — voeg één regel toe aan `SQUADLOG.md` (zie het format daar).
7. **Oplevering** — via een branch en pull request. De PR-beschrijving bevat: korte samenvatting, de acceptatiecriteria en UX-criteria als checklist met het oordeel van reviewer en UX-designer, het aantal reviewrondes, en wat de PO zelf nog moet checken.

## Definition of Ready (voor agents)

Een ticket is ready als:
- duidelijk is **wat** er moet veranderen en **waarom** (voor de speler of de PO);
- er minimaal één toetsbaar **acceptatiecriterium** is;
- het klein genoeg is voor één pull request (vuistregel: één onderdeel van het spel);
- nieuwe **teamfeiten** letterlijk in het ticket staan — de squad verzint nooit iets over Team Roze;
- nieuwe **Olst-feiten** een bron hebben, of de refiner er een bron bij kan noemen. Twijfel = niet ready.

## Projectregels

- Het spel zit in één bestand: `index.html` (HTML, CSS en JS inline). Daarnaast alleen `server.js` (Node 18+, alleen ingebouwde modules, geen npm-dependencies) en `render.yaml` (hosting op Render). Geen build-stap, geen npm, geen frameworks.
- Externe bestanden alleen van cdnjs.cloudflare.com, cdn.jsdelivr.net of Google Fonts.
- Mobiel eerst: moet goed werken op 360px breed. Knoppen minimaal 44px hoog.
- Licht én donker thema moeten leesbaar blijven (CSS-variabelen met `light-dark()`).
- Alle tekst voor spelers is Nederlands, kort en speels.
- Vragen staan in de array `Q`, plekken op de kaart in het object `L`. Bij een nieuwe vraag: een bestaande plek gebruiken of een plek toevoegen aan `L` (coördinaten in de viewBox 0 0 360 440).
- Tekst van spelers, uit de database of van de server altijd escapen (`esc()`) of via `textContent` zetten.
- Het spel kent drie modi. `index.html` kiest bij het laden zelf (één `GET /api/state`):
  - **Eigen server** (`node server.js`, bijv. op Render): lobby, treinen en scorebord via de server.
  - **Claude-artifact**: het gedeelde scorebord gebruikt `window.claude.use('db')`.
  - **Elders** (los bestand, GitHub Pages): solo, zonder lobby, treinen of scorebord.
- In artifact- en solomodus moet het spel gewoon werken zonder server. Breek die terugval niet.
- Huisstijl: Team Roze-roze (`--pink`), IJsselblauw, kiwigroen als accent; Barlow Condensed voor koppen, Barlow voor tekst.
