# TaxDrive – Dienstwagenrechner

Digitales Entscheidungstool zur Dienstwagenbesteuerung. TaxDrive vergleicht die 1-%-Regelung mit der Fahrtenbuchmethode und berücksichtigt dabei neben der Steuer auch den Zeit- und Kostenaufwand für das Fahrtenbuch.

**Zielgruppe der ersten Version:** Arbeitnehmerinnen und Arbeitnehmer in Deutschland, denen ein Dienstwagen auch zur privaten Nutzung überlassen wird (§ 8 Abs. 2 EStG in Verbindung mit § 6 Abs. 1 Nr. 4 EStG).

## Aktueller Stand

- Berechnung des geldwerten Vorteils nach beiden Methoden
- Dokumentationskosten einschließlich Opportunitätskosten der Arbeitszeit
- Break-even-Punkt: privater Nutzungsanteil, bis zu dem sich das Fahrtenbuch lohnt
- Eingabeformular mit Prüfung der Angaben
- Dashboard mit sofort aktualisiertem Vergleich und Empfehlung
- Interaktive Sensitivitätsanalyse für Privatanteil, Fahrzeugkosten und Zeitaufwand
- Szenarienvergleich: 1-%-Regelung, manuelles und digitales Fahrtenbuch

## Geplant

- Fahrten zwischen Wohnung und erster Tätigkeitsstätte
- Elektro- und Hybridfahrzeuge
- Ergebnisbericht zum Drucken

## Rechenmodell

| Größe | Formel |
|---|---|
| Nutzungswert nach 1-%-Regelung | `NP = 12 × 0,01 × L` |
| Nutzungswert nach Fahrtenbuch | `NF = K × p` |
| Belastung nach 1-%-Regelung | `BP = t × NP` |
| Belastung nach Fahrtenbuch | `BF = t × NF + A` |
| Break-even-Anteil | `p* = (t × NP − A) / (t × K)` |

`L`: Bruttolistenpreis, auf volle 100 € abgerundet · `K`: jährliche Gesamtkosten · `p`: privater Nutzungsanteil · `t`: Grenzsteuersatz · `A`: zusätzliche Kosten des Fahrtenbuchs

## Grenzen des Modells

Das Modell gilt derzeit für Verbrenner bei ganzjähriger Überlassung und ohne Arbeitsweg. Kostendeckelung, Zuzahlungen, Sozialabgaben und Umsatzsteuer sind nicht berücksichtigt. Die Ergebnisse sind Schätzungen und ersetzen keine Steuerberatung.

## Entwicklung

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run dev
npm test
npm run build
```

Technik: TypeScript, React, Vite, Tailwind CSS, Recharts, Vitest. Die Steuerparameter liegen getrennt von der Rechenlogik in `src/domain/taxRules.ts`.
