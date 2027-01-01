---
title: Die Einrichtungsanleitung
description: Die Checkliste, die eine neue Installation ihrem ersten Admin auf der Startseite zeigt: die acht Schritte, wann sie sich abhaken, wie du sie ausblendest.
order: 1
---

Eine neue Installation öffnet die Startseite mit einer Einrichtungsanleitung für
ihren ersten Admin. Sie ist eine Checkliste, **Diesen Server einrichten**, mit
acht Schritten in der Reihenfolge, in der ein neuer Admin sie braucht. Jeder
Schritt führt an die Stelle, wo du ihn erledigst, und hakt sich selbst ab,
sobald der Server ihn erledigt sieht. Von Hand abhaken lässt sich kein Schritt.

![Die Startseite mit der Einrichtungsanleitung: 7 von 8 Schritten erledigt, HTTPS vor die Konsole setzen ist noch offen](shot:setup-guide)

## Wer sie sieht {#who-sees-it}

Die Anleitung öffnet sich einmal von selbst, für das erste Admin-Konto einer
neuen Installation. Neu ist eine Installation, wenn der Server ihre Datenbank
bei diesem Start angelegt hat, oder wenn sie noch niemand benutzt hat: Kein
Konto hat sich je angemeldet, und es gibt kein Gerät. Ein Update öffnet die
Anleitung nie auf einer Installation, die schon in Betrieb war, und kein
anderes Konto bekommt sie von selbst.

