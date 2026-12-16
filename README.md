# Die heiligen Gebote der Liga

[Öffentliche Lesefassung 1.0](https://marindumancic26-creator.github.io/kickbase-regelwerk/) · [Gebot VIII](https://marindumancic26-creator.github.io/kickbase-regelwerk/#gebot-8)

Die Erstfassung wurde über den manuellen Workflow mit `first_edition` veröffentlicht. Sie verwendet die freigegebenen Startdaten und bietet keinen Editor. Zur Umstellung auf den Online-Editor zuerst Supabase nach SETUP.md einrichten, die Repository-Variablen setzen und den Workflow ohne `first_edition` starten. Die URL bleibt gleich.

Öffentlich lesbares Regelwerk für die Saison 2026/27. Enthalten sind die 15 Gebote mit fünf Tafeln, das Gericht, Preisgelder und die Chronik. Die Seite führt keine Zahlungen aus und hat keinen Zugriff auf Kickbase.

## Lokal starten

Mit Node.js 24 und npm im Projektordner ausführen.

```sh
npm install
npm run dev
```

Die Adresse steht im Terminal. Ohne Umgebungsvariablen öffnet sich die lokale Vorschau. Über das Siegel im Footer öffnet sich der Editor. Lokale Änderungen gelten nur in diesem Browserprofil und an dieser Adresse. Die Entwicklungsansicht und die Build-Vorschau haben unterschiedliche Ports und damit getrennte Speicher.

```sh
npm test
npm run build
npm run preview
```

Für die Browsertests zuerst die [Testanleitung](TESTREPORT.md) lesen. Die [Designnotizen](DESIGN.md) enthalten die Bildprompts.

## Aufbau

Vite bündelt die ES-Module und lokalen Schriften. Die statische Seite lädt in der Live-Fassung veröffentlichte Versionen aus Supabase. Die ID eines Gebots bleibt auch beim Umsortieren erhalten. Gebot VIII ist unter `#gebot-8` erreichbar. Ein geänderter Titel beeinflusst den Link nicht.

- `src/initial.js` enthält die lokale Vorlage. Der Build erzeugt daraus `supabase/seed.sql`. Der Seed überschreibt bestehende Veröffentlichungen nicht.
- `src/model.js` prüft Daten, formatiert Text und vergleicht Versionen. Die Finanzansicht berechnet Summen und Anteile aus den eingegebenen Preisen. Das Gericht liest die markierten Gebote.
- `src/view.js` und `src/main.js` stellen die öffentliche Ansicht dar. `src/council.js` lädt erst beim Öffnen des Editors. `src/store.js` trennt Browserdaten und Livebetrieb.
- PostgreSQL speichert die Arbeitsfassung als JSONB in einer Zeile. Die Funktion `save_book` prüft Adminrolle, Revision und Eingaben. Eine Freigabe legt im selben Vorgang eine unveränderliche Lesefassung an. Der Browser darf keinen Datensatz direkt schreiben. Die Historie enthält keine Kontodaten. Freitexte sind vor Freigabe auf private Angaben zu prüfen.
- Die öffentliche Chronik lädt alle Versionen in Blöcken. Bei sehr vielen Saisons steigt das Datenvolumen. Der lokale Cache enthält höchstens zehn Veröffentlichungen. Bei Platzmangel versucht die Anwendung nur die jüngste zu sichern.

## Einrichtung und Betrieb

1. [SETUP.md](SETUP.md) beschreibt Migration, Seed, Anmeldung, Adminrechte, SMTP und GitHub Pages.
2. [ADMIN.md](ADMIN.md) erklärt Bearbeitung, Freigabe, Backup, Wiederherstellung und Saisonwechsel.
3. Admins veröffentlichen Änderungen direkt aus dem Browser. Besucher sehen die Fassung beim nächsten Laden. GitHub Actions wird nur für Änderungen an der Anwendung benötigt.

## Grenzen und Fehlerbehebung

[Supabase Free](https://supabase.com/pricing) nennt 500 MB Datenbankgröße und eine mögliche Pause nach einer Woche Inaktivität. Bei einer Pause im Dashboard wiederherstellen. Eine Offline-Kopie ist mit der Version gekennzeichnet. Ohne Kopie erscheint ein Fehler mit erneutem Ladeversuch. Der Cache hilft bei einem Ausfall der Datenbank, solange der Browser die Anwendung selbst laden kann. Ein komplett offline startendes Gerät ist damit nicht abgedeckt.

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) begrenzt die veröffentlichte Seite auf 1 GB und nennt 100 GB monatliches Datenvolumen als weiche Grenze. Die URL bleibt gleich, solange Konto, Repository und Pages erhalten bleiben. Der Inhalt ist öffentlich. Ein WhatsApp-Link ist keine Zugriffsbeschränkung.

Bei leerer Ansicht URL, Publishable Key, Migration und Seed prüfen. Bei verweigertem Schreibzugriff UUID in der privaten Rollenliste prüfen. Bei einem Versionskonflikt lokale Änderungen als JSON sichern, neu laden und gezielt nachtragen. Bei fehlenden Reset-Mails SMTP und Weiterleitungsadresse prüfen. Bei fehlenden Bildern den Pages-Pfad und den Build prüfen.
