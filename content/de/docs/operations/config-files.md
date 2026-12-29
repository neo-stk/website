---
title: Konfigurationsdateien
description: Umgebungsdateien, Sitzungsgeheimnis, Sperrliste und Dienstdateien des Servers in der Konsole bearbeiten, mit einer Kopie jeder vorigen Fassung.
order: 11
---

**Konfigurationsdateien** bearbeitet die Konfigurationsdateien des Servers im Browser, sodass du eine Einstellung ohne Shell auf dem Rechner ändern kannst. Öffne **Einstellungen**, **Sicherungen und Updates**, **Konfigurationsdateien**. Du brauchst die Berechtigung **Servereinstellungen ändern**.

![Die Seite Konfigurationsdateien mit der Liste der Dateien links und dem Editor rechts](shot:config-files)

Die Dateien enthalten Geheimnisse wie API-Schlüssel, Datenbankpasswörter und das Sitzungsgeheimnis, und eine falsche Zeile kann verhindern, dass der Server startet. Die Seite warnt darüber über der Liste.

## Die Dateien {#the-files}

Die Liste zeigt die Dateien in drei Gruppen:

- Dateien, die die Konsole ändern kann, zuerst die vorhandenen, dann die, die sie anlegen kann. Eine Datei, die es noch nicht gibt, zeigt „Noch nicht angelegt. Speichern legt sie an.“
- Dateien, die sie nur anzeigen kann, mit „Nur lesbar. Die Konsole kann sie anzeigen, aber nicht ändern.“
- **Nicht auf diesem Server**, eingeklappt am Ende: Dateien, die diese Installation nicht hat und die die Konsole nicht anlegen kann.

| Datei | Was sie ist | Wann eine Änderung wirkt |
| --- | --- | --- |
| **Konsolenumgebung (.env)** | Die `.env` im Konsolenordner (`CONSOLE_DIR`). Sie bleibt dort, wenn du `DATA_DIR` änderst. Siehe [Konfiguration](/docs/operations/configuration#console-sessions-and-logs) | Nach einem Neustart |
| **Konsolen-Überschreibungen (.env.local)** | Für Installationen älterer Versionen aufgeführt. Der Server liest diese Datei nicht, setze Einstellungen also in der Umgebungsdatei | |
| **Konsolensitzungsgeheimnis (.session_secret)** | Das Geheimnis, das das Anmelde-Cookie signiert, wenn `SESSION_SECRET` nicht gesetzt ist | Nach einem Neustart |
| **Sperrliste des Servers (blocklist.txt)** | Adressen und Geräte-IDs, die der Server ablehnt, siehe [Härtung](/docs/operations/security#block-addresses-and-devices) | Nach einem Neustart |
| **Prüfprotokoll des Servers (audit.jsonl)** | Die eigenen Audit-Einträge des Servers, nur lesbar | |
| **Konsolendienst (systemd)**, **Serverdienst (systemd)** | Die systemd-Units einer Linux-Installation | Nach `systemctl daemon-reload` und einem Neustart des Dienstes |
| **Build-Umgebung von NeoDesk Companion (/etc/neodesk/build.env)** | Build-Einstellungen unter Linux. `NEODESK_BUILD_ENV_FILE` bestimmt den Pfad. Nur der erste Wert jedes Schlüssels zählt, der in der Prozessumgebung fehlt. | Beim Start des Generators. Starte NeoDesk nach dem Bearbeiten neu. |

## Eine Datei bearbeiten {#edit-a-file}

1. Klicke in der Liste auf die Datei. Der Editor zeigt ihren Inhalt, ihre Größe und wann sie sich geändert hat. Dateien bis 512 kB lassen sich öffnen, Binärdateien nicht.
2. Ändere den Text.
3. Klicke auf **Datei speichern** und bestätige. Die Konsole schreibt die Datei sofort und legt eine Kopie der vorigen Fassung daneben, als `<file>.bak.<time>`. Von jeder Datei behält sie die fünf neuesten Kopien.

Die Zeile unter dem Editor sagt, wann die Änderung wirkt. Braucht die Datei einen Neustart, fragt die Konsole gleich nach dem Speichern: **Dienste neu starten** startet NeoDesk neu und wartet, bis es wieder läuft, **Abbrechen und wiederherstellen** legt die vorige Datei zurück, und **Gespeicherte Werte behalten** lässt die Datei für einen späteren Neustart gespeichert. Während des Neustarts brechen offene Sitzungen kurz ab, und du meldest dich danach neu an. **Neu starten…** unter dem Editor stellt dieselbe Frage für eine früher gespeicherte Datei noch einmal.

Verlässt du die Seite mit ungespeicherten Änderungen, fragt sie, ob du sie verwerfen willst. Das Speichern steht im [Audit-Protokoll](/docs/console/activity#audit-log).

## Was die Konsole ablehnt {#what-the-console-refuses}

- Ein Sitzungsgeheimnis mit weniger als 32 Zeichen oder mit Leerzeichen. Ein leeres oder kurzes Geheimnis würde die Konsole beim nächsten Neustart anhalten.
- Eine Änderung an den Einstellungen, die nur auf dem Host des Servers gesetzt werden, in den Umgebungsdateien: die Release-Schlüssel und Signaturschalter, der Build-Befehl eigener Clients und die Geheimnisse wie `SESSION_SECRET`. Die Konsole antwortet, dass die Änderung einen Schlüssel ändern würde, der nur auf dem Server selbst gesetzt wird. Siehe [Härtung](/docs/operations/security) und ändere diese in der Datei auf dem Server.
- Das Prüfprotokoll des Servers, das der Server selbst schreibt.
- Eine Datei, die der Prozess der Konsole nicht schreiben darf. Ändere sie stattdessen auf dem Server.
