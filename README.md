# TaxDrive – Dienstwagenrechner

Digitales Entscheidungstool zur Dienstwagenbesteuerung. TaxDrive vergleicht die 1-%-Regelung mit der Fahrtenbuchmethode und berücksichtigt dabei neben der Steuer auch den Zeit- und Kostenaufwand für das Fahrtenbuch.

**Zielgruppe der ersten Version:** Arbeitnehmerinnen und Arbeitnehmer in Deutschland, denen ein Dienstwagen auch zur privaten Nutzung überlassen wird (§ 8 Abs. 2 EStG in Verbindung mit § 6 Abs. 1 Nr. 4 EStG).

## Aktueller Stand

- Startseite und Rechner
- Berechnung des geldwerten Vorteils nach beiden Methoden
- Verbrenner, Elektrofahrzeuge und begünstigte Plug-in-Hybride
- Fahrten zwischen Wohnung und erster Tätigkeitsstätte
- Kauf (Abschreibung über acht Jahre) oder Leasing
- Dokumentationskosten einschließlich Opportunitätskosten der Arbeitszeit
- Break-even-Punkt: privater Nutzungsanteil, bis zu dem sich das Fahrtenbuch lohnt
- Eingabeformular mit Prüfung der Angaben
- Dashboard mit sofort aktualisiertem Vergleich und Empfehlung
- Interaktive Sensitivitätsanalyse für Privatanteil, Fahrzeugkosten und Zeitaufwand
- Szenarienvergleich: 1-%-Regelung, manuelles und digitales Fahrtenbuch
- Ergebnisbericht zum Drucken oder Speichern als PDF

## Rechenmodell

| Größe | Formel |
|---|---|
| Nutzungswert nach 1-%-Regelung | `NP = min(12 × (0,01 + 0,0003 × e) × L, K)` |
| Nutzungswert nach Fahrtenbuch | `NF = K × (p + w)` |
| Belastung nach 1-%-Regelung | `BP = t × NP` |
| Belastung nach Fahrtenbuch | `BF = t × NF + A` |
| Break-even-Anteil | `p* = (t × NP − A) / (t × K) − w` |

`L`: angesetzter Bruttolistenpreis, bei Elektro und Hybrid anteilig, auf volle 100 € abgerundet · `K`: angesetzte jährliche Gesamtkosten · `e`: einfache Entfernung zur Arbeit in km · `p`: privater Nutzungsanteil ohne Arbeitsweg · `w`: Anteil des Arbeitswegs · `t`: Grenzsteuersatz · `A`: zusätzliche Kosten des Fahrtenbuchs

Die steuerlichen Regeln, Annahmen und Quellen stehen in [docs/steuerregeln.md](docs/steuerregeln.md).

## Grenzen des Modells

Das Modell gilt für die ganzjährige Überlassung an Arbeitnehmer ab 2025. Zuzahlungen, Familienheimfahrten, die Einzelbewertung des Arbeitswegs, Sozialabgaben und Umsatzsteuer sind nicht berücksichtigt. Die Ergebnisse sind Schätzungen und ersetzen keine Steuerberatung.

## Entwicklung

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run dev
npm test
npm run build
```

Technik: TypeScript, React, Vite, Tailwind CSS, Recharts, Vitest. Die Steuerparameter liegen getrennt von der Rechenlogik in `src/domain/taxRules.ts`.

Jeder Push auf `main` wird getestet und über GitHub Pages veröffentlicht (`.github/workflows/deploy.yml`).
