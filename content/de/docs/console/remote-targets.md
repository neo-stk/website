---
title: RDP- und VNC-Ziele
description: Computer ohne RustDesk-Client hinzufügen, das Gateway einrichten, über das der Server sie erreicht, und was eine Sitzung kann.
order: 9
---

Ein RDP- oder VNC-Ziel ist ein Computer ohne RustDesk und ohne NeoDesk-App, etwa ein Windows-PC mit eingeschaltetem Remotedesktop oder ein Linux-Rechner mit VNC-Server. Der Server verbindet sich mit ihm, und Benutzer arbeiten darauf in einem Browser-Tab über [NeoDesk Viewer](/docs/console/remote-in-browser), der im Browser läuft. Der Browser spricht nur mit der Konsole. Der Server baut die Verbindung zum Computer auf und setzt ein gespeichertes Passwort selbst ein, sodass dieses Passwort nie beim Browser ankommt.

## Was der Server braucht {#what-the-server-needs}

Der Server erreicht RDP- und VNC-Computer über guacd, den Daemon von Apache Guacamole. guacd ist weder Teil des Server-Binarys noch seines Docker-Images. Der Server spricht mit guacd nur über eine Loopback-Adresse, `127.0.0.1:4822`, sofern `GUACD_ADDRESS` nichts anderes angibt, und lehnt eine Adresse ab, die keine Loopback-Adresse ist.

- **Docker**: `docker-compose.quick.single.yml`, das `neodesk-docker.sh` als `docker-compose.yml` installiert, enthält guacd als optionalen Dienst. Füge `guacd` zu `COMPOSE_PROFILES` in der `.env`-Datei daneben hinzu, zum Beispiel `COMPOSE_PROFILES=guacd`, oder `COMPOSE_PROFILES=postgres,guacd` zusammen mit PostgreSQL, und erstelle die Container in diesem Ordner neu:

  ```bash
  docker compose up -d
  ```

- **Linux und Windows**: Die Installer setzen `GUACD_ADDRESS=127.0.0.1:4822`, installieren guacd aber nicht. Installiere es selbst und lass es nur auf `127.0.0.1`, Port 4822 lauschen. Der Ordner `remote-gateway` im Repository enthält eine systemd-Unit als Beispiel, die genau das tut.

Der Server verschlüsselt die Passwörter, die er speichert, mit dem Schlüssel in `REMOTE_TARGET_VAULT_KEY`. Die Installer für Linux und Windows schreiben einen Schlüssel in die env-Datei. Das Docker-Image erzeugt beim ersten Start einen und legt ihn im Daten-Volume als `/opt/neodesk/data/.remote_target_vault_key` ab. Ohne den Schlüssel kann der Server die gespeicherten Passwörter nicht lesen, nimm ihn deshalb in deine [Backups](/docs/operations/backup) auf.

Das Formular für Ziele sagt, was fehlt. Solange guacd nicht antwortet, zeigt es „Verbindungen können noch nicht starten: guacd, das RDP- und VNC-Gateway dieses Servers, antwortet nicht.“ Solange der Schlüssel fehlt und **Auf diesem Server speichern** gewählt ist, sagt es, dass der Server noch keine Passwörter speichern kann.

Der Server verbindet sich nicht mit einem Ziel unter `localhost`, unter einer Loopback-, Link-Local-, Multicast- oder unspezifizierten Adresse oder unter der Cloud-Metadaten-Adresse 169.254.169.254.

## Ein Ziel hinzufügen {#add-a-target}

Klicke in [der Geräteliste](/docs/console/devices) auf **RDP/VNC-Ziel hinzufügen**. Das Formular fragt nach:

| Feld | Was du einträgst |
|---|---|
| **Anzeigename** | Wie das Ziel in der Geräteliste erscheint |
| **Technik** | **RDP** für Windows-Computer, **VNC** für die meisten Linux- und macOS-Bildschirme |
| **Host oder IP** und **Port** | Die Adresse, über die dieser Server den Computer erreicht. RDP nutzt meist 3389, VNC 5900 |
| **Betriebssystem** | Erscheint in der Geräteliste, zum Beispiel Windows 11 |
| **Benutzername** und **Passwort** | **Bei jeder Verbindung fragen**, **Auf diesem Server speichern** oder **Kein Passwort** |
| **TLS-Verschlüsselung** | **Erforderlich**, **Wenn der Computer es unterstützt** oder **Aus** |
| **Fingerabdruck des vertrauenswürdigen Zertifikats** | Ein SHA-256-Fingerabdruck. Lass das Feld leer, um das Zertifikat bei der ersten Verbindung zu bestätigen |
| **Aktiviert** | Ist es aus, bleibt das Ziel in der Liste, aber niemand kann sich damit verbinden |

![Das Formular RDP/VNC-Ziel hinzufügen mit Anzeigename, RDP, Host-Adresse, Port 3389 und Windows 11 Pro, unter dem Hinweis, dass guacd noch nicht antwortet](shot:remote-target-add)

**Verbindung testen** prüft, ob der Server innerhalb von fünf Sekunden eine Verbindung zu Host und Port aufbauen kann. Angemeldet wird dabei nicht. Die Antwort lautet „... ist auf Port ... erreichbar.“, „... ist auf Port ... nicht erreichbar.“ oder, bei einer der Adressen, mit denen sich der Server nicht verbindet, „Dieser Server darf sich nicht mit dieser Adresse verbinden.“

