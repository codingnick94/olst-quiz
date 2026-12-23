# Squadlog

Eén regel per ticket dat de squad oppakt. Dit is het meetmateriaal voor de innovatieweek: welke tickets gaan vanzelf, waar loopt de squad vast, en hoe vaak moet de PO ingrijpen.

| Datum | Issue | Ready bij eerste keer? | Reviewrondes | Uitkomst | Waar was een mens nodig? |
|---|---|---|---|---|---|
| 2026-12-21 | #2 Spoorbord in plaats van de kaart (solo) | Nee: 3 vragen (aantal vragen in Q, kiwi/joker-zinnen, scorebord); PO koos alle 15, rest volgens voorstel | 1 | Goedgekeurd, PR | PO-antwoord op aantal vragen; PO-check op ingekorte uitleg Q[1]/Q[13] en scorebord als artifact |
| 2026-12-21 | #3 Pacman per lijn en strafpunten | Ja (aannames uit PO-gesprek ingevuld) | 1 | Goedgekeurd, zelfde PR als #2 | PO-check: extra feedbacktekst en strafpunten blijven doorlopen als de pacman je eenmaal heeft |
| 2026-12-21 | #3 vervolg: strafpunt alleen bij fout | Ja (PO-besluit na PR) | 1 | Goedgekeurd, zelfde PR | PO koos de spelregel |
| 2026-12-21 | #4 Samen spelen: host-link en alle spelers live | Ja | 2 | Goedgekeurd na 1 herkansing (gemiste uitslag, drukte op één plek), zelfde PR | Niet getest tegen echte platform-db; rechten in artifact-instellingen door PO |
| 2026-12-21 | #5 Eindstand: verste + minste straf | Ja (aannames: gedeelde winnaars, oud scorebord blijft) | 1 | Goedgekeurd, zelfde PR | PO-check: twee lijsten (eindstand en puntenscorebord) onder elkaar |
| 2026-12-21 | #8 Antwoordkleuren: groen bij goed, rood bij fout | Ja (feedback PO na spelen) | 1 | Goedgekeurd, zelfde PR | PO-check: goede antwoord ook groen als je fout zat |
| 2026-12-21 | #9 Spoorbord: stations Wijhe en Olst, seinen, happende trein | Ja (bron: schets PO) | 1 | Goedgekeurd, zelfde PR | PO koos meldtekst 'De trein hapt je!'; seinen 252/246 onder elkaar i.p.v. naast elkaar |
| 2026-12-21 | #9 vervolg: meldtekst 'De trein hapt je!' | Ja (PO-besluit) | 1 | Goedgekeurd, zelfde PR | — |
| 2026-12-22 | #10 Samen spelen op Render, zonder Claude-artifact | Ja (PO-besluiten: nieuwe web service, geheime host-link, gratis plan) | 2 | Goedgekeurd na 1 herkansing (PATCH-groei, streamlimiet), zelfde PR | PO paste CLAUDE.md aan (server.js toegestaan); niet getest op echte Render |
| 2026-12-22 | #11 Treinen pas vanaf vraag 4 | Ja | 1 | Goedgekeurd in 1 ronde, zelfde PR | Startmoment in één constante P; max 12 strafpunten |
| 2026-12-22 | #12 Solo spelen helemaal weg | Ja (PO koos 'Solo helemaal weg') | 1 | Goedgekeurd in 1 ronde, zelfde PR | PO paste CLAUDE.md aan (alleen samen); statische site toont alleen nog melding |
| 2026-12-22 | #14 Trein vanaf vraag 5, wissel eerder | Ja (PO koos 'Wissel eerder') | 1 | Goedgekeurd in 1 ronde, zelfde PR | W = max(round(N/2), N-P-2): bij 15 vragen W=9, samensmelten na vraag 13 |
| 2026-12-22 | #13 Vraagscherm compacter op mobiel | Ja | 1 | Goedgekeurd in 1 ronde, zelfde PR | Alleen CSS onder 860px; Q8 op 390×664 nog 9px marge |
| 2026-12-22 | #15 Host kan altijd opnieuw beginnen | Ja | 1 | Goedgekeurd in 1 ronde, zelfde PR | Bevestiging met tweede tik binnen 4 s (geen confirm, werkt ook in artifact) |
| 2026-12-22 | #6 De definitieve 15 vragen | Ja (vragen letterlijk van PO) | 1 | Goedgekeurd in 1 ronde, zelfde PR | Foute datums bij 3/8/9/12 verzonnen op verzoek PO; kleine spellingcorrecties |
| 2026-12-22 | #16 Nieuwe lobby begint leeg | Ja | 1 | Goedgekeurd in 1 ronde, zelfde PR | Alleen tests van het gewijzigde deel gedraaid (wens PO) |