Nur Konten mit der Berechtigung **Servereinstellungen ändern** sehen die Anleitung
und können sie zurückholen, siehe
[Ausblenden und zurückholen](#hide-it-and-bring-it-back).

## Die Schritte {#the-steps}

Die Anleitung zeigt die Schritte in dieser Reihenfolge. Ein Konto bekommt nur
die Schritte, die es selbst erledigen darf, deshalb sieht ein anderer Admin
eventuell weniger als acht.

| Schritt | Wohin er führt | Hakt sich ab, wenn |
|---|---|---|
| **Erstes Passwort ändern** | **Dein Konto**, **Passwort** | Das Passwort des ersten Admins nicht mehr das ist, das die Installation erzeugt hat |
| **Zwei-Faktor-Anmeldung einschalten** | **Dein Konto**, **Zwei-Faktor-Anmeldung** | Dein Konto die Zwei-Faktor-Anmeldung eingeschaltet hat |
| **Adresse für Clients festlegen** | **Einstellungen**, **Server**, **Allgemein**, **Öffentliche Client-Endpunkte** | Jemand die Adresse festgelegt hat, die Clients bekommen, und andere Computer sie erreichen |
| **HTTPS vor die Konsole setzen** | Unter Docker [HTTPS mit Let's Encrypt unter Docker](/docs/operations/reverse-proxy-tls#https-with-lets-encrypt-on-docker), unter Linux und Windows [HTTPS ohne Proxy](/docs/operations/reverse-proxy-tls#https-without-a-proxy), in einem neuen Tab | Du die Konsole über HTTPS geöffnet hast oder die Konsole selbst HTTPS anbietet |
| **Ersten Computer hinzufügen** | **Computer hinzufügen**, direkt auf der Startseite | Der Server ein Gerät hat |
| **Eine Fernsitzung öffnen** | **Alle Geräte** | Der Server eine Fernsitzung gesehen hat |
| **Weitere Personen hinzufügen** | **Verwalten**, **Personen** | Es ein weiteres Konto gibt, das nicht deaktiviert ist, oder Single Sign-on oder LDAP eingeschaltet ist |
| **Sicherung erstellen** | **Einstellungen**, **Sicherungen und Updates**, **Sicherungen**, **Sicherung erstellen** | Eine Sicherung auf **Sicherungen** erstellt wurde oder eine geplante Sicherung geklappt hat |

Die Fortschrittszeile über der Liste zählt die Schritte, zum Beispiel „3 von 8
erledigt. Ein Schritt hakt sich selbst ab, sobald der Server ihn erledigt
sieht.“ Sind alle Schritte erledigt, steht dort „Alle Schritte sind erledigt.
Du kannst die Anleitung jetzt ausblenden.“

### Welche Schritte ein Konto bekommt {#which-steps-an-account-gets}

- **Erstes Passwort ändern** sieht nur der erste Admin, das Konto, für das sich
  die Anleitung geöffnet hat, und nur solange es sich mit einem eigenen
  Passwort anmeldet.
- **Zwei-Faktor-Anmeldung einschalten** sehen Konten, die sich mit einem
  eigenen Passwort anmelden, nicht über Single Sign-on oder LDAP.
- **Ersten Computer hinzufügen** braucht **Beitrittsanfragen genehmigen**.
- **Eine Fernsitzung öffnen** braucht **Mit Geräten verbinden**.
- **Weitere Personen hinzufügen** braucht **Benutzer erstellen**.
- **Sicherung erstellen** sehen nur Konten mit der Rolle Super-Admin oder
  Administrator, weil nur sie eine vollständige Sicherung erstellen dürfen.

### Wann ein Schritt als erledigt gilt {#when-a-step-counts-as-done}

**Adresse für Clients festlegen** prüft die Adresse, die der Server Clients
gibt, wenn niemand eine nennt, und die nimmt `PANEL_PUBLIC_HOST` und dann die
erste Adresse in `RELAY_SERVERS`. Unter Docker schreibt der Installer die
Adresse, die er ermittelt hat, in `RELAY_SERVERS`, der Schritt ist also gleich
nach der Installation erledigt, wenn andere Computer diese Adresse erreichen.
Eine Adresse, die der Server selbst gefunden hat (Docker ohne `RELAY_SERVERS`),
reicht nicht: Clients bekommen sie, aber hinter einem Router ist sie oft nicht
die richtige. Der Schritt bleibt auch offen, solange die Adresse `localhost` ist, eine Loopback-Adresse oder `0.0.0.0`, ein Name ohne Punkt
(etwa der eines Containers) oder ein Name, der auf `.local` endet. Leg die
Adresse unter **Öffentliche Client-Endpunkte** fest, wie
[Die Adresse für die Clients festlegen](/docs/getting-started/first-sign-in#set-the-address-clients-use)
es beschreibt.

**HTTPS vor die Konsole setzen** ist erledigt, wenn du die Konsole über HTTPS
nutzt. Hinter einem Reverse Proxy, der TLS beendet, muss die Konsole dem Proxy
vertrauen, sonst sieht sie nicht, dass die Anfrage über HTTPS kam; siehe
[Dem Proxy vertrauen](/docs/operations/reverse-proxy-tls#trusting-the-proxy).
Der Schritt ist auch erledigt, wenn die Konsole HTTPS auf ihrem eigenen Port
anbietet, so wie die Skripte für Linux und Windows sie auf 5443 einrichten.

**Eine Fernsitzung öffnen** zählt jede Sitzung zu jedem Gerät: eine, die der
Server aufgebaut hat, im Browser oder in einer App, oder eine, die ein Client
gemeldet hat.

**Sicherung erstellen** zählt die Sicherungen, die die Konsole erstellt: eine
unter **Einstellungen**, **Sicherungen und Updates**, **Sicherungen**, von Hand oder nach Zeitplan. Der Hinweis des
Schritts in der Anleitung sagt dasselbe. Die Sicherungen des Docker-Skripts (`neodesk-docker.sh backup`
und die, die es vor einem Update anlegt) und des Linux-Installers haken den
Schritt nicht ab.

Eine Sitzung, eine Sicherung und ein geändertes erstes Passwort bleiben
erledigt, sobald die Anleitung sie gesehen hat, auch wenn ihre Spur längst aus
den Protokollen verschwunden ist.

## Einen Schritt erledigen {#doing-a-step}

Klick auf einen Schritt. Die meisten Schritte öffnen eine Seite der Konsole mit
einer Zeile darüber: **Zurück zur Einrichtungsanleitung** und der Name des
Schritts nach „Schritt:“. Die Zeile bringt dich zurück zur Startseite.
**Ersten Computer hinzufügen** öffnet
[Computer hinzufügen](/docs/console/add-a-computer) direkt auf der Startseite,
und **HTTPS vor die Konsole setzen** öffnet die Doku in einem neuen Tab, weil
HTTPS außerhalb der Konsole eingerichtet wird: bei einer Docker-Installation
den Abschnitt zu `--domain` des Installationsskripts, unter Linux und Windows
den zum eigenen HTTPS der Konsole.

Die Startseite prüft die Schritte alle 30 Sekunden, solange ihr Tab offen ist,
und wenn **Computer hinzufügen** sich schließt.

## Ausblenden und zurückholen {#hide-it-and-bring-it-back}

**Anleitung ausblenden**, oben rechts in der Anleitung, blendet sie für dein
Konto aus. Die Konsole meldet dann „Die Einrichtungsanleitung ist
ausgeblendet. Unter Hilfe und in den Einstellungen holst du sie zurück.“ Was
die Anleitung schon erledigt gesehen hat, bleibt erhalten.

Um sie wieder anzuzeigen, wähl an einer von zwei Stellen
**Einrichtungsanleitung anzeigen**:

- **Hilfe** unten in der Menüleiste (auf schmalen Bildschirmen in der oberen Leiste), ganz oben im Bereich
- **Einstellungen**, **Server**, **Allgemein**, am Ende der Seitenspalte

Beides öffnet die Startseite mit der Anleitung. Ausblenden und Zurückholen
ändern die Anleitung nur für dein Konto.

## Auf der Kommandozeile {#on-the-command-line}

Die Kommandozeile zeigt dieselben Schritte, für ein Konto mit
**Servereinstellungen ändern**:

```bash
neodesk setup-guide status
```

`neodesk setup-guide hide` und `neodesk setup-guide show` tun dasselbe wie die
Schaltflächen. Siehe [neodesk setup-guide](/docs/command-line/reference/setup-guide).