Nach **Speichern** erscheint das Ziel wie ein Gerät in der Geräteliste, und **Verbinden** öffnet es im Viewer. **Bearbeiten** öffnet dasselbe Formular; lass **Gespeichertes Passwort** leer, um das gespeicherte Passwort zu behalten. Nach einer Änderung von Host, Port oder Protokoll fragt das Ziel erneut nach seinem Passwort, denn ein gespeichertes Passwort gehört zu der Adresse, für die es gespeichert wurde. **Löschen** im Zeilenmenü entfernt das Ziel nach einer Bestätigung, und danach kann sich niemand mehr damit verbinden.

## Passwörter und Zertifikate {#passwords-and-certificates}

Mit **Bei jeder Verbindung fragen** speichert der Server den Benutzernamen, und der Viewer fragt bei jeder Verbindung nach dem Passwort. Mit **Auf diesem Server speichern** wird das Passwort verschlüsselt gespeichert und bei jeder Verbindung eingesetzt, sodass der Viewer ohne Nachfrage verbindet. **Kein Passwort** sendet keines.

Der Server prüft das Zertifikat eines RDP-Computers vor jeder Sitzung. Er lässt sie zu, wenn das Zertifikat den Fingerabdruck in **Fingerabdruck des vertrauenswürdigen Zertifikats** hat oder, bei leerem Feld, wenn eine Zertifizierungsstelle, die der Server kennt, es für den Hostnamen des Ziels ausgestellt hat. Windows stellt sein Zertifikat selbst aus, deshalb erscheint bei der ersten Verbindung meist **Nicht vertrauenswürdiges Zertifikat** mit dem Fingerabdruck. Vergleiche ihn mit dem auf dem Computer. **Zertifikat vertrauen** speichert ihn am Ziel und verbindet erneut. Um dem ersten Zertifikat eines Ziels zu vertrauen, braucht ein Konto die Berechtigung, sich mit RDP- und VNC-Zielen zu verbinden. Ändert sich das Zertifikat später, lehnt der Server die Sitzung ab, bis jemand, der das Ziel bearbeiten darf, dem neuen vertraut oder den Fingerabdruck leert oder ersetzt.

Die Prüfung läuft unmittelbar, bevor guacd sich verbindet. Sie hält also niemanden auf, der in diesem Moment den Verkehr zwischen Server und Computer verändern kann.

Steht **TLS-Verschlüsselung** auf **Erforderlich**, lehnt der Server einen RDP-Computer ohne TLS ab. **Aus** verbindet ohne TLS und prüft kein Zertifikat. Eine VNC-Sitzung hat kein solches Zertifikat, dort ändern beide Felder nichts.

Lehnt der Server eine Sitzung aus einem dieser Gründe ab, sagt der Viewer, warum, und welche Einstellung du ändern musst. **Gerät öffnen** führt zum Ziel, dort findest du **Bearbeiten**.

## Im Viewer {#in-the-viewer}

Eine RDP- oder VNC-Sitzung zeigt den Bildschirm und gibt Maus und Tastatur weiter. Ein RDP-Bildschirm nimmt die Größe des Browserfensters an, ein VNC-Bildschirm behält seine eigene und wird eingepasst. Eine RDP-Sitzung benutzt das Tastaturlayout der Browsersprache. Windows behält das Layout, mit dem eine Sitzung begonnen hat. Melde dich nach einem Wechsel der Browsersprache deshalb in Windows ab und verbinde dich neu.

Text, den du auf dem Bildschirm einfügst, geht in die Zwischenablage des Computers, und Text, der auf dem Computer kopiert wird, kommt in die Zwischenablage dieses Computers, wenn der Browser es erlaubt. VNC gibt über die Zwischenablage nur westeuropäische Zeichen weiter, andere kommen als Fragezeichen an. **Text eintippen** und **Ctrl+Alt+Del** unter **Tastatur** funktionieren. Es gibt keinen Ton, keine Dateiübertragung und keine Auswahl des Bildschirms. Von den Anzeige-Einstellungen wirkt nur **Zwischenablage abschalten** unter **Einstellungen**; **Nur ansehen** funktioniert wie in anderen Sitzungen.

Die **Client-Funktionen** einer Person im [Konsolenzugriff](/docs/people/permissions#console-access) schränken die Sitzung ein. Ohne **Fernsteuerung** kann die Person nur zusehen, und ohne **Zwischenablage** wird in keine Richtung etwas kopiert.

Welche Ziele jemand öffnen darf, folgt denselben Zugriffsregeln wie bei Geräten, siehe [Welche Geräte ein Benutzer sieht](/docs/people/users-and-roles#which-devices-a-user-sees).

## Wer was darf {#who-can-do-what}

Ziele sehen, sich mit ihnen verbinden, sie testen, sie hinzufügen und bearbeiten und sie löschen sind jeweils eigene Berechtigungen. Standardmäßig haben Konten mit den Rollen Super-Admin und Globaler Administrator alle davon. Konten mit der Rolle Remote-Operator dürfen Ziele sehen und sich mit ihnen verbinden, Konten mit den Rollen Serveradministrator und Betrachter sehen Ziele nur. Ein Ziel zu testen braucht zusätzlich das Recht, Ziele zu bearbeiten. Siehe [Was jede Rolle darf](/docs/people/users-and-roles#what-each-role-can-do).
