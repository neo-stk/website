---
title: Richtlinien
description: Freigabe, Funktionen, Passwörter, Netzwerkwege und Updates für alle Computer einer Organisation festlegen und sehen, was davon heute wirkt.
order: 14
---

Eine Richtlinie ist eine Reihe von Regeln für alle Computer einer
[Organisation](/docs/people/organizations): wie eine Remote-Sitzung beginnt,
was ein Operator darin nutzen darf, Passwortregeln, welchen Weg Verbindungen
nehmen und wie sich die App aktualisiert. Du öffnest sie unter
**Verwalten**, **Richtlinien und Sicherheit**, **Richtlinien**.

Richtlinien gehören nur zu Organisationen. Es gibt keine Richtlinie pro
Ordner, Gruppe oder Computer, und nichts wird von einer anderen Organisation
geerbt. Ein Computer, der in keiner Organisation ist, bekommt keine Richtlinie.

Nur die vier Admin-Rollen öffnen die Seite: Super-Admin, Administrator,
Serveradministrator und Globaler Administrator. Um eine Richtlinie zu ändern,
braucht es zusätzlich **Organisationen bearbeiten**. Ein Admin ohne diese
Berechtigung, von Haus aus der Serveradministrator, sieht die Seite nur
lesend.

## Organisation wählen {#choose-an-organization}

Die Seite beginnt mit der Liste **Organisation** und den Organisationen
darunter. Wähle eine, und die Adresse wechselt auf die Seite dieser
Organisation, sodass du sie als Lesezeichen speichern kannst. Gibt es nur eine
Organisation, öffnet die Seite sie gleich.

![Die Richtlinien von Mossgate Labs: die Auswahl der Organisation mit der Zahl der Geräte und die Gruppe Verbindung mit drei festgelegten Regeln](shot:policies)

Neben der Auswahl steht, wie viele Geräte in der Organisation sind und dass
Geräte ohne Organisation keine Richtlinie bekommen. **Geräte in diese
Organisation aufnehmen** öffnet den Tab **Geräte** der Organisation. Ein
Computer kommt auch in eine Organisation, wenn er mit einem Token beitritt,
das unter **Richtlinien** eine nennt; siehe
[Warten auf Beitritt](/docs/console/enrollment).

## Regel festlegen {#set-a-rule}

Jede Einstellung steht am Anfang auf **Nicht festgelegt**, also ohne Regel:
Jedes Gerät behält seine eigene Einstellung. Eine An-Aus-Einstellung bietet
**Nicht festgelegt**, **An** und **Aus**, eine Auswahl bietet zuerst **Nicht
festgelegt (jedes Gerät entscheidet)**, und ein Zahlenfeld oder eine Liste
bleibt leer. Wähle einen Wert, um eine Regel festzulegen. **Regel entfernen**
neben einem festgelegten Wert nimmt sie wieder weg.

Ändere so viele Einstellungen, wie du brauchst, und klicke dann in der Leiste
unten auf **Richtlinien speichern**. Die Konsole speichert nur die Gruppen, die
du geändert hast, und bietet danach kurz **Rückgängig** an. **Alle Regeln
dieser Gruppe entfernen** oben in einer Gruppe leert nach einer Rückfrage die
ganze Gruppe auf einmal.

Das Filterfeld über den Gruppen findet eine Einstellung über ihren Namen.

## Die Einstellungen {#the-settings}

