---
name: squad
description: Laat de squad (refiner, UX-designer, developer, reviewer) een ticket van de backlog oppakken. Gebruik als iemand "/squad <issuenummer>" of "/squad <tickettekst>" typt, of vraagt een ticket door de squad te laten doen.
---

Pak het opgegeven ticket op volgens de **Squad-werkwijze** in `CLAUDE.md`:

1. Haal de tekst van het issue op (nummer uit de opdracht). Lukt dat niet, of staat de tickettekst al in de opdracht, gebruik dan die tekst. Lukt geen van beide: vraag de PO de tickettekst te plakken.
2. `refiner` → bij NIET READY: vragen aan de PO terugzetten en stoppen.
3. `ux-designer` → ontwerpt flow, schermen, microcopy en UX-criteria (overslaan bij puur technische tickets). Vragen aan de PO: terugzetten en stoppen.
4. `developer` → bouwt, volgens ticket en UX-ontwerp.
5. `reviewer` → keurt goed of af; daarna `ux-designer` → UX-check. Bij afkeuren door een van beide terug naar de developer, maximaal 2 herkansingen in totaal.
6. Regel toevoegen aan `SQUADLOG.md`.
7. Opleveren via branch en pull request met de checklist uit `CLAUDE.md`. Niet mergen.

Meld aan het eind in het issue: uitkomst, aantal reviewrondes, en waar de PO nog naar moet kijken.
