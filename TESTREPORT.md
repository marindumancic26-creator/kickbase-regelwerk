# Testbericht für die lokale Vorschau

## Geprüft

- Windows, Node 24.14.1 und npm 11.11.0. `npm run build` erfolgreich. Der Produktionsbuild antwortete lokal mit HTTP 200. `npm audit` meldete keine bekannten Schwachstellen. Das ist keine vollständige Sicherheitsprüfung.
- `npm test` bestand beide Testgruppen. Die erste prüft 15 Gebote, I bis XV, die Bayern-Sonderregel, die beiden Fristen, die vier Punktwerte, Summen, Warnungen und das Escaping. Der zweite Test führt die echte Migration und den Seed zweimal für die Startdaten in PGlite aus. Auth-Schema, Benutzer-ID und Rollen sind lokal nachgebildet. Geprüft wurden RLS, gesperrte direkte Schreibzugriffe, fehlende Ratsrolle, private Entwürfe, atomare Freigabe und Versionskonflikt.
- Der Produktionsbuild bestand die Browserläufe in Chromium, WebKit und Firefox. Jeweils 320 × 568, 360 × 800, 375 × 667, 390 × 844, 393 × 852, 430 × 932, 768 × 1024, 1024 × 1366, 1440 × 900 und 1920 × 1080. Kein horizontaler Seitenüberlauf bei geschlossenen und geöffneten Geboten. Keine gemeldeten Konsolenfehler oder HTTP-Fehler im öffentlichen Testlauf.
- Frischer Aufruf von Gebot VIII, Öffnen und Schließen, markierte Frist, WhatsApp-Zieladresse, Suche nach Bayern, Sortierung und Bereichssprünge geprüft. Es wurde keine Nachricht gesendet.
- Lokaler Editor bei 390 × 844. Finanzwarnung, neues Gebot, langer Text mit HTML-Sonderzeichen, Entwurf, Reload, Freigabe, Löschen und Wiederherstellung bestanden. Die erste Fassung teilte ein Objekt zwischen Arbeits- und Lesefassung. Nach Trennung der Kopien liefen die Tests erfolgreich.
- `node tests/service.js` verwendet einen getrennten Produktionsbuild und fängt Supabase-Aufrufe im Browser ab. Login-Ablehnung, Login-Erfolg, Freigabe, Anzeige der Änderung in einer zweiten Sitzung, Logout, Ausfall mit Cache, Ausfall ohne Cache und Wiederverbindung bestanden. Das prüft die Clientintegration mit simulierten Antworten.
- Lighthouse im lokalen mobilen Labortest am Build. Vor Optimierung 89 Performance, 100 Accessibility, 753.006 Byte. Nach kleineren Texturen und Preload 97 Performance, 100 Accessibility, 379.836 Byte. Einzelmessungen vor der abschließenden Bewegungsanpassung, keine Zusage für reale Geräte. Der Bericht liegt lokal unter `reports/audit.json`.
- Screenshots in `reports/` visuell geprüft. Korrekturen betrafen den Umbruch von VIII, Kontrast der Ziffern und die mobilen Editor-Reiter. Die PNG-Dateien und Testberichte werden nicht veröffentlicht.
- Lokaler Scan der vorgesehenen Textdateien auf Schlüssel, private Pfade und E-Mail-Adressen. Nur die synthetische Testadresse unter example.org wurde gefunden.

- Ein zusätzlicher Chromium-Durchlauf hat eine JSON-Sicherung heruntergeladen, eine Testsaison veröffentlicht, den Export wieder importiert und ein einzelnes Gebot aus der Chronik wiederhergestellt. Alle Prüfungen bestanden.

## Reproduzieren

```sh
npm ci
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

In einem zweiten PowerShell-Fenster im selben Ordner ausführen. Der Editorlauf setzt den Demomodus voraus. Die Tests nutzen temporäre Browserprofile.

```powershell
npx playwright install chromium firefox webkit
$env:TEST_URL="http://127.0.0.1:4173/"
npm run browser -- --all --admin
node tests/service.js
npx lighthouse http://127.0.0.1:4173/ --chrome-flags="--headless --no-first-run" --only-categories=performance,accessibility --output=json --output-path=reports/audit.json
```

## Öffentliche Erstfassung

[GitHub Actions](https://github.com/marindumancic26-creator/kickbase-regelwerk/actions/runs/49908033740) veröffentlichte die freigegebene Lesefassung 1.0 unter [GitHub Pages](https://marindumancic26-creator.github.io/kickbase-regelwerk/). HTTPS ist erzwungen. Startseite und absolutes Open-Graph-Bild lieferten HTTP 200. Der Chromium-Test bestand mit der öffentlichen URL in allen zehn Größen einschließlich Direktaufruf von Gebot VIII. Der Editor ist in dieser Ausgabe deaktiviert.

## Supabase im Livebetrieb

Der [Produktionsbuild](https://github.com/marindumancic26-creator/kickbase-regelwerk/actions/runs/49911728199) verwendet Supabase. Gastabruf mit Publishable Key ergab 15 Gebote und die korrekten Startbeträge. Der Zugriff auf die Arbeitsfassung ergab HTTP 401. Die öffentliche Registrierung ist abgeschaltet. Das Dashboard und die API bestätigen die Einstellungen. Der Zugang im Footer öffnete die Anmeldemaske.

Die produktive PostgreSQL-Instanz bestand einen Transaktionstest mit nachgebildeten Rollen-Claims. Ein gewöhnliches Konto konnte den Arbeitsstand weder lesen noch speichern. Ein Ratsmitglied konnte Entwurf und Veröffentlichung speichern. Nach Rollback lagen weiterhin nur Revision 1 und Version 1.0 vor. Die Einladung wurde von Supabase angenommen. Passwortvergabe und anschließende Anmeldung mit dem persönlichen Konto stehen zur Prüfung durch den Empfänger aus.

## Noch offen

Passwort-Reset per SMTP, Token-Erneuerung, parallele Admins und Projektpause. Die echte WhatsApp-Vorschau, physische Geräte mit iOS Safari, Android Chrome und WhatsApp sowie Energiesparmodus, Touch-Bedienung, echte Zwischenablage und Bildraten sind noch zu prüfen. WebKit im Test ist kein iPhone.

## Offene Regelfrage

Gebot VI nennt eine freie Position und beispielhafte Punktabzüge. Die technische Beziehung zwischen beiden Angaben ist nicht definiert. Beide Angaben bleiben im Wortlaut erhalten. Die Anwendung berechnet und vollstreckt keine Strafen.
