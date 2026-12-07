# Olst kaartquiz

Afscheidsquiz voor Team Roze — *al het moois begint in Olst*. Speel `index.html` op je telefoon.

Zonder server werkt `index.html` gewoon solo: los geopend of op GitHub Pages speel je zonder lobby en zonder gedeeld scorebord. Met de eigen server (`server.js`) speelt iedereen via één link, wacht in een lobby en vertrekt tegelijk.

Deze repo wordt doorontwikkeld door een **AI-squad**: drie agents die samen een ticket van de backlog oppakken.

| Rol | Wat doet hij | Bestand |
|---|---|---|
| Refiner | Toetst het ticket aan de Definition of Ready, maakt acceptatiecriteria of stelt vragen aan de PO | `.claude/agents/refiner.md` |
| Developer | Bouwt het ticket in `index.html` | `.claude/agents/developer.md` |
| Reviewer | Keurt per acceptatiecriterium goed of af, max. 2 herkansingen | `.claude/agents/reviewer.md` |
| PO (Nick) | Schrijft tickets, beantwoordt vragen, merget | — |

De werkwijze en de Definition of Ready staan in [`CLAUDE.md`](CLAUDE.md). Elke run komt in [`SQUADLOG.md`](SQUADLOG.md).

## Een ticket laten oppakken

1. Maak een issue met het template **Ticket voor de squad**.
2. Schrijf in een reactie: `@claude pak dit ticket op`.
3. De squad reageert in het issue: óf vragen (ticket niet ready), óf een pull request.
4. Check de PR, speel de quiz op je telefoon, merge.

In Claude Code (web) kan het ook met `/squad <issuenummer>`.

## Eenmalige setup (alles in de browser)

1. Installeer de [Claude GitHub App](https://github.com/apps/claude) op deze repo.
2. Maak een API-key in de [Claude Console](https://platform.claude.com) en zet die onder *Settings → Secrets and variables → Actions* als `ANTHROPIC_API_KEY`.
3. Optioneel: zet *Settings → Pages* aan (branch `main`, map `/`) zodat de quiz een eigen link krijgt.

## Online zetten op Render

1. Kies in Render **New > Blueprint** en selecteer deze repository. Render leest `render.yaml` en maakt de dienst `olst-kaartquiz` aan.
2. Zoek bij de dienst onder **Environment** de waarde van `HOST_PIN`. Dat is je quizmastercode.
3. Open de `onrender.com`-link en controleer of de startpagina verschijnt. Stap in met een testnaam. Je komt in de lobby. Klik daar op **Ik ben de quizmaster**, vul je code in en kijk of je testnaam in de lijst staat. Klik daarna op **Sessie wissen** om de testnaam weer weg te halen.

## Op de dag zelf

- Open de link minstens 5 minuten vooraf. De gratis dienst slaapt na 15 minuten zonder verkeer, en wakker worden duurt ongeveer een minuut.
- Laat je eigen tabblad open tot het einde. Slapen of een nieuwe push wist de stand, omdat de gratis dienst geen opslag bewaart.
- Klik op het startscherm of in de lobby op **Ik ben de quizmaster**, vul je code in en klik op **Sessie wissen** om testdata weg te halen.
- Deel de link. Iedereen stapt in en wacht in de lobby. Klik op **Vertrek** en iedereen krijgt tegelijk vraag 1.

## Lokaal proberen

Node 18 of nieuwer is genoeg, er zijn geen pakketten nodig.

```
HOST_PIN=kies-een-code node server.js
```

Open daarna http://localhost:3000. Zonder `HOST_PIN` kiest de server zelf een code en zet die in de log.