| Gruppe | Einstellung | Werte |
|---|---|---|
| Verbindung | **Freigabe von Sitzungen** | **Betreut: die Person am Gerät muss zustimmen**, **Unbetreut: ohne Rückfrage verbinden** oder **Immer fragen** |
| Verbindung | **Längste Sitzung (Minuten)** | 0 bis 1440 |
| Verbindung | **Sperren nach Inaktivität (Minuten)** | 0 bis 120 |
| Verbindung | **Desktop-Hintergrund während einer Sitzung** | **Anzeigen**, **Während einer Sitzung ausblenden** oder **Immer ausblenden** |
| Funktionen | **Dateiübertragung erlauben**, **Kopieren und Einfügen zwischen den Computern erlauben**, **Ton vom Gerät erlauben**, **Sitzungsaufzeichnung erlauben**, **Drucken auf dem Drucker des Bedieners erlauben** | An oder aus |
| Sicherheit | **Zwei-Faktor-Anmeldung für unbetreuten Zugriff verlangen** | An oder aus |
| Sicherheit | **Mindestlänge für Passwörter** | 6 bis 128 Zeichen |
| Sicherheit | **Sonderzeichen in Passwörtern verlangen** | An oder aus |
| Sicherheit | **Passwörter laufen ab nach (Tage)** | 0 bis 365, 0 heißt nie |
| Sicherheit | **Mitarbeiter, die sich ohne Nachfrage verbinden dürfen** | Eine Liste von Benutzernamen von Konten, einer pro Zeile |
| Sicherheit | **Personen können die App entfernen** | An oder aus |
| Sicherheit | **Leerlaufzeit mit dem Server teilen** | An oder aus, siehe [Leerlaufzeit](#idle-time) |
| Sicherheit | **Shell auf Geräten ohne Desktop** | An oder aus, siehe [Server ohne Desktop](/docs/console/servers-without-a-desktop#policy) |
| Sicherheit | **NeoDesk Headless automatisch aktualisieren** | An oder aus, siehe [Aktualisieren](/docs/console/servers-without-a-desktop#update-it) |
| Sicherheit | **Anmeldung für Shell und Dateien** | **Konsolenkonto** oder **Gerätepasswort** |
| Netzwerk | **Immer über einen Relay-Server verbinden** | An oder aus |
| Netzwerk | **Erlaubte Relay-Server** | Eine Liste von Hostnamen oder Adressen, bei Bedarf mit Port |
| Netzwerk | **Erlaubte IP-Bereiche** | Eine Liste von Adressen oder Bereichen wie `192.168.1.0/24` |
| Updates | **Updates automatisch installieren** | An oder aus |
| Updates | **Update-Kanal** | **Stabil** oder **Beta** |

## Was heute wirkt {#what-takes-effect-today}

Eine gespeicherte Richtlinie wird für die Organisation abgelegt und an jeden
Computer gegeben, der danach fragt. Aber noch nicht jede Einstellung hat etwas,
das sie anwendet. Jede Gruppe auf der Seite sagt das in einem Hinweis, und
die Hinweise der Gruppen, die die Apps anwenden, sagen auch, ab welcher
Version, und dass RustDesk-Apps von rustdesk.com die Richtlinie nicht lesen.

- **Netzwerk** wendet der Server selbst an, für neue Verbindungen, innerhalb
  einer Minute nach dem Speichern, außer **Erlaubte IP-Bereiche**: Die wenden
  die Computer an (siehe
  [Funktionen und erlaubte IP-Bereiche](#features-and-allowed-ip-ranges)).
  Mit **Immer über einen Relay-Server verbinden** geht eine Sitzung, bei der
  einer der beiden Computer in der Organisation ist, nie direkt zwischen den
  Computern. **Erlaubte Relay-Server** lässt eine solche Sitzung das Relay
  des Servers nehmen, wenn es in der Liste steht, und sonst den ersten
  Eintrag der Liste. Ein
  [Relay-Knoten](/docs/operations/sites-and-relay-nodes), dessen Adresse nicht
  in der Liste steht, wird übersprungen.
- Solange **Immer über einen Relay-Server verbinden** nicht festgelegt ist,
  zeigt die Zeile die Verbindungsstrategie des Servers unter
  **Einstellungen**, **Server**, **Allgemein**, mit einem Link dorthin. Ihre erste Wahl ist
  **Wert des Servers** statt **Nicht festgelegt**.
- [NeoDesk Companion](/docs/console/companion#unattended-access) wendet
  **Freigabe von Sitzungen**, **Mitarbeiter, die sich ohne Nachfrage
  verbinden dürfen** und **Personen können die App entfernen** an, ab
  Version 0.0.15 auch die **Funktionen** und **Erlaubte IP-Bereiche**. Er
  fragt alle fünf Minuten nach seiner Richtlinie.
- NeoDesk Desktop wendet **Freigabe von Sitzungen** und
  **Mitarbeiter, die sich ohne Nachfrage verbinden dürfen** an, ab Version
  1.6.0-rc.2 auch die **Funktionen** und **Erlaubte IP-Bereiche**, nur wenn
  es beigetreten ist und die Konsole über HTTPS läuft; siehe
  [Freigabe von Sitzungen aus der Richtlinie](/docs/console/unattended-access#session-approval-from-the-policy).
- NeoDesk Desktop und installierte NeoDesk Companions wenden **Updates
  automatisch installieren** an, Desktop außerdem **Update-Kanal**. Ab den
  ersten Versionen nach 1.7.2 wenden beide auch **Leerlaufzeit mit dem Server
  teilen** an. Die Apps bekommen diese Einstellungen mit ihrem nächsten
  Heartbeat.
- [NeoDesk auf einem Server ohne Desktop](/docs/console/servers-without-a-desktop#policy)
  wendet **Shell auf Geräten ohne Desktop**, **Anmeldung für Shell und
  Dateien**, **NeoDesk Headless automatisch aktualisieren**, für seine Dateisitzungen **Dateiübertragung erlauben** und
  **Erlaubte IP-Bereiche** an.
- Die übrigen Einstellungen wendet noch keine App an. Der Rest von
  Sicherheit und Verbindung wird gespeichert und wartet auf ein
  Client-Release, das ihn liest.

RustDesk-Apps von rustdesk.com und NeoDesk-Apps, die älter sind als die
Versionen oben, lesen die Richtlinie nicht. Auf einem Computer mit einer
solchen App gelten die Einstellungen, die die Apps anwenden, also nicht. Um
eine Funktion für Sitzungen zu so einem Computer abzuschalten, schalte sie in
den [Client-Funktionen](/docs/people/permissions#client-features) der
Personen aus, die sich verbinden: Die schickt der Server mit jeder Sitzung
mit, und RustDesk ab 1.4.5 hält sich daran.

### Funktionen und erlaubte IP-Bereiche {#features-and-allowed-ip-ranges}

Ein Schalter der **Funktionen** auf **Aus** schaltet die Funktion in jeder
Sitzung zu den Computern der Organisation ab, egal was die eigene Einstellung
des Computers und die [Client-Funktionen](/docs/people/permissions#client-features)
des Bedieners sagen. Die Person am Computer kann sie auch im
Sitzungsfenster nicht wieder einschalten. **An** und **Nicht festgelegt**
überlassen die Funktion der eigenen Einstellung des Computers: Eine
Richtlinie schaltet nie ein, was jemand am Computer ausgeschaltet hat.

| Einstellung | Wenn sie aus ist |
|---|---|
| **Dateiübertragung erlauben** | Keine Dateiübertragung und kein Kopieren von Dateien über die Zwischenablage. |
| **Kopieren und Einfügen zwischen den Computern erlauben** | Keine gemeinsame Zwischenablage. |
| **Ton vom Gerät erlauben** | Der Bediener hört keinen Ton vom Computer. |
| **Sitzungsaufzeichnung erlauben** | Der Bediener kann die Sitzung in seiner App nicht aufzeichnen, und der Server zeichnet keine Sitzung des Computers auf, egal was die [Aufzeichnungsregeln](/docs/console/recordings) sagen. |
| **Drucken auf dem Drucker des Bedieners erlauben** | Was auf dem Computer gedruckt wird, kommt nicht aus dem Drucker des Bedieners. Nur Windows-Computer bieten dieses Drucken an. Es hat einen eigenen Schalter: Dateiübertragung aus schaltet es nicht ab. |

Mit **Erlaubte IP-Bereiche** nehmen die Computer eine Sitzung nur von einer
Adresse in einem der Bereiche an und lehnen jede andere mit „Your ip is
blocked by the peer" ab. Die Adresse ist bei einer direkten Verbindung die
des anderen Computers und bei einer Verbindung über den Server die, von der
der Server die Anfrage der Sitzung bekam. Sitzt der Bediener hinter einem
Router, ist das die öffentliche Adresse seines Netzes. Eine leere Liste ist
keine Regel.

Die Computer wenden beides auf Sitzungen an, die beginnen, nachdem sie die
Richtlinie gelesen haben, spätestens fünf Minuten nach dem Speichern. Eine
Sitzung, die schon offen ist, behält, was sie hat.

### Leerlaufzeit {#idle-time}

[Warnregeln](/docs/console/alerts-and-automation#alert-rules) zur
**Leerlaufdauer** müssen wissen, wie lange niemand am Computer war. Die Apps
senden das nur, solange **Leerlaufzeit mit dem Server teilen** an ist:

| Wert | Was passiert |
|---|---|
| **Nicht festgelegt** | Jeder Computer behält seinen eigenen Schalter. Er ist aus, bis ihn jemand einschaltet. |
| **An** | Die Computer senden, wie lange Tastatur und Maus nicht benutzt wurden. |
| **Aus** | Die Computer senden es nicht. |

Bei **An** und **Aus** steht am Schalter in den Einstellungen der App **Von
deinem Admin verwaltet**, und er lässt sich dort nicht ändern. Nimmst du die
Regel weg, gilt an jedem Computer wieder die eigene Wahl. Ein Computer in
mehreren Organisationen sendet nichts, sobald eine davon **Aus** sagt.

In NeoDesk Companion, der keine Einstellungsseite hat, steht unter **Hilfe
holen** eine Zeile, dass der Computer das teilt. Sag es den Leuten, bevor du es
einschaltest; der Betriebsrat kann mitzureden haben.
Unter [Datenschutz](/docs/project/privacy#idle-time) steht, was gesendet wird,
wer es sieht und wie lange der Server es aufbewahrt.

## Gerätepasswörter {#device-passwords}

Konten mit **Gerätepasswörter festlegen** sehen über den letzten Änderungen
einen Abschnitt **Gerätepasswörter**. Er sagt, wie der Server die dauerhaften
Passwörter der Computer der Organisation pflegt: **Jeder Computer erhält ein
eigenes, vom Server erzeugtes Passwort**, **Passwort ändern alle (Tage)** und
**Passwort nach jeder Sitzung ändern**, gespeichert mit **Richtlinie
speichern**. **Passwörter jetzt festlegen** legt sie sofort für alle Computer
der Organisation fest. Dieser Abschnitt speichert für sich und läuft nicht
über die Speicherleiste. [Gerätepasswörter](/docs/console/device-passwords)
erklärt den Rest.

## Letzte Änderungen {#recent-changes}

**Letzte Änderungen** am Ende der Seite listet, wann die Richtlinien dieser
Organisation gespeichert wurden, die neuesten zuerst: wann, welche Gruppe und
wer gespeichert hat. Jedes Speichern steht außerdem im
[Audit-Protokoll](/docs/console/activity), als „Richtlinie der Organisation
geändert“.
