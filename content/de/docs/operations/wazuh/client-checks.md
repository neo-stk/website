---
title: Prüfung des NeoDesk-Clients in Wazuh
description: Lass Wazuh prüfen, dass die NeoDesk-App auf jedem Gerät deine Server und deinen Schlüssel nutzt, unbeaufsichtigten Zugriff aus lässt und neu genug ist.
order: 3
icon: receipt_long
related: /docs/operations/wazuh/agents, /docs/operations/wazuh/device-data, /docs/operations/device-audit-file
---

NeoDesk kann dem Wazuh-Agenten auf einem Gerät eine eigene Richtlinie für die Konfigurationsprüfung (SCA) mitgeben. Wazuh prüft dann die NeoDesk-App auf diesem Gerät wie jede andere Einstellung, und die Ergebnisse stehen in den [Konfigurationsprüfungen](/docs/operations/wazuh/device-data#the-security-tab) des Geräts, in Wazuh und in seiner Punktzahl.

## Einschalten {#switch-it-on}

Öffne die Verbindung unter **Einstellungen**, **E-Mail und Benachrichtigungen**, **Benachrichtigungskanäle**, Abschnitt **Wazuh** und schalte unter **Prüfung des NeoDesk-Clients** den Schalter **Einstellungen des NeoDesk-Clients mit Wazuh prüfen** ein. Er ist aus, bis du ihn einschaltest. **Mindestversion des Clients** ist optional: drei Zahlen, etwa `1.6.0`. Leer heißt: keine Versionsprüfung.

![Die Prüfung des NeoDesk-Clients an einer Wazuh-Verbindung: der Schalter, eine Mindestversion 1.6.0 und der Download der Richtlinie für Agenten, die NeoDesk nicht verwaltet](https://img.rath.li/neodeskapp/website/docs-wazuh/client-check-light-e4f3eb83.png "1342x994")

Die Richtlinie kommt mit dem Agenten-Auftrag aufs Gerät, wenn NeoDesk den Agenten [installiert oder übernimmt](/docs/operations/wazuh/agents). Sie liegt neben der `ossec.conf` des Agenten, mit einer Zeile im Teil von NeoDesk in der Konfiguration. Eine geänderte Richtlinie, etwa nachdem du die Mindestversion geändert oder die Prüfung ausgeschaltet hast, erreicht die Geräte nur über die [Verteilung des Agenten](/docs/operations/wazuh/agents#roll-the-agent-out) der Verbindung, solange sie eingeschaltet ist: Die Verteilung sieht an der Meldung jedes Geräts, dass es eine andere Richtlinie hat, als es haben soll, und schickt den Auftrag erneut. Wenn du den Agenten auf einem Gerät installierst oder übernimmst, legt NeoDesk die Richtlinie so ab, wie sie in diesem Moment ist.

## Was sie prüft {#what-it-checks}

Jede Richtlinie ist für ein System, eine App und eine Zugriffsrichtlinie gemacht und enthält nur die Prüfungen, die dort passen. Die Prüf-IDs liegen in NeoDesks eigenem Bereich 950000 bis 950099.

| Prüfung | ID | Wo sie gilt |
|---|---|---|
| Nutzt den ID-Server dieser Installation | 950001 | In jeder Richtlinie. NeoDesk Desktop wird in seiner Optionsdatei geprüft, der Companion und NeoDesk Headless in ihrer Installationsdatei. |
| Nutzt kein fremdes Relay | 950002 | In jeder Richtlinie. Kein Relay heißt: der Host des ID-Servers. |
| Prüft den Schlüssel dieser Installation | 950003 | In jeder Richtlinie. |
| Lässt niemanden mit dem permanenten Passwort herein | 950004 | NeoDesk Desktop, wenn NeoDesk für das Gerät entscheidet, dass es keinen unbeaufsichtigten Zugriff hat: zuerst nach dem Verbindungsmodus der Organisation, dann nach der Zugriffsrichtlinie des Geräts. Sagt keins von beiden etwas, gibt es keine Prüfung. |
| Ist die Mindestversion oder neuer | 950005 | Wenn eine Mindestversion gesetzt ist. Unter Linux fragt sie die eigene Paketverwaltung des Geräts (`dpkg-query -W` oder `rpm -q` mit dem Paketnamen), die einzigen Befehle in der Richtlinie. Unter Windows liest sie, mit einem Server nach 4.0.0, den Wert `Version` von `HKEY_LOCAL_MACHINE\SOFTWARE\NeoDesk\<app-name>`. |

| Gerät | Richtlinie |
|---|---|
| Windows, NeoDesk Desktop | ID-Server, Relay, Schlüssel, permanentes Passwort, Version (mit einem Server nach 4.0.0) |
| Windows, NeoDesk Headless | ID-Server, Relay, Schlüssel, Version (mit einem Server nach 4.0.0) |
| Windows, der Companion | ID-Server, Relay, Schlüssel, nur für einen Companion, der mit dem MSI und einem Server installiert wurde; einer aus dem Generator der Konsole bekommt keine Richtlinie |
| Linux, NeoDesk Desktop | ID-Server, Relay, Schlüssel, permanentes Passwort, Version |
| Linux, NeoDesk Headless | ID-Server, Relay, Schlüssel, Version |
| macOS | noch keine |

Unter Windows schreiben NeoDesk Desktop und NeoDesk Headless ihre Version in diesen Registry-Wert, wenn sie installiert oder aktualisiert werden oder ihr Dienst startet, mit welchem Installer auch immer. Ein Server 4.0.0 prüft die Version nur unter Linux. Clients bis Version 1.6.0 schreiben ihn nicht und fallen bei der Versionsprüfung durch, bis sie aktualisiert sind. Wazuh zeigt diese Prüfung als fehlgeschlagen, nicht als nicht anwendbar. Die Version des Companion zählt für sich, deshalb bekommt er keine Versionsprüfung. Ein Linux-System, dessen Name nicht verrät, ob es deb- oder rpm-Pakete nutzt, bekommt keine Versionsprüfung. NeoDesk Headless aus dem tar.gz hat kein Paket und fällt bei der Versionsprüfung durch. Auf jedem System zählt eine Vorabversion der Mindestversion als älter: Bei einer Mindestversion 1.5.0 fällt 1.5.0-rc.4 durch, 1.5.1-rc.1 besteht.

Passt einer der Werte dieser Installation nicht zu einer Prüfung, etwa weil kein öffentlicher ID-Server gesetzt ist, fehlt diese Prüfung, und **Prüfungen, die in der Richtlinie fehlen** nennt sie.

Die Datei heißt `neodesk-client-<hash>.yml`, mit acht Hex-Ziffern eines Hashs ihres Textes, also ist eine geänderte Richtlinie eine neue Datei.

## Wann die Ergebnisse erscheinen {#when-the-results-show}

Nachdem NeoDesk die Richtlinie abgelegt oder geändert hat, zeigt Wazuh ihre Ergebnisse oft erst nach dem nächsten Scan des Agenten, standardmäßig alle 12 Stunden. Willst du sie früher sehen, verkürze das Scan-Intervall in den eigenen SCA-Einstellungen des Agenten; NeoDesk ändert es nicht.

Bis dahin sagt der Tab **Sicherheit**, dass die Richtlinie auf dem Gerät liegt und Wazuh ihre Ergebnisse nach dem nächsten Scan des Agenten zeigt. Ergebnisse, die Wazuh noch von einer früheren Version der Richtlinie führt, sind als solche markiert und zählen nicht zur Punktzahl des Geräts. Beides gilt weder für den Agenten-Auftrag noch für die Verteilung als Fehlschlag.

## Agenten, die NeoDesk nicht verwaltet {#agents-neodesk-doesnt-manage}

Für einen Agenten, den du selbst installiert hast, lädst du die Richtlinie unter **Richtlinie für Agenten, die NeoDesk nicht verwaltet** auf der Seite der Verbindung herunter, mit System und App des Geräts, oder gibst sie über die Kommandozeile aus. Ersetze `<connection>` durch die ID der Verbindung aus `neodesk wazuh list`:

```bash
neodesk wazuh sca-policy <connection> --os linux --product neodesk-headless --format deb
```

Speichere sie unter dem Namen aus ihrer Zeile `file:` neben der `ossec.conf` (`/var/ossec/etc/` unter Linux, `C:\Program Files (x86)\ossec-agent\` unter Windows) und nenne sie mit vollem Pfad in der `ossec.conf` des Agenten:

```xml
<sca>
  <policies>
    <policy>/var/ossec/etc/neodesk-client-1a2b3c4d.yml</policy>
  </policies>
</sca>
```

Die heruntergeladene Richtlinie hat keine Prüfung des permanenten Passworts, denn die braucht die Zugriffsrichtlinie eines Geräts. Macht NeoDesk eine neue Richtlinie, hat sie einen neuen Namen: Ersetze die Datei und die Zeile, sonst behält der Agent die alte. Unter Linux darf Wazuhs eigene Gruppe `wazuh` in `/var/ossec/etc` schreiben, also könnte Wazuhs Konto die Richtlinie und die Befehle ändern, die root für sie ausführt, so wie es das über die `ossec.conf` schon kann.
