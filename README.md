# Olst kaartquiz

Afscheidsquiz voor Team Roze — *al het moois begint in Olst*. Speel `index.html` op je telefoon.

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
