---
title: Dein Konto
description: Dein Passwort, die Zwei-Faktor-Anmeldung, API-Tokens und Vorlieben, die Browser, in denen du angemeldet bist, und die Grenze für Sitzungen pro Konto.
order: 2.5
related: /docs/people/two-factor, /docs/command-line/api-tokens, /docs/people/users-and-roles
---

**Dein Konto** ist eine Seite mit allem, was dein eigenes Konto betrifft. Jedes Konto hat sie. Öffne das Kontomenü, dein Bild oder deine Initialen unten in der schmalen Leiste des Menüs, und wähle **Dein Konto**.

![Dein Konto mit den Links zu seinen Teilen oben, darunter Profil mit Mein Status und die E-Mail-Adresse](shot:account)

Die Seite hat diese Teile, und die Links oben springen zu jedem davon:

- **Profil**: dein Bild, Benutzername und Rolle, dazu **Mein Status**: **Online**, **Abwesend** oder **Beschäftigt**. **Bild hochladen** nimmt eine PNG-, JPG-, WebP- oder GIF-Datei bis 512 kB; sie ersetzt ein Bild aus dem Single Sign-on. Kolleginnen und Kollegen sehen deinen Status im Chat und neben deinem Namen. Das Kontomenü ändert ihn auch. Name und Rolle änderst du hier nicht; das macht ein Admin auf der Seite [Benutzer](/docs/people/users-and-roles).
- **E-Mail-Adresse**: wohin Passwort-Links und Hinweise zu deinem Konto gehen. **Adresse ändern** schickt einen Bestätigungslink an die neue Adresse, und die Adresse wechselt, sobald der Link benutzt wird; bis dahin zeigt der Teil „Wartet auf Bestätigung“, mit **Link erneut senden** und **Änderung abbrechen**. Ohne die E-Mail-Einstellungen der Konsole sagt der Teil, dass eine Änderung sie braucht, und hat kein Formular. Konten aus einem Verzeichnis oder mit Single Sign-on bekommen ihre Adresse von dort.
- **Passwort**: Ändere dein eigenes Passwort mit **Aktuelles Passwort**, **Neues Passwort** und **Neues Passwort wiederholen**, dann **Passwort ändern**. Konten aus einem Verzeichnis oder mit Single Sign-on haben kein Passwort in der Konsole und sehen stattdessen einen Hinweis.
- **Zwei-Faktor-Anmeldung**: einschalten, ausschalten und neue Wiederherstellungscodes erzeugen. Siehe [Zwei-Faktor-Anmeldung](/docs/people/two-factor).
- **Passkeys und Sicherheitsschlüssel**: Passkeys hinzufügen, umbenennen und entfernen. Sie melden ohne Passwort an und sind ein zweiter Faktor, den Phishing-Seiten nicht nutzen können. Siehe [Passkeys und Sicherheitsschlüssel](/docs/people/passkeys).
- **Angemeldete Geräte**: die Browser und Geräte, auf denen dein Konto angemeldet ist, unten beschrieben.
- **Letzte Anmeldungen und Sicherheitsereignisse**: die Anmeldungen deines Kontos, Änderungen an Passwort und Zwei-Faktor-Anmeldung und jedes Mal, wenn ein Admin NeoDesk mit deinem Konto angesehen hat, die letzten 50, das Neueste zuerst.
- **API-Tokens**: deine Tokens für Skripte, die Kommandozeile und KI-Agenten. Diesen Teil haben nur Konten mit der Rolle Super-Admin, Administrator, Globaler Administrator oder Serveradministrator. Siehe [API-Tokens](/docs/command-line/api-tokens).
- **Persönliche Einstellungen**: **Design für diesen Browser** (**Standard der Konsole**, **Hell** oder **Dunkel**), dann **Sprache**, **Formate**, **Uhr** und **Zeitzone**, die für dein Konto auf jedem Gerät gelten (siehe [Formate, Uhr und Zeitzone](#formats-clock-and-time-zone)), und **Barrierefreiheit einstellen** für Kontrast, Textgröße, Bewegung und Farbfilter in diesem Browser. **Standard der Konsole** folgt dem Design unter **Einstellungen**, **Erscheinungsbild**, **Darstellung** (siehe [Darstellungs-Einstellungen](/docs/console/settings/appearance#theme)).

Das Kontomenü bietet kurze Wege zu einigen davon: **Angemeldete Geräte** öffnet die Liste in einem Seitenfenster, **API-Tokens** öffnet diesen Teil der Seite, und **Design**, **Sprache** und **Barrierefreiheit** ändern dieselben Einstellungen.

Die Suche in der oberen Leiste (Strg+K) findet auch die Felder dieser Seite, zum Beispiel „Passwort“ oder „angemeldete Geräte“.

## Formate, Uhr und Zeitzone {#formats-clock-and-time-zone}

Drei Einstellungen bestimmen, wie Datum, Uhrzeit und Zahlen für dich aussehen. Jede Änderung gilt sofort, und **Vorschau** darunter zeigt ein Datum mit Uhrzeit, eine Zahl und eine Größe so, wie die Konsole sie dir jetzt zeigt.

![Persönliche Einstellungen mit den Formaten British English, der Uhr 24-hour, der Zeitzone Europe/Berlin und der Vorschau eines Datums mit Uhrzeit, einer Zahl und einer Größe](shot:account-preferences)

- **Formate**: die Reihenfolge von Tag, Monat und Jahr, die Monatsnamen, die Ziffern und die Trennzeichen von Zahlen und Beträgen. Die Liste nennt jede Auswahl in der Sprache der Konsole mit einem Beispiel, etwa "Deutsch (Deutschland): 02.12.2026, 15:03, 1.234,5" oder "Englisch (Vereinigtes Königreich)". **Automatisch** nimmt die erste Sprache mit Land, die dein Browser anfragt, sonst das übliche Land der Sprache der Konsole; Englisch ohne Land liest sich wie im Vereinigten Königreich. Formate ändern die Sprache der Konsole nicht, aber Monats- und Tagesnamen kommen aus ihnen: Mit deutscher Konsole und englischen Formaten liest sich ein Monat "December 2026".
- **Uhr**: **12 Stunden** oder **24 Stunden**. **Automatisch** nimmt die Uhr deiner Formate.
- **Zeitzone**: die Zone, in der die Konsole und Mails an dich Zeiten nennen. **Die des Browsers** nimmt die Zone des Browsers, den du gerade nutzt. Eine Zeit, die der Server in einer anderen Zone führt, etwa der Beginn einer Sicherung, zeigt den Namen dieser Zone daneben ("03:00 Europe/Berlin").

Auch das PDF der Arbeitsberichte folgt deinen Formaten und deiner Uhr und kommt im US-Letter-Format, wenn deine Formate für die Vereinigten Staaten oder Kanada sind, sonst in A4. Mails nehmen die üblichen Formate deiner Sprache, in deiner Zeitzone. Eine Administratorin oder ein Administrator setzt dieselben drei für eine Person auf deren Seite, mit **Profil bearbeiten**; siehe [Benutzer ändern](/docs/people/users-and-roles#change-a-user). Auf der Kommandozeile, mit der ID des Kontos anstelle von `<id>`:

```bash
neodesk users set-profile <id> --formats de-DE --clock 24h
```

## Angemeldete Geräte {#signed-in-devices}

Ein Konto kann auf mehreren Browsern und Geräten gleichzeitig angemeldet sein. **Angemeldete Geräte** listet sie auf. Jeder Eintrag nennt Browser und System, etwa „Firefox unter Windows“, dazu **Adresse**, **Angemeldet** (wann er sich angemeldet hat) und **Zuletzt verwendet**. Der Browser, mit dem du gerade arbeitest, ist mit **Dieser Browser** markiert.

- **Abmelden** neben einem Eintrag meldet diesen Browser ab, nachdem du bestätigt hast. Bei seiner nächsten Anfrage kommt er zur Anmeldeseite, die sagt: „Du wurdest von einem anderen Gerät aus abgemeldet. Bitte melde dich erneut an.“
- **Überall sonst abmelden** meldet jeden Eintrag außer diesem Browser ab. Die Zeile daneben sagt, wie viele Sitzungen abgemeldet wurden.
- Deinen eigenen Browser meldest du mit **Abmelden** im Kontomenü ab.

Unter der Liste steht, wie viele Sitzungen der Server pro Konto erlaubt. Das Audit-Protokoll hält jede Abmeldung als „Sitzung von einem anderen Gerät abgemeldet“ fest.

### Für Admins {#for-administrators}

Ein Konto mit **Benutzer bearbeiten** findet **Angemeldete Geräte…** im Zeilenmenü einer Person auf der Seite **Personen**. Es öffnet dieselbe Liste für diese Person, mit **Abmelden** für jeden Eintrag und **Überall abmelden**. Die Anmeldeseite des betroffenen Browsers sagt dann: „Ein Administrator hat dich abgemeldet. Bitte melde dich erneut an.“ Den Eintrag gibt es nur für Konten, deren Rolle du ändern darfst (siehe [wer welche Rolle vergeben darf](/docs/people/users-and-roles#who-can-give-which-role)). Das Audit-Protokoll hält „Sitzung von einem Administrator beendet“ fest und nennt, wer welche Sitzung beendet hat.

## Wie viele Sitzungen ein Konto haben darf {#how-many-sessions-an-account-may-have}

Standardmäßig kann ein Konto auf bis zu 10 Browsern und Geräten gleichzeitig angemeldet sein. Eine Anmeldung darüber hinaus meldet den am längsten nicht verwendeten ab, und dieser Browser erfährt: „Du wurdest abgemeldet, weil sich dein Konto in mehr Browsern angemeldet hat, als dieser Server erlaubt. Bitte melde dich erneut an.“ Das Audit-Protokoll hält „Sitzung durch die Sitzungsgrenze beendet“ fest.

Für eine Sitzung pro Konto öffne **Einstellungen**, **Anmeldung**, schalte unter **Anmeldung an der Konsole** **Eine Sitzung pro Konto** ein und klicke auf **Änderungen speichern**. Eine neue Anmeldung meldet dann den anderen Browser des Kontos ab, und der erfährt: „Du wurdest abgemeldet, weil sich dein Konto in einem anderen Browser angemeldet hat. Dieser Server erlaubt eine Sitzung pro Konto.“ Der Schalter gilt ab der nächsten Anmeldung: Sitzungen, die gerade offen sind, bleiben, bis sich ihr Konto wieder anmeldet. Das Audit-Protokoll hält die Änderung als „Sitzungen pro Konto geändert“ fest.

Ist `SESSION_MAX_PER_USER` in der Umgebung des Servers gesetzt, entscheidet es statt des Schalters: die Zahl der Sitzungen pro Konto, von 1 bis 1000, oder `0` für keine Grenze. Der Schalter ist dann gesperrt, und die Seite sagt: „SESSION_MAX_PER_USER ist in der Umgebung des Servers auf … gesetzt und entscheidet statt dieses Schalters. Entferne es dort, um den Schalter zu verwenden.“ Ältere Env-Dateien der Installer enthielten `SESSION_MAX_PER_USER=1` mit dem Kommentar der Vorlage darüber. Findet der Server beim Start diese Zeilen genau so, wie die Vorlage sie geschrieben hat, leert er den Wert, damit der Schalter entscheidet. Einen Wert oder Kommentar, den du selbst geändert hast, lässt er stehen. Siehe [Konfiguration](/docs/operations/configuration#console-sessions-and-logs).

Eine Sitzung endet weiterhin nach 30 Minuten ohne Aktivität und 24 Stunden nach der Anmeldung; siehe [Sitzungen und fehlgeschlagene Anmeldungen](/docs/people/users-and-roles#sessions-and-failed-sign-ins).

## Was ein Konto überall abmeldet {#what-signs-an-account-out-everywhere}

Diese Dinge beenden die Konsolensitzungen eines Kontos:

- Änderst du dein eigenes Passwort oder schaltest du deine eigene Zwei-Faktor-Anmeldung ein oder aus, enden deine anderen Sitzungen. Der Browser, in dem du die Änderung machst, bleibt angemeldet. Die anderen Browser erfahren: „Du wurdest abgemeldet, weil sich dein Passwort, deine Zwei-Faktor-Anmeldung oder dein Zugriff geändert hat. Bitte melde dich erneut an.“ Auch die Anmeldungen des Kontos im RustDesk-Client enden.
- Gibt ein Admin dem Konto ein neues Passwort, einen neuen Namen oder eine neue Rolle, schaltet seine Zwei-Faktor-Anmeldung aus, löst seine Single-Sign-on-Verknüpfung, deaktiviert oder löscht es, enden alle seine Sitzungen. Erreicht das Konto sein **Enddatum**, enden alle seine Sitzungen ebenfalls. Ein neues Passwort für dein eigenes Konto lässt deine aktuelle Sitzung bestehen.
- Der Befehl zum Zurücksetzen des Passworts auf dem Server, den [Fehlerbehebung](/docs/operations/troubleshooting#forgot-the-admin-password) beschreibt, beendet die Konsolensitzungen des Kontos.
- Das Wiederherstellen von Konsolendaten aus einer Sicherung meldet alle Konten ab.

## Auf der Kommandozeile {#on-the-command-line}

Mit einem [API-Token](/docs/command-line/api-tokens):

```bash
neodesk sessions list                  # die Browser, auf denen dein Konto angemeldet ist
neodesk sessions list-for <user>       # die eines anderen Kontos, mit Benutzer bearbeiten
neodesk sessions end <user> <session>  # einen davon abmelden
neodesk sessions end-all <user>        # ein Konto überall abmelden
neodesk settings console-sessions      # der Schalter und was die Grenze bestimmt
neodesk settings console-sessions-set --single-session=true
```

`<user>` ist die ID des Kontos, die `neodesk users list` zeigt, und `<session>` die ID der Sitzung aus `neodesk sessions list-for`.

Ein Token hat keine eigene Browsersitzung, darum markiert `sessions list` keinen Eintrag als den aktuellen. Ein Token kann die Sitzungen seines eigenen Kontos nicht abmelden: Nutze dafür **Angemeldete Geräte** im Browser. Die [Befehlsreferenz](/docs/command-line/reference) listet die Optionen.
