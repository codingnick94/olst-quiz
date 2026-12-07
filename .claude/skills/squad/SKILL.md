---
name: squad
description: Laat de squad (refiner, developer, reviewer) een ticket van de backlog oppakken. Gebruik als iemand "/squad <issuenummer>" of "/squad <tickettekst>" typt, of vraagt een ticket door de squad te laten doen.
---

Pak het opgegeven ticket op volgens de **Squad-werkwijze** in `CLAUDE.md`:

1. Haal de tekst van het issue op (nummer uit de opdracht). Lukt dat niet, of staat de tickettekst al in de opdracht, gebruik dan die tekst. Lukt geen van beide: vraag de PO de tickettekst te plakken.
2. `refiner` → bij NIET READY: vragen aan de PO terugzetten en stoppen.
3. `developer` → bouwt.
4. `reviewer` → keurt goed of af; bij afkeuren terug naar de developer, maximaal 2 herkansingen.
5. Regel toevoegen aan `SQUADLOG.md`.
6. Opleveren via branch en pull request met de checklist uit `CLAUDE.md`. Niet mergen.

Meld aan het eind in het issue: uitkomst, aantal reviewrondes, en waar de PO nog naar moet kijken.
