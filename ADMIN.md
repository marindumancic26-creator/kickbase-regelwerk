# Der Hohe Rat

## Anmeldung mit persönlichem Code

Das Siegel im Footer öffnen, den vollständigen Code einfügen und „Regelwerk bearbeiten“ wählen. Groß- und Kleinschreibung, Bindestriche und Leerzeichen spielen keine Rolle. Derselbe Code funktioniert nach dem Abmelden wieder. Wer den Code kennt, hat Bearbeitungsrechte. Den Code nicht weitergeben und bei Verlust sperren lassen. Auf fremden Geräten abmelden.

Für den bisherigen Zugang „Mit E-Mail anmelden“ wählen. Nur bei diesem Zugang funktioniert die Passwort-Wiederherstellung.

Im Footer das Siegel öffnen. Die lokale Variante zeigt ausdrücklich den Demo-Hinweis. Im Livebetrieb mit dem persönlichen Konto anmelden. Auf gemeinsam genutzten Geräten abmelden und den Tab schließen.

## Bearbeiten

Unter Gebote einen Eintrag wählen oder anlegen. Neue Gebote erhalten eine dauerhafte Zufalls-ID. Nummer und Reihenfolge lassen sich getrennt ändern. Die Tafeln verwenden die manuelle Reihenfolge. Die numerische Ansicht sortiert nach Nummer. Eine Tafel lässt sich erst entfernen, wenn alle zugeordneten Gebote verschoben wurden.

Jede Textzeile wird ein Absatz. Für Listen eine Zeile mit `- ` oder `1. ` beginnen. Die Nummerierung läuft innerhalb einer Liste automatisch weiter. Für Hervorhebungen `**Text**` verwenden. HTML wird als Text angezeigt. Die Uhrzeit 22:04 Uhr wird zusätzlich hervorgehoben. Das Feld für den Strafenkatalog bestimmt die Aufnahme ins Gericht.

## Speichern und freigeben

„Entwurf speichern“ sichert den gesamten Arbeitsstand für den Rat. „Veröffentlichen“ übernimmt alle freigegebenen Änderungen zusammen. In der Vorschau heißt diese Funktion „Lokal übernehmen“. Vorher die öffentliche Änderungsbeschreibung eintragen, Version unter Liga pflegen und Vorschau prüfen. Keine privaten Angaben eintragen.

- **Entwurf** hält die neue Textfassung zurück. Die vorherige Veröffentlichung bleibt sichtbar. Ein neues Gebot fehlt bis zur Freigabe.
- **Freigeben** übernimmt das Gebot bei der nächsten Veröffentlichung.
- **Archivieren** entfernt es bei Veröffentlichung aus der aktuellen Lesefassung. Es bleibt im Editor auswählbar.
- **Löschen** entfernt es nach Bestätigung aus dem Arbeitsstand. Veröffentlichte Versionen bleiben in der Chronik. Alte Direktlinks führen bei entfernten Geboten zu einem Hinweis.

Die Vorschau berücksichtigt auch Änderungen an Kategorien und Finanzen. Beim Verschieben von Kategorien die Zuordnung zurückgehaltener Gebote prüfen. Alle Admins teilen eine Arbeitsfassung. Bei einem Konflikt vor dem Neuladen exportieren. Eine Veröffentlichung schreibt eine neue Chronikzeile. Ihr Zeitpunkt wird in Berlin angezeigt.

## Preise und Saisonwechsel

Unter Finanzen die Managerzahl, Einsätze und vier Prämien eingeben. Warnungen ändern keine Beträge. Die Saisonverteilung ergibt sich aus den drei Preisen. Die Platzhalter `{beitrag}` und `{preis}` in den Texten unter Liga erhalten. Der Austrittsbetrag steht direkt in Gebot XI.

Vor einem Saisonwechsel die letzte öffentliche Fassung und offene Entwürfe prüfen. JSON sichern. Unter Liga „Neue Saison anlegen“ wählen, Bezeichnung und Version setzen. Gebote, Kategorien und Beträge werden zur Bearbeitung übernommen. Erst die Veröffentlichung wechselt den öffentlichen Stand. Die frühere Saison bleibt als datierte Veröffentlichung unter Archiv und in der Chronik erhalten.

## Backup und Wiederherstellung

Unter Archiv exportiert der Editor die aktuelle Arbeitsfassung einschließlich Entwürfen als JSON. Sicherung privat außerhalb des Repositorys ablegen. Import ersetzt nach Bestätigung den Arbeitsstand. Zuerst Vorschau prüfen, dann speichern oder veröffentlichen. Der Import führt kein HTML aus.

Für einen früheren Stand unter Archiv die Fassung übernehmen. Für ein einzelnes Gebot zuerst unter Gebote auswählen, dann im Archiv dessen ältere Version übernehmen. Dabei bleibt die aktuelle Tafelzuordnung erhalten. Ein gelöschtes Gebot lässt sich über einen Gesamtstand zurückholen. Vorher andere Änderungen sichern. Die Wiederherstellung wird erst mit einer neuen Veröffentlichung öffentlich.

Das JSON enthält keine Konten und keine gesamte Historie. Für die vollständige Sicherung der produktiven Datenbank separate PostgreSQL-Backups einschließlich der Tabellen und Rollenbeziehungen vorsehen.
