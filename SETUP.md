# Einrichtung

## Persönliche Codes verwalten

Jeder Code gehört zu einem separaten Supabase-Auth-Konto. Die technische Adresse beginnt mit `rat-` und endet auf `@login.invalid`. Sie ist kein Postfach. Der Browser leitet diese Kennung aus dem zufälligen Code ab. Supabase Auth prüft das zugehörige Passwort und begrenzt Anmeldeversuche. Die Berechtigung prüft PostgreSQL separat über die Benutzer-UUID.

Zum Sperren die zugehörige UUID prüfen und die Rolle wie unten beschrieben entfernen. Das sperrt auch für bestehende Sitzungen den Datenbankzugriff auf den Editor. Bei Ersatz einen neuen Code mit `newAccessCode()` aus `src/access.js` privat erzeugen, die von `credentials(code)` gelieferten Werte über die Admin-API als bestätigtes technisches Konto anlegen und dessen neue UUID freigeben. Den Code nur persönlich übermitteln. Keine Codes in Git, Anwendungslogs oder öffentliche URLs schreiben.

## Supabase

1. Ein eigenes Supabase-Projekt anlegen. Das Datenbankpasswort im Passwortmanager verwahren. Für Tests ein getrenntes Projekt wählen.
2. In Authentication die E-Mail-Anmeldung aktivieren. Unter den [Anmeldeeinstellungen](https://supabase.com/docs/guides/auth/general-configuration) „Allow new users to sign up“ und anonyme Anmeldungen deaktivieren. Nicht benötigte Provider abschalten.
3. Im SQL Editor zuerst [die Migration](supabase/migrations/202612160001_book.sql) genau einmal ausführen. Danach [den Seed](supabase/seed.sql) ausführen. Dessen Ausführungszeit ist die erste Veröffentlichung in dieser Datenbank. Den Seed erst einsetzen, wenn die Startfassung dort gelten soll.
4. In Authentication → Users → Add user ein individuelles Konto mit eigener Adresse und starkem Passwort anlegen. Adresse verifizieren. Die Benutzer-UUID kopieren. Ausschließlich im SQL Editor als Projekteigentümer den Platzhalter ersetzen und ausführen.

```sql
insert into private.admin_users(user_id)
values ('UUID-DES-KONTOS'::uuid)
on conflict do nothing;
```

Für weitere Ratsmitglieder wiederholen. Zum Entziehen der Rolle im SQL Editor gezielt die geprüfte UUID verwenden.

```sql
delete from private.admin_users where user_id = 'UUID-DES-KONTOS'::uuid;
```

5. Unter Authentication → URL Configuration die exakte HTTPS-Adresse mit abschließendem Schrägstrich als Site URL und Redirect URL freigeben. Für lokale Tests die tatsächlich verwendete Adresse ergänzen. Der Reset nutzt PKCE und Sitzungsspeicher. Den Link im ursprünglichen Browser-Tab öffnen, zum Beispiel durch Kopieren in die Adressleiste. Den Link vertraulich behandeln.
6. Für Ratsmitglieder außerhalb des Projektteams [eigenes SMTP](https://supabase.com/docs/guides/auth/auth-smtp) konfigurieren. Der Standardversand ist auf Teamadressen eingeschränkt. SMTP-Zugangsdaten gehören ausschließlich zu Supabase.
7. Die Projekt-URL und den [Publishable Key](https://supabase.com/docs/guides/api/api-keys) aus Connect oder Settings → API Keys übernehmen. Für den lokalen Live-Test `.env.example` nach `.env.local` kopieren. Beide VITE-Felder ausfüllen und den Server neu starten. Für den Demomodus beide leer lassen. Niemals Service-Role-, Secret- oder Datenbankschlüssel ins Frontend übernehmen.
8. Als Gast lesen, mit einem Konto ohne Rolle den Zugriff prüfen, dann als Admin einen Entwurf speichern. In einem zweiten privaten Fenster kontrollieren, dass dieser fehlt. Erst nach der Freigabe im Editor darf die Änderung nach Neuladen auftauchen. Reset, Logout und Konflikt zweier gleichzeitig geöffneter Arbeitsstände prüfen.

## GitHub Pages

**Erst nach Zustimmung zur lokalen Vorschau veröffentlichen.** Vorher keine Pushes. Bei abgemeldeter GitHub-CLI in PowerShell `gh auth login --hostname github.com --git-protocol https --web` starten. Die Gerätefreigabe im Browser selbst bestätigen. Mit `gh auth status` das Konto prüfen. Keine Tokens in den Chat kopieren.

1. Repository `kickbase-regelwerk` unter dem vorgesehenen Konto anlegen. Für den kostenlosen öffentlichen Pages-Betrieb müssen die enthaltenen Regeln und der Quellcode öffentlich sein dürfen. Bei einem privaten Repository die Pages-Verfügbarkeit im gewählten Tarif prüfen.
2. In Settings → Pages → Build and deployment „GitHub Actions“ wählen. In Settings → Secrets and variables → Actions → Variables die beiden Werte `VITE_SUPABASE_URL` und `VITE_SUPABASE_PUBLISHABLE_KEY` hinterlegen. `PAGES_ENABLED` erst nach Freigabe auf `true` setzen.
3. Mit `git status --short` und der Dateiansicht prüfen, dass weder lokale Umgebungsdateien noch Berichte, Zugangsdaten, Adressen oder private Sicherungen enthalten sind. Die Beispieldaten sind im Quellcode enthalten. Änderungen im laufenden Betrieb gehören in den Editor.
4. Nach Freigabe den geprüften Stand auf main übertragen. Der [Pages-Workflow](.github/workflows/deploy.yml) läuft beim Push auf main und manuell unter Actions. Er testet die Datenbank, verlangt eine Live-Konfiguration und veröffentlicht nur dist. Siehe [GitHubs Workflow-Anleitung](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
5. Die Zieladresse lautet `https://GITHUB-BENUTZERNAME.github.io/kickbase-regelwerk/`. HTTPS erzwingen, URL in Supabase prüfen. Gastzugriff, `#gebot-8`, `art/share.jpg`, Linkvorschau in WhatsApp und Login auf zwei Geräten testen. Das Vorschaubild ist statisch. Die angezeigte Saison im Regelwerk kommt aus der Datenbank.
