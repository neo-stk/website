---
title: Wazuh-Integration
description: Verbinde NeoDesk mit Wazuh, um Ereignisse zu senden, Agenten, Alarme und Gerätedaten zu lesen, Agenten zu installieren und an Geräten zu reagieren.
order: 9.6
related: /docs/operations/siem-forwarding, /docs/operations/device-audit-file, /docs/operations/monitoring
---

NeoDesk verbindet sich über die API des Managers und, zum Lesen von Daten, über seinen Indexer mit einem Wazuh-Server. Eine Verbindung kann all das:

| Was | Wo |
|---|---|
| Sendet NeoDesks Ereignisse an Wazuh: Fernsitzungen, Anmeldungen, Audit-Einträge, Fleet-Aufgaben und Sicherheitsmeldungen, mit Regeln, einem Decoder und Dashboards dafür | Diese Seite |
| Liest die Wazuh-Agenten, verknüpft sie mit Geräten, installiert den Agenten auf Geräten, aktualisiert, entfernt oder übernimmt Agenten | [Agenten und Verteilung](/docs/operations/wazuh/agents) |
| Zeigt Alarme, Schwachstellen, Konfigurationsprüfungen und Inventar eines Geräts aus Wazuh und löst aus Wazuh-Alarmen NeoDesk-Alarme und Tickets aus | [Wazuh-Daten an einem Gerät](/docs/operations/wazuh/device-data) |
| Lässt Wazuh prüfen, dass die NeoDesk-App auf jedem Gerät deine Server und Einstellungen nutzt | [Prüfung des NeoDesk-Clients](/docs/operations/wazuh/client-checks) |
| Beendet Sitzungen, sperrt, schickt Nachrichten oder isoliert ein Gerät, von Hand oder per Regel und Workflow, führt Wazuhs aktive Reaktion aus und sperrt Adressen nach vielen fehlgeschlagenen Anmeldungen | [Reaktionen](/docs/operations/wazuh/response) |
| Lässt die NeoDesk-App auf einem Gerät ihre eigenen Ereignisse für den Wazuh-Agenten des Geräts schreiben | [Audit-Datei des Geräts](/docs/operations/device-audit-file) |
| Dient einer Organisation: Ihr Admin verwaltet sie mit **Wazuh-Verbindungen verwalten**, und auf einem geteilten Wazuh liest sie eine Agentengruppe | [Verbindungen einer Organisation](#connections-of-an-organization) |

Eine neue Verbindung sendet und liest nichts, bis du ihre Teile einschaltest. Ereignisse, Agenten-Synchronisierung, Alarm-Import, Verteilung des Agenten und Client-Prüfung sind anfangs aus, und Gerätedaten werden nur gelesen, solange die Agenten-Synchronisierung läuft.

## Was du brauchst {#what-you-need}

- Einen Wazuh-Manager ab Version 4.10 innerhalb der Reihe 4.x. NeoDesk ist mit 4.10.5 und 4.14.11 getestet. Der Verbindungstest akzeptiert 4.8 und 4.9 mit einer Warnung. Das Installationsskript benötigt mindestens 4.10. Wazuh 5 wird noch nicht unterstützt: Bei einem Manager 5.x meldet NeoDesk sich an, liest die Version und macht keinen weiteren Aufruf.
- Einen API-Benutzer für die Verbindung, mit der [Rolle unten](#create-the-users-yourself). NeoDesk kann ihn anlegen.
- Einen Indexer-Benutzer mit Lesezugriff für alles, was NeoDesk aus dem Indexer liest: die Ankunftsprüfung der Ereignisse, den Alarm-Import, Schwachstellen und Inventar. Agenten und Konfigurationsprüfungen kommen über die API.
- Für die Zustellung per Datei einen Wazuh-Agenten auf jedem NeoDesk-Host, der die Ereignisdatei schreiben kann.
- Für die Agenten-Installation, die Reaktionen und die Audit-Datei des Geräts die NeoDesk-App auf dem Gerät in einer Version, die sie kennt. Jede Seite sagt, was sie braucht.

## Verbindung einrichten {#connect}

Öffne **Einstellungen**, **Integrationen und E-Mail**, **Benachrichtigungskanäle** und wähle im Abschnitt **Wazuh** die Schaltfläche **Wazuh-Verbindung hinzufügen**. Von dort öffnen sich die Einstellungen der Verbindung, ihr Test und jeder Block auf dieser und den folgenden Seiten. **Einstellungen**, **Integrationen und E-Mail**, **Wazuh** enthält die Agenten und die importierten Alarme. Wähle den gesamten Server oder eine einzelne Organisation als Geltungsbereich. Du legst den Bereich beim Anlegen fest. Eine Verbindung des ganzen Servers braucht die Berechtigung `server.config`, die einer Organisation `server.config` oder `wazuh.manage` (siehe [Verbindungen einer Organisation](#connections-of-an-organization)). Eine Organisationsverbindung sendet nur Ereignisse und Audit-Einträge ihrer Organisation und schließt Anmeldungen und alles aus, was den ganzen Server betrifft.

![Wazuh-Verbindungen in der NeoDesk-Konsole mit aktivierter Zustellung per Datei](shot:wazuh-connections)

Gib die HTTPS-Adresse der Manager-API ein, normalerweise auf Port 55000. Für die Ankunftsprüfung gib zusätzlich die HTTPS-Adresse des Indexers ein, normalerweise auf Port 9200, und hinterlege den Indexer-Benutzer. Die optionale Dashboard-Adresse ist ein Link, der auch HTTP zulässt. API und Indexer müssen HTTPS verwenden. NeoDesk folgt bei seinen Anfragen keinen Weiterleitungen. Wenn die API oder der Indexer eine private CA verwendet, füge die CA-Zertifikate im PEM-Format in **CA-Zertifikate** ein. Verwende Adressen, deren Namen zu den Zertifikaten passen.

### Benutzer von NeoDesk anlegen lassen {#let-neodesk-create-the-users}

Wähle **NeoDesk legt sie an**. Gib die Zugangsdaten eines Wazuh-API-Administrators ein. Wenn du eine Indexer-Adresse angegeben hast, gib auch die Zugangsdaten eines Indexer-Administrators ein. NeoDesk verwendet die Administratorzugänge einmalig für diesen Vorgang und speichert die Passwörter der neu angelegten Benutzer.

NeoDesk legt in der API einen Benutzer, eine Rolle und Richtlinien an. Im Indexer legt es einen Benutzer mit Lesezugriff, eine Rolle und eine Rollenzuordnung an. Die Namen beginnen mit `neodesk-` und einem zufälligen Suffix für die Verbindung. NeoDesk merkt sich die angelegten Objekte und kann sie bei einem weiteren Einrichten reparieren. Dabei entfernt es zusätzliche Richtlinien und Rollen von der eigenen Rolle und dem eigenen Benutzer. Bei einem fremden Objekt mit gleichem Namen hält der Vorgang an. Jede API-Richtlinie enthält eine zusätzliche benannte Ressource, damit Wazuh ansonsten identische Richtlinien für verschiedene Verbindungen akzeptiert.

### Benutzer selbst anlegen {#create-the-users-yourself}

Wähle **Ich habe sie selbst angelegt** und gib die Zugangsdaten deiner Dienstbenutzer ein. Unter **Rollen zum Anlegen in Wazuh** stehen die Berechtigungen, die der Verbindungstest prüft. Lege in Wazuh für jede Ressource in der Tabelle eine Richtlinie mit der Wirkung Allow an. Hänge die Richtlinien an eine Rolle und weise sie dem API-Benutzer zu. Entferne passende Deny-Einträge, auch wenn sie nur eine einzelne Ressource innerhalb eines Platzhalters betreffen.

| Ressource | Aktionen |
|---|---|
| `agent:id:*` | `agent:read`, `agent:delete`, `agent:modify_group`, `agent:upgrade`, `active-response:command`, `sca:read` |
| `group:id:*` | `group:read`, `group:modify_assignments` |
| `rule:file:*` | `rules:read` |
| `rule:file:0011-neodesk_rules.xml`, `rule:file:0012-neodesk_correlation.xml`, `rule:file:1000-neodesk_endpoint.xml` | `rules:delete` |
| `decoder:file:0011-neodesk_decoders.xml`, `decoder:file:0005-neodesk_device_decoders.xml` | `decoders:read`, `decoders:delete` |
| `list:file:neodesk-critical-devices`, `list:file:neodesk-device-agents`, `list:file:neodesk-operators`, `list:file:neodesk-servers`, `list:file:neodesk-work-hours` | `lists:read` |
| `node:id:*` | `cluster:read` |
| `*:*:*` | `agent:create`, `group:create`, `rules:update`, `decoders:update`, `lists:update`, `logtest:run`, `event:ingest`, `manager:read`, `cluster:status` |
| `*:*:*` (ab Wazuh 4.13) | `manager:restart` |

Gib der Indexer-Rolle die Cluster-Berechtigungen `cluster_composite_ops_ro` und `cluster:monitor/health`. Erlaube `read` für die folgenden Muster und ordne dem Benutzer die Rolle zu. Der Verbindungstest überspringt Muster, die für die Wazuh-Version nicht gelten.

| Indexmuster | Geprüft ab |
|---|---|
| `wazuh-alerts-*` | Alle unterstützten Versionen |
| `wazuh-states-vulnerabilities-*` | 4.8 innerhalb von 4.x |
| `wazuh-states-inventory-*` | 4.13 innerhalb von 4.x |

### Verbindung testen {#test-the-connection}

Öffne die gespeicherte Verbindung und wähle **Verbindung testen**. Unter **Testschritte** findest du das Ergebnis jeder Prüfung. Der Test kann mit einer Warnung bestehen. Übersprungene Schritte sind entweder von einem früheren Schritt abhängig oder treffen auf die Verbindung nicht zu.

![Ein erfolgreicher Verbindungstest für einen Wazuh-Manager](shot:wazuh-connection-test)

| Schritt | Was du prüfst |
|---|---|
| Adresse der API oder des Indexers | Prüfe DNS, Port und den Netzwerkpfad vom NeoDesk-Server aus. |
| Zertifikat der API oder des Indexers | Prüfe die CA, die Zertifikatskette und den Namen in der Adresse. |
| Anmeldung an der API oder am Indexer | Prüfe die Zugangsdaten für die jeweilige Adresse. |
| Wazuh-Version | Prüfe, ob die Adresse zur Wazuh-API gehört. NeoDesk akzeptiert ausschließlich Wazuh 4.x ab 4.8. |
| API-Berechtigungen | Ergänze die genannten Aktionen und entferne gemeldete Deny-Einträge für einzelne Ressourcen. Wiederhole anschließend den Test. |
| Indexer-Zustand | Bei verweigertem Zugriff prüfe die Cluster-Berechtigungen. Bei Rot sind Teile der Daten nicht lesbar. Bei Gelb sind alle Indizes lesbar, aber einige Replikate fehlen. |
| Indexzugriff | Erlaube das Lesen des angegebenen Musters. Vor den ersten Alerts kann der Index noch fehlen. Bei Fehlern in Shards oder einer Zeitüberschreitung kann der Test eine unvollständige Suche melden. |

Das Standardbudget beträgt 30 Anfragen pro Minute. Du kannst einen Wert von 1 bis 300 einstellen. API- und Indexer-Anfragen teilen sich dieses Budget, und jeder NeoDesk-Prozess hat ein eigenes. Das API-Limit von Wazuh gilt gemeinsam für alle Wazuh-Benutzer. Bei HTTP 429 wartet NeoDesk bis zum Ende dieses Zeitfensters.

### Verbindung entfernen {#remove-a-connection}

Wenn die Organisation fehlt, sperrt NeoDesk die Verbindung sofort. Fehlt sie 24 Stunden am Stück, löscht NeoDesk die Verbindung. Konten und Rollen, die in Wazuh bleiben, entfernst du dort selbst.

Zum manuellen Löschen öffnest du die Verbindung und wählst **Löschen**. Mit den Administratorzugängen entfernt NeoDesk die Objekte, die es angelegt und gespeichert hat. Wenn die Bereinigung fehlschlägt, bleibt die Verbindung erhalten und das Ergebnis zeigt die verbliebenen Objekte. Ohne Administratorzugänge löscht NeoDesk die Verbindung und listet die Objekte auf, die in Wazuh bleiben. Benutzer und Rollen, die du selbst angelegt hast, verwaltest du in Wazuh.

## Verbindungen einer Organisation {#connections-of-an-organization}

Die Verbindung einer Organisation sehen und nutzen nur Konten, die diese Organisation erreichen: die Rollen des Servers und die Mitglieder der Organisation. Eine Verbindung des ganzen Servers sehen nur die Rollen des Servers. Ein Konto mit der Berechtigung, das die Verbindung nicht erreicht, bekommt „nicht gefunden“, wie bei einer Verbindung, die es nicht gibt. Ein Konto ohne `server.config` oder `wazuh.manage` wird abgewiesen.

Ein Konto mit begrenztem Gerätezugriff sieht bei einer Verbindung, die es nutzen darf, die Agents, Vorschläge und Alarme seiner Geräte und die, die zu keinem Gerät gehören.

Damit eine Rolle die Verbindungen ihrer Organisationen ohne alle Servereinstellungen verwalten kann, gib ihr **Wazuh-Verbindungen verwalten** (`wazuh.manage`). Wer sie hat, findet die Verbindungen seiner Organisationen unter **Einstellungen**, **Integrationen und E-Mail**, **Benachrichtigungskanäle**, wo dann nur der Abschnitt **Wazuh** steht, und die Agenten und importierten Alarme dieser Verbindungen unter **Einstellungen**, **Integrationen und E-Mail**, **Wazuh**. Eine Verbindung des ganzen Servers braucht weiterhin `server.config`.

### Eine Agentengruppe oder der ganze Wazuh {#one-agent-group-or-the-whole-wazuh}

Die Verbindung einer Organisation liest eine Wazuh-Agentengruppe, standardmäßig `neodesk-<organisations-id>`. Nutze das, wenn sich mehrere Organisationen einen Wazuh teilen: Die Verbindung listet, verknüpft und installiert nur Agenten dieser Gruppe. Eine andere Gruppe nennt nur ein Konto des ganzen Servers.

Wenn ein Wazuh nur dieser Organisation dient, kann ein Konto des ganzen Servers stattdessen **Den ganzen Wazuh** wählen. Die Verbindung liest dann alle Agenten mit der vollen Rolle, und keine andere Verbindung darf diesen Wazuh lesen.

Auf einem Wazuh-Manager lesen keine zwei Verbindungen dieselbe Gruppe, eine Verbindung des ganzen Servers und die einer Organisation teilen sich keinen Manager, und ein ganzer Wazuh gehört keiner anderen Verbindung. Wenn zwei Verbindungen kollidieren, hört die neuere auf zu lesen und sagt warum, die ältere läuft weiter. NeoDesk zählt eine Verbindung auf einem Manager erst, wenn sie sich dort mit ihrem eigenen Login angemeldet hat, und erkennt einen Manager unter einer anderen Adresse am Hostnamen, den seine API meldet, und an seinem API-Zertifikat.

### Die Rolle einer Organisationsverbindung {#the-role-of-an-organizations-connection}

Auf einem geteilten Wazuh ist die API-Rolle der Verbindung auf ihre Gruppe beschränkt: Die Aktionen auf `agent:id:*` wirken auf `agent:group:<gruppe>`, die auf `group:id:*` auf `group:id:<gruppe>`. Die Rolle hat keine Aktionen für Regeln, Decoder oder Listen und kein `logtest:run`, `manager:restart`, `event:ingest`, `manager:read` oder `cluster:read`. Die Einrichtung legt diese Rolle an, und **Rollen zum Anlegen in Wazuh** zeigt sie für die geöffnete Verbindung. Für eine solche Verbindung zeigt NeoDesk keinen Clusternamen.

Diese Aktionen kann Wazuh nicht auf eine Gruppe beschränken:

- `agent:create` und `group:create` bleiben auf `*:*:*`: Die Rolle kann Agenten registrieren und jede Gruppe anlegen, auch eine, die nach einer anderen Organisation benannt ist.
- `agent:modify_group` auf `agent:group:default` und `group:modify_assignments` auf `group:id:default` legen einen Agenten aus der Standardgruppe in die Gruppe der Organisation und nehmen ihn aus `default`, sodass er nur in dieser Gruppe ist. Ein neuer Agent ist bis zu seiner ersten Verbindung in keiner Gruppe. Dann legt Wazuh ihn in `default`, wo ihn die eigenen Wazuh-Benutzer des Anbieters sehen können. NeoDesk verschiebt nur einen Agenten, den es für ein Gerät registriert hat, nach dessen erster Verbindung, und prüft, dass es dieser Agent ist, bevor es ihn aus `default` nimmt. Bis dahin zeigt das Gerät den Agenten als in Installation. NeoDesk wartet nicht mehr, wenn die Installation fehlschlug oder ersetzt wurde, das Gerät die Organisation verlassen hat oder 7 Tage vergangen sind, und führt die Registrierung zum Entfernen auf.

Die Einrichtung legt den Login mit dieser Rolle nur für NeoDesk an und zeigt ihn niemandem. Gibst du einer Organisation einen Wazuh-Login mit dieser Rolle, kann sie jeden Agenten nehmen, der noch in der Standardgruppe ist, auch den einer anderen Organisation, und einen Agenten des Anbieters, der in `default` und einer weiteren Gruppe ist, aus `default` nehmen.

Auf einem geteilten Wazuh sind das Inhaltspaket, der API-Modus für Ereignisse und der Indexer-Login Sache eines Kontos des ganzen Servers. Der Indexer kann Organisationen nicht trennen, deshalb bleibt sein Login beim Anbieter. Als Admin einer Organisation sendest du Ereignisse im Dateimodus.

Eine Regel vom Typ **Wazuh-Alarm** einer Organisationsverbindung führt ihre automatischen Aktionen nur auf Geräten aus, die beim Ausführen in dieser Organisation sind; andere werden als übersprungen protokolliert. Wazuhs Active Response auf einem Gerät läuft nur über eine Verbindung, die das Konto nutzen darf. Der Tab **Reaktionen** unter **Warnungen und Automatisierung** (das Protokoll der automatischen Reaktionen, die automatische Isolierung und die Adresssperre) gehört dem ganzen Server: Nur ein Konto des ganzen Servers sieht und ändert ihn.

### Verschobene Geräte {#moved-devices}

Ein Gerät, das in eine andere Organisation wechselt, verliert die Verknüpfungen, Zustände, offenen Vorschläge, den Platz in der Verteilung und die Installation der Verbindungen der alten Organisation. Ein Gerät, das eine von mehreren Organisationen verlässt, verliert nur, was die Verbindungen dieser Organisation hielten. Ein Gerät in mehreren Organisationen bedient die Verbindung jeder dieser Organisationen.

Ein Wechsel hebt nichts auf: Eine wirksame Sperre neuer Sitzungen oder eine Isolation bleibt, wenn das Gerät einer Organisation beitritt oder sie verlässt. Die Admins seiner neuen Organisation sehen, dass sie vor dem Beitritt gesetzt wurde, aber nicht, von wem, und heben sie auf wie jede andere.

## Regeln und Decoder installieren {#install-the-rules-and-decoder}

### In der Konsole installieren {#install-from-the-console}

Öffne unter **Einstellungen**, **Integrationen und E-Mail**, **Benachrichtigungskanäle**, Abschnitt **Wazuh** die Verbindung, wähle **Verbindung testen** und dann im Abschnitt **Wazuh-Regelpaket** die Schaltfläche **Paket installieren**. Du brauchst in NeoDesk die Berechtigung `server.config`. Der Wazuh-API-Benutzer der Verbindung benötigt die [Berechtigungen aus der Tabelle oben](#create-the-users-yourself). Bei der Einrichtung vergibt die Konsole sie passend zur erkannten Version. Wenn du Wazuh auf 4.13 oder neuer aktualisierst, führe die Einrichtung erneut aus oder ergänze `manager:restart` in der selbst angelegten API-Rolle.

![Das Wazuh-Regelpaket in der NeoDesk-Konsole](shot:wazuh-pack)

NeoDesk schreibt seine Regel- und Decoderdateien unter den Namen des Pakets nach `/var/ossec/etc/rules` und `/var/ossec/etc/decoders`. Bei einem Update ersetzt NeoDesk diese Dateien. Änderungen darin gehen verloren. Lege eigene Regeln in einer eigenen Datei ab. Steht unter einem Paketnamen eine Datei ohne den Paketkopf, bricht NeoDesk ab und nennt die Datei. NeoDesk legt fehlende Listendateien in `/var/ossec/etc/lists` an. Vorhandene Listen und `ossec.conf` bleiben unverändert. **Paket entfernen** löscht die Regeln und den Decoder des Pakets. Die Listen und ihre `<list>`-Einträge bleiben erhalten.

Wenn Wazuh benötigte Listen noch nicht deklariert, überspringt NeoDesk die betroffenen Regeldateien oder lässt vorhandene Dateien unverändert. In der Konsole erscheint das Paket als teilweise installiert. Kopiere die angezeigten `<list>`-Zeilen auf dem Manager in den Abschnitt `<ruleset>` in `/var/ossec/etc/ossec.conf`. Lade die Regeln neu oder starte den Manager neu. Wähle anschließend **Erneut installieren**.

Einer Verbindung, die eingerichtet wurde, bevor das Paket alle seine Dateien hatte, fehlen in Wazuh Rechte für die neueren. Die Installation hält dann an, bevor sie etwas schreibt, und bittet dich, bei der Verbindung noch einmal **Wazuh-Benutzer anlegen** zu nutzen. Lässt Wazuh eine Regel des Pakets aus, weil eine Wazuh-Regel, an der sie hängt, auf dem Manager fehlt, nennt das Ergebnis die Regel und die Wazuh-Regel, die sie braucht. Das betrifft die [Regeln für Endgeräte](/docs/operations/device-audit-file#endpoint-rules) bei Regelsätzen ohne Wazuhs Regeln für Windows oder Linux.

NeoDesk prüft die Konfiguration und testet die Regeln mit Wazuh logtest. Ab Wazuh 4.13 lädt NeoDesk `analysisd` mit der Berechtigung `manager:restart` neu. Bei älteren Managern fordert dich die Konsole auf, den Manager neu zu starten. Führe den angezeigten Befehl als Administrator auf dem Manager aus. Die Konsole erkennt den Neustart automatisch. NeoDesk startet den Manager nie neu.

```bash
sudo systemctl restart wazuh-manager
```

Bei einem Wazuh-Cluster schreibt NeoDesk die Dateien auf den Master, wartet, bis jeder verbundene Worker sie hat, und listet die Knoten auf. Lade jeden Knoten selbst neu oder starte ihn neu. NeoDesk erkennt von selbst, wenn ein Knoten neu gestartet oder, ab Wazuh 4.13, neu geladen hat. Ein Worker lädt einige Sekunden, nachdem Wazuh die Anfrage angenommen hat, neu. Auf einem stark ausgelasteten Knoten kann das Neuladen schon aus dem Protokoll verschwunden sein, bevor du die Seite öffnest: Wähle dann **Alle Knoten haben sie geladen**. Jeder Knoten hat eine eigene `ossec.conf`: Fehlt einem Worker eine `<list>`-Zeile, die das Paket braucht, nennt die Konsole den Worker und zeigt die Zeilen, die du dort einfügst.

Vor dem Ändern der Regeln oder Decoder speichert NeoDesk deren vorherigen Stand verschlüsselt. Bei einem Fehler versucht es, die Dateien wiederherzustellen, und prüft die vorherige Konfiguration. Falls NeoDesk schon versucht hatte, die neuen Regeln zu laden, lädt es die wiederhergestellten Regeln erneut. Die Konsole zeigt, was NeoDesk wiederhergestellt hat und was du noch auf dem Manager tun kannst. Solange die Wiederherstellung aussteht, behält NeoDesk die Sicherung und versucht es jede Minute erneut. Erst nach der Wiederherstellung kannst du einen neuen Vorgang mit dem Paket starten. Beim Vorgang neu angelegte Listen bleiben auf dem Manager.

Über die Kommandozeile kannst du dieselben Vorgänge starten und verfolgen. Ersetze `<connection>` durch die Verbindungs-ID aus `neodesk wazuh list`.

```bash
neodesk wazuh pack-install <connection>
neodesk wazuh pack-uninstall <connection>
```

`neodesk wazuh pack-loaded <verbindung>` bestätigt, dass jeder Knoten eines Clusters die Änderung geladen hat.

### Mit dem Skript installieren {#install-with-the-script}

Hole `contrib/wazuh` aus dem [NeoDesk-Server-Repository](https://github.com/neo-stk/neodesk/tree/main/contrib/wazuh). Verwende die Dateien, die zu deinem Server-Build gehören. Der laufende Server kann sein Regelpaket exportieren. Führe das Installationsskript auf dem Wazuh-Manager aus, aus dem Ordner mit `install.sh` und `neodesk_pack.py`.

```bash
neodesk-server wazuh pack export --out neodesk-wazuh-pack
sudo bash install.sh --pack neodesk-wazuh-pack
```

Wenn das mitgelieferte Paket neben dem Skript liegt, genügt dieser Befehl.

```bash
sudo bash install.sh
```

Das Skript prüft das Paket und die Manager-Version, kopiert die Dateien, trägt die Listen in einen markierten Block in `ossec.conf` ein und prüft Konfiguration und Regeln. Lass den markierten Block unverändert, damit das Skript ihn aktualisieren oder entfernen kann. Ab Wazuh 4.13 lädt es die Regeln neu. Bei älteren Versionen fragt es vor dem Neustart des Managers nach. Mit `--yes` startet es ohne Rückfrage neu. Mit `--no-reload` lädst du die Dateien selbst. Mit `--restart` erzwingst du auch auf neueren Versionen einen Neustart. Schlägt eine Prüfung fehl, stellt das Skript die vorherigen Dateien und Einstellungen wieder her, soweit sie seit seinem Schreibvorgang unverändert sind.

### Von Hand installieren {#install-by-hand}

Kopiere die Regeln und den Decoder auf den Manager. Kopiere die Listen beim ersten Einrichten und behalte bereits eingetragene Werte. Die folgenden Befehle setzen voraus, dass das Paket in `pack/` liegt und die Listen noch fehlen.

```bash
sudo install -m 0660 -o wazuh -g wazuh pack/0011-neodesk_rules.xml pack/0012-neodesk_correlation.xml pack/1000-neodesk_endpoint.xml /var/ossec/etc/rules/
sudo install -m 0660 -o wazuh -g wazuh pack/0011-neodesk_decoders.xml pack/0005-neodesk_device_decoders.xml /var/ossec/etc/decoders/
sudo install -m 0660 -o wazuh -g wazuh pack/neodesk-* /var/ossec/etc/lists/
```

Füge die unten stehenden Listen in den vorhandenen Abschnitt `<ruleset>` in `/var/ossec/etc/ossec.conf` ein. Ein zweiter Abschnitt `<ruleset>` kann die bisherigen Listeneinträge verdrängen. Achte auch bei einem erfolgreichen Prüfkommando auf Warnungen. Lade danach die Regeln neu oder starte den Manager neu.

```bash
sudo /var/ossec/bin/wazuh-analysisd -t
sudo systemctl restart wazuh-manager
```

### Listen und Cluster {#lists-and-clusters}

Das Skript trägt die Listen auf dem Manager ein, auf dem du es ausführst. Bei einer manuellen Installation fügst du diese Zeilen selbst ein.

In einem Wazuh-Cluster führst du das Skript auf dem Master aus und deklarierst die benötigten Listen auf jedem Knoten. Der Master synchronisiert die Dateien mit den Workern. Jeder Knoten hat eine eigene `ossec.conf`. Fehlt einem Worker eine benötigte `<list>`-Zeile, überspringt er die betroffenen Regeln, auch wenn die Cluster-Prüfung keine Fehler meldet.

Sobald die Dateien nach einer Installation, einem Update oder einer Entfernung synchronisiert sind, lädst du ab Wazuh 4.13 auf jedem Worker `analysisd` neu. Bei älteren Versionen startest du jeden Worker neu. Ein Worker verwendet bis dahin seine bisherigen Regeln.

```xml
<list>etc/lists/neodesk-servers</list>
<list>etc/lists/neodesk-critical-devices</list>
<list>etc/lists/neodesk-operators</list>
<list>etc/lists/neodesk-device-agents</list>
<list>etc/lists/neodesk-work-hours</list>
```

Du pflegst die Listen auf dem Manager selbst. Die mitgelieferten Korrelationsregeln verwenden `neodesk-critical-devices` und `neodesk-work-hours`. Die drei weiteren Listen gehören zum Paket und werden von den aktuellen Regeln nicht verwendet. Jede Liste enthält zunächst einen Platzhalter, der auf kein Gerät passt. In die Gerätelisten trägst du pro Zeile eine NeoDesk-Geräte-ID und den Namen ein, getrennt durch einen Doppelpunkt. Verwende jeden Schlüssel nur einmal. Lade die Regeln nach Änderungen neu oder starte den Manager neu.

```text
123456789:Domänencontroller
```

### Paket prüfen, aktualisieren oder entfernen {#check-update-or-remove-the-pack}

Sende auf dem Manager ein Beispiel für eine Sitzung an logtest. Mit dem Standardbereich sollte Phase 3 die Regel 117063 mit Stufe 3 zeigen. Mit den Testereignissen und Sequenzen des Pakets prüfst du alle mitgelieferten Regeln, einschließlich der Korrelationsregeln.

```bash
echo '{"integration":"neodesk","neodesk":{"schema":1,"event":{"type":"session.started","category":"session","action":"session_started"}}}' |
  sudo /var/ossec/bin/wazuh-logtest

sudo /var/ossec/framework/python/bin/python3 neodesk_pack.py logtest \
  --vectors pack/neodesk_vectors.jsonl --sequences pack/neodesk_sequences.jsonl
```

Für ein Update führst du das passende Installationsskript mit dem neuen Paket aus. Es behält befüllte Listen und ersetzt nur Dateien, die es seinem letzten Installationsstand zuordnen kann. Zum Entfernen führst du den folgenden Befehl aus. Verschiebe oder entferne zuerst eigene Regeln, die vom Paket abhängen. Das Skript behält befüllte Listen und die von Wazuh erzeugten `.cdb`-Dateien. Bei einer manuellen Installation entfernst du die kopierten Dateien und die fünf Listeneinträge selbst. Lade danach die Regeln neu oder starte den Manager neu.

```bash
sudo bash install.sh --uninstall
```

Bei einem Wazuh-Cluster führst du das Skript auf dem Master aus. Befolge nach dem Aktualisieren oder Entfernen des Pakets die [Schritte für die Worker](#lists-and-clusters).

### Regel-IDs und eigene Regeln {#rule-ids-and-local-rules}

Das Paket belegt die IDs 117000 bis 117999. Stamm- und Kategorieregeln verwenden die Offsets 0 bis 49, Ereignistypen 50 bis 199, Audit-Aktionen 200 bis 899 und Korrelationsregeln 900 bis 999. Bei einer Kollision exportierst du das Paket mit einer anderen Basis. Alle 1000 IDs müssen im Wazuh-Bereich für eigene Regeln von 100000 bis 120000 liegen. Entferne ein mit dem Skript installiertes Paket, bevor du die Basis änderst.

```bash
neodesk-server wazuh pack export --base 101000 --out neodesk-wazuh-pack
sudo bash install.sh --pack neodesk-wazuh-pack
```

Lege eigene Unterregeln und Anpassungen in einer Datei ab, die Wazuh nach dem Paket lädt, etwa `local_rules.xml`. Das Beispiel erzeugt bei einer Rollenänderung außerhalb der Arbeitszeit einen Alert mit höherer Stufe. Wenn du die Basis geändert hast, verwende die tatsächliche übergeordnete Regel-ID.

```xml
<group name="local,">
  <rule id="100100" level="12">
    <if_sid>117575</if_sid>
    <time>6 pm - 8 am</time>
    <description>NeoDesk role changed outside office hours</description>
  </rule>
</group>
```

## Ereignisse senden {#send-events}

Öffne in der Verbindung **Ereignisse an Wazuh**. Wähle eine Übertragungsart, schalte **Ereignisse an Wazuh senden** ein und speichere.

![NeoDesk-Ereigniseinstellungen mit Dateimodus, Dateipfad und Agentenkonfiguration](shot:wazuh-event-settings)

| Modus | Was er braucht | Wann NeoDesk die Zustellung bestätigt | Wie weit die Bestätigung reicht |
|---|---|---|---|
| Datei | Ein Host-Agent, der die NeoDesk-Datei liest | NeoDesk hat die Zeile angehängt und auf den Datenträger synchronisiert | Der Agent liest sie danach. Verarbeitung und Indexierung erfolgen separat. |
| API | Ein kompatibler Manager, `event:ingest` und Anfragenbudget | Die Wazuh-API bestätigt die Übergabe der Zeile an analysisd | Regelauswertung und Indexierung erfolgen danach. |
| Syslog | Ein Manager mit TCP- oder UDP-Empfang für den NeoDesk-Absender | Der lokale Socket hat die Nachricht angenommen | Es gibt keine Empfangsbestätigung. Die Übertragung ist unverschlüsselt. |

### Dateimodus {#file-mode}

Setze `WAZUH_FILE_GID` auf dem NeoDesk-Server auf die numerische Gruppen-ID, über die der Wazuh-Agent die Datei lesen kann. Der NeoDesk-Prozess muss diese Gruppe setzen können. Gib dem Agenten Zugriff auf die Gruppe und die übergeordneten Ordner. Kopiere **Agentenkonfiguration** aus der Konsole, füge den Block auf dem Wazuh-Agenten in `ossec_config` ein und starte den Agenten neu. Verwende den Pfad, den der Agent sieht. Lass `only-future-events` auf `no`, damit er vorhandene Zeilen in der aktiven Datei lesen kann.

```xml
<localfile>
  <log_format>json</log_format>
  <location>/var/lib/neodesk/wazuh/neodesk.json</location>
  <only-future-events>no</only-future-events>
</localfile>
```

Bei einer nativen Installation liegt die Datei unter `wazuh/neodesk.json` in `DATA_DIR`. Binde bei Docker das Ereignisverzeichnis so ein, dass der Agent es auf dem Host lesen kann. Binde etwa `/var/lib/neodesk/wazuh` vom Host unter `/app/data/wazuh` im Container ein. Lege das Host-Verzeichnis mit der UID und Gruppe des NeoDesk-Prozesses an. Verwende bei einer bestehenden Docker-Installation ihre aktuelle `PGID` als `WAZUH_FILE_GID`. Richte den Agenten auf jedem NeoDesk-Host eines Clusters ein. Jeweils ein Knoten hält die Lease zum Schreiben der Datei.

Nur eine Verbindung kann den Dateimodus aktivieren. Der Agent sendet die Zeilen an den Manager, bei dem er registriert ist, auch wenn die API-Adresse auf einen anderen Manager zeigt. Verwende für die Ankunftsprüfung den Indexer, der Alerts von diesem Manager erhält.

### API- und Syslog-Modus {#api-and-syslog-modes}

Teste zuerst die Verbindung für den API-Modus. NeoDesk verwendet `POST /events` und sendet bis zu 100 Zeilen pro Anfrage. Bei vorübergehenden Ablehnungen versucht es die Zustellung erneut. Bereits bestätigte Zeilen lässt NeoDesk dabei aus. API- und Syslog-Ereignisse erscheinen in Wazuh unter dem Manager.

Richte für Syslog den Empfang auf dem Manager für die Adressen der NeoDesk-Hosts ein. Trage die Empfängeradresse in die Ereigniseinstellungen ein. Über TCP sendet NeoDesk pro Ereignis eine RFC-3164-Nachricht mit abschließendem Zeilenumbruch. Über UDP sendet es eine Nachricht pro Datagramm. Der Programmname lautet `neodesk`.

```text
tcp://manager.example.com:514
udp://manager.example.com:514
```

### Ereignisse auswählen und Zustellungen prüfen {#choose-events-and-inspect-deliveries}

Eine leere Ereignisauswahl sendet alle zulässigen Typen. Unter **Ereignisse** kannst du einzelne Typen auswählen. Eine Organisationsverbindung erhält nur Ereignisse und Audit-Einträge ihrer Organisation. Anmeldungen und was den ganzen Server betrifft, fehlen in ihrer Auswahl.

Benutzerdefinierte Gerätefelder und Dateinamen sind ausgeschaltet. Wenn du benutzerdefinierte Felder einschaltest, sendet NeoDesk für bekannte Geräte bis zu 50 Felder in der Reihenfolge ihrer Schlüssel. Felder mit Zugriffsbeschränkung bleiben ausgeblendet. Eine Organisationsverbindung kann unbeschränkte Serverfelder und die Felder der eigenen Organisation senden. Wenn du Dateinamen einschaltest, kann eine Dateiübertragung den gemeldeten Namen und Pfad enthalten. Anzahl und Größe können auch ohne Namen mitkommen.

Im **Zustellprotokoll** findest du Status, Versuche und den letzten Fehler einer Zustellung. Ausstehende Zustellungen bleiben bei einem Neustart von NeoDesk erhalten. NeoDesk hält ihre Reihenfolge ein und verwendet die aktuellen Zieleinstellungen. Wenn du die Zustellung ausschaltest, pausiert die Warteschlange. NeoDesk stellt mindestens einmal bis zum Bestätigungspunkt der jeweiligen Übertragungsart zu. An `data.neodesk.event.id` erkennst du doppelte Alerts durch erneute Zustellung.

## Ankunft der Ereignisse prüfen {#check-that-events-arrive}

Wähle **Testereignis senden**. NeoDesk stellt ein `integration.heartbeat` für dieses Ziel in die Warteschlange. Nach der Zustellung sucht es in `wazuh-alerts-*` nach dem eindeutigen Zufallswert des Ereignisses. Aktivierte Ziele prüft NeoDesk auch jede Stunde. Bei der Standard-Regelbasis hat die Heartbeat-Regel die ID 117093 und Stufe 3.

| Ergebnis | Was du tun kannst |
|---|---|
| Warten auf das Testereignis (`pending`) | Warte auf die Warteschlange und die Indexer-Suche. Bei einem Rückstau kann das Testereignis später an die Reihe kommen. |
| Ankunft konnte nicht geprüft werden (`not_checked`) | Gib eine Indexer-Adresse und einen Benutzer mit Lesezugriff an. Ohne diese Angaben überspringt NeoDesk das Testereignis. |
| Testereignis konnte nicht gesendet werden (`not_sent`) | Prüfe, ob Verbindung und Ereignisziel eingeschaltet sind. Öffne das **Zustellprotokoll** und prüfe den letzten Fehler. Im Dateimodus prüfst du Speicherplatz, Pfad und Rechte. Im API-Modus prüfst du Version, Rolle und Budget. Bei Syslog prüfst du Host, Port und Protokoll. |
| Indexer konnte nicht gelesen werden (`indexer_unreadable`) | Das Testereignis hat den Bestätigungspunkt erreicht. Teste Adresse, TLS und Anmeldung des Indexers. Prüfe Leserechte für `wazuh-alerts-*` und den Zustand der Shards. |
| Testereignis nicht gefunden (`not_found`) | Die Suche hat funktioniert, aber den Heartbeat nicht rechtzeitig gefunden. Im Dateimodus prüfst du den Pfad und die Registrierung des Agenten. Bei Syslog prüfst du den Manager-Eingang und die erlaubten Absender. Prüfe in allen Modi die Regeln, die Alert-Weiterleitung zum Indexer, die Alert-Schwelle und die Uhren. |
| Ereignisse kommen in Wazuh an (`found`) | Der Heartbeat ist im Alert-Index angekommen. Die angezeigte Zeit umfasst Warteschlange, Zustellung und Suche. |

Wenn andere NeoDesk-Alerts vorliegen, der Heartbeat aber fehlt, prüfe die geladene Heartbeat-Regel. Setze `log_alert_level` auf höchstens 3 und achte darauf, dass die Uhren weniger als fünf Minuten voneinander abweichen. Andere aktuelle NeoDesk-Alerts können von einem anderen Ziel stammen.

## Dashboards installieren {#install-the-dashboards}

Importiere die Dashboards, sobald die Ankunftsprüfung **Ereignisse kommen in Wazuh an** zeigt. Bis das erste NeoDesk-Ereignis in Wazuh angekommen ist, zeigen die Diagramme und Tabellen, die auf den Feldern jedes Ereignisses aufbauen, „Could not locate that index-pattern-field“ statt **No results found**. Das Importskript weist darauf hin, wenn es kein NeoDesk-Feld findet. Die Panels funktionieren, sobald ein Ereignis angekommen ist und jemand die Wazuh-App geöffnet hat.

Öffne in Wazuh **Dashboard Management › Saved objects › Import** und wähle `dashboards/neodesk-dashboards.ndjson`. Erlaube beim Update das Überschreiben. Alternativ startest du das Importskript mit einem Benutzer, der gespeicherte Objekte schreiben kann. Mit `--tenant <tenant>` wählst du einen Mandanten. Mit `--cacert` gibst du die private CA des Dashboards an. Mit demselben Befehl und `--remove` entfernst du die fünf Dashboards samt ihren Panels.

Setze für `<dashboard-address>` Host und Port des Dashboards ein, für `<dashboard-user>` den Benutzer zum Schreiben gespeicherter Objekte und für `<password-file>` die Datei mit seinem Passwort.

```bash
bash dashboards/import.sh --url 'https://<dashboard-address>' --user '<dashboard-user>' \
  --password-file '<password-file>'
```

Öffne die Wazuh-Startseite im Zielmandanten, um das Standard-Indexmuster anzulegen. Die Dashboards verwenden das Muster mit der ID `wazuh-alerts-*`. Danach zeigen Panels für Ereignisse, die Wazuh noch nicht erhalten hat, **No results found**, bis das erste solche Ereignis ankommt. Die Tabellen zeigen Konsolenlinks als Text. Für anklickbare Links in Discover verwendest du die Option `--link-format` des Importskripts oder setzt das Format von `data.neodesk.link` auf **Url**, den Typ auf **Link** und die URL-Vorlage auf `{{rawValue}}`.

In den Wertelisten und den „Latest“-Tabellen kannst du nicht per Klick auf einen Wert filtern, nicht nach einer Spalte sortieren und nichts als CSV herunterladen. Ihre **Alert time** steht in der Zeitzone des Browsers, nicht in der aus den erweiterten Einstellungen des Dashboards. Discover bietet all das für dieselben Alerts.

## Was in Wazuh ankommt {#what-arrives-in-wazuh}

NeoDesk Desktop, der Companion und NeoDesk Headless können ihre eigenen Ereignisse auch in eine Datei schreiben, die der Wazuh-Agent des Geräts liest, mit eigenen Regeln: siehe [Audit-Datei des Geräts](/docs/operations/device-audit-file).

Jedes Ereignis besteht aus einem JSON-Objekt. Der äußere Wert `integration` wählt die Regeln für NeoDesk-Ereignisse aus. Bei Datei und API verarbeitet der JSON-Decoder von Wazuh das Ereignis. Bei Syslog prüft der Decoder des Pakets zuerst den Programmnamen `neodesk` und liest dann das JSON. Die JSON-Zeile bleibt vor der Übertragung unter 60 kB. NeoDesk kann Text kürzen oder Felder auslassen, um unter diesem Limit zu bleiben. Im Beispiel steht `<console-address>` für den öffentlichen Hostnamen der NeoDesk-Konsole.

```json
{
  "integration": "neodesk",
  "neodesk": {
    "schema": 1,
    "event": {
      "id": "0193a5b0-7e1c-7000-8000-000000000064",
      "type": "session.ended",
      "category": "session",
      "action": "session_ended",
      "outcome": "success",
      "severity": "info",
      "time": "2026-12-05T10:36:00.123Z",
      "origin": "server",
      "source": "neodesk",
      "subject": "Remote session ended"
    },
    "server": {
      "instance": "f209fa43-bdf4-4fa2-850a-dc118bf1790a",
      "url": "https://<console-address>"
    },
    "device": { "id": "123456789", "name": "Office PC" },
    "session": { "kind": "remote", "duration_s": 1260 }
  }
}
```

### Felder {#fields}

Die decodierten Felder stehen im Alert unter `data.neodesk`. Optionale Felder sind vorhanden, wenn NeoDesk ihren Wert kennt und das Ziel die Weitergabe erlaubt. Ein Stern in der Ereignisspalte steht für alle Typen mit diesem Präfix. Geräte- und Organisationsfelder stehen nur in Ereignissen, deren Quelle ein Gerät oder eine Organisation angibt.

Wazuh 4.x decodiert Zeichenketten und JSON-Zahlen als Text. Das übliche Index-Mapping speichert sie als `keyword`. Aus der Ganzzahl 1260 wird zum Beispiel `"1260"`. Ein Wert über 2147483647 kann einen Dezimalpunkt und sechs Nachkommastellen erhalten, etwa `"3221225477.000000"`. Verwende für exakte Abfragen den gespeicherten Text. NeoDesk liefert für diese Felder kein Index-Mapping mit.

<!-- wazuh-fields -->

### Regeln, Stufen und Tags {#rules-levels-and-tags}

Die IDs verwenden die Standardbasis. Regeln der Stufe 0 leiten Ereignisse an weitere Regeln weiter. Stufe 3 erfasst Routinevorgänge. Stufe 4 erfasst einige Fehler und Änderungen an der Überwachung. Die Stufen 5 bis 8 decken Zugriffs- und Administrationsänderungen ab. Die Stufen 10 und 11 erfassen verdächtige Vorgänge wie wiederholt fehlgeschlagene Anmeldungen. Mit der Standardschwelle 3 legt Wazuh ab dieser Stufe Alerts an.

Zum Filtern gibt es die Gruppe `neodesk` sowie Gruppen für Kategorien oder Anmeldeergebnisse. Compliance-Tags stehen in Feldern wie `rule.pci_dss` und `rule.gdpr`. Ein Tag ordnet das Ereignis einer Kontrollanforderung zu. Einige Regeln tragen außerdem Technik-IDs von MITRE ATT&CK.

Die Regeln für `audit.entry` (117069) und die Anmeldetypen (117070 bis 117075) erfassen auch Aktionen ohne eigene Regel. Die Tabelle zeigt Treffer für einzelne Ereignisse, einschließlich der Regeln für isolierte Tests. Ein Webhook-Test geht an seinen eigenen Webhook, und der Wazuh-Test verwendet das Heartbeat-Ereignis.

Findet die Prüfung eine Unterbrechung der Hash-Kette des Audit-Protokolls, meldet `audit_chain_broken` auf Stufe 10 die Sequenznummer, an der die Prüfung fehlschlug. Ist die Kette intakt, schreibt die Prüfung `audit_verified`. Der Sicherungsplan schreibt `backup_created` bei automatischen und manuell gestarteten Läufen. Beim Herunterladen einer vollständigen Sicherung oder einer Momentaufnahme der Einstellungen wird `backup_downloaded` auf Stufe 5 geschrieben. Bestehende Audit-Einträge behalten ihre ursprüngliche Aktion. In den Details siehst du, wie eine frühere Prüfung ausging oder wie die Sicherung erstellt wurde.

<details>
<summary>Regeltabelle für Ereignisse und Audit-Aktionen zeigen</summary>

<!-- wazuh-rules -->

</details>

### Korrelationsregeln {#correlation-rules}

Diese Regeln können den Alert für das Einzelereignis ersetzen. Wazuh prüft zuerst die Unterregel mit der höheren Stufe. Bei Gleichstand entscheidet die Ladereihenfolge. Der Manager hält frühere Ereignisse im Arbeitsspeicher. Bei einem Neustart gehen sie verloren. Treffen viele Ereignisse auf einmal ein, kann der Manager sie in einer anderen Reihenfolge verarbeiten. Er zählt pro Wazuh-Agent und NeoDesk-Installation. Das aktuelle Ereignis zählt mit. Das Zeitfenster ist in Sekunden angegeben.

Mit `neodesk_correlation` kannst du diese Alerts in deinen eigenen Wazuh-Regeln und Dashboards auswählen. Der Basiswert der Regel-IDs spielt dabei keine Rolle. Die mitgelieferten Dashboards gleichen auch die ursprünglichen Beschreibungen ab, damit Alerts sichtbar bleiben, die vor Einführung der Gruppe indexiert wurden.

<!-- wazuh-correlation -->

Wenn du eine Schwelle ändern willst, kopiere die Regel aus `0012-neodesk_correlation.xml` in eine später geladene lokale Datei. Ergänze `overwrite="yes"` und ändere je nach Regel `frequency`, `timeframe`, `time` oder `weekday`. Behalte dieselbe ID. Wazuh übernimmt die ursprünglichen Selektoren für übergeordnete Regeln und gezählte Ereignisse. Setze zum Beispiel bei Regel 117900 `frequency="8" timeframe="600"` für acht Fehlversuche in zehn Minuten. Zum Abschalten überschreibst du die Regel mit einer zusätzlichen Feldbedingung, die NeoDesk-Ereignisse nicht erfüllen.

```xml
<field name="integration" type="pcre2">^off\z</field>
```

Um alle Korrelationsregeln abzuschalten, füge diese Zeile in `<ruleset>` in `ossec.conf` ein. Lade danach die Regeln neu oder starte den Manager neu.

```xml
<rule_exclude>0012-neodesk_correlation.xml</rule_exclude>
```

### Dashboards {#dashboards}

Öffne die Dashboards unter **Dashboard Management › Dashboards**. Die Zeitauswahl verwendet den Alert-Zeitstempel von Wazuh. Die Dashboard-Beschriftungen sind auf Englisch. Wenn mehrere NeoDesk-Installationen ihre Ereignisse an Wazuh senden, kannst du die Übersicht unter **Alerts by installation** nach Installations-ID filtern. Die Tabelle mit den letzten Sitzungen zeigt die Sitzungsdauer in Sekunden. Die Sicherheits-Panels zählen Alert-Datensätze. Einzelne Datensätze können mehrere Vorkommnisse zusammenfassen oder zeigen, wie viele Ereignisse ein Limit ausgelassen hat.

| Dashboard | Was es zeigt |
|---|---|
| NeoDesk overview | Ereignisse nach Kategorie, Alert-Stufen absteigend, Korrelationsalerts nach Regel und Zeit, aktuelle Korrelationsalerts mit Konsolenlinks, Alert-Anzahlen je Installation, häufigste Regeln, Geräte und Konten sowie letzte Ereignisse |
| NeoDesk remote sessions | Sitzungsstarts, Ablehnungen, Dateiübertragungen, Alarme und letzte Aktivitäten |
| NeoDesk sign-ins and accounts | Erfolgreiche und fehlgeschlagene Anmeldungen, Brute-Force-Alerts, Fehlversuche nach Adresse und Konto, Sperren, zweite Faktoren sowie Konto- und Rollenänderungen |
| NeoDesk administration and fleet | Audit-Vorgänge, Zugriffsänderungen, Sicherungen, Aufzeichnungen, Starts von Fleet-Aufgaben und Laufstatus |
| NeoDesk security events | Sicherheitsmeldungen nach Typ, Grund und Adresse, Relay-Meldungen, abgelehnte Geräte-Token, wartende Beitrittsanfragen und Zusammenfassungen ausgelassener Ereignisse |

![NeoDesk-Übersicht mit Beispielereignissen im Zeitverlauf nach Kategorie, Alerts nach Stufe absteigend und Alerts je Installations-ID](shot:wazuh-dashboard-overview)

![Erfolgreiche und fehlgeschlagene Anmeldungen, Brute-Force-Alerts im Zeitverlauf und letzte Alerts mit Regelbeschreibungen und Konsolenlinks](shot:wazuh-dashboard-sign-ins-and-accounts)

![NeoDesk-Sicherheits-Dashboard mit Beispielmeldungen nach Zeit, Typ und Grund](shot:wazuh-dashboard-security-events)

## Grenzen {#limits}

- Bei der Zustellung per Datei bestätigt NeoDesk das Schreiben und Synchronisieren auf den Datenträger. Ein Agent, der während der Rotation ausfällt, verpasst ungelesene Zeilen in der rotierten Datei. NeoDesk rotiert bei rund 52 MB, behält fünf rotierte Dateien und wartet fünf Minuten zwischen Rotationen. Erreicht die Datei währenddessen rund 210 MB, pausiert NeoDesk das Schreiben.
- Der Syslog-Eingang von Wazuh verwendet unverschlüsseltes TCP oder UDP. Ein erfolgreicher Schreibvorgang am Socket bestätigt den Empfang beim Manager nicht.
- Die API-Zustellung beginnt mit 20 Ereignisanfragen pro Minute und erlaubt höchstens 30. Das wirksame Limit lässt fünf Anfragen pro Minute vom Verbindungsbudget für andere Vorgänge frei. Bei einem Verbindungsbudget von höchstens fünf sendet der API-Modus keine Ereignisse.
- Zählregeln vergleichen `neodesk.server.instance`, die UUID der NeoDesk-Installation. Sie steht in der Datenbank und gilt für alle Cluster-Knoten. Eine parallel wiederhergestellte Kopie hat dieselbe ID. Sende die Ereignisse der Kopie an einen anderen Manager, wenn du getrennte Zähler brauchst.
- Regel 117907 vergleicht auch die öffentliche Konsolenadresse. Konfiguriere auf allen NeoDesk-Knoten dieselbe öffentliche Adresse, damit das Feld vorhanden und einheitlich ist.

## Metriken {#metrics}

NeoDesk stellt diese Metriken zusammen mit den anderen [Prometheus-Metriken](/docs/operations/monitoring) bereit.

| Metrik | Was sie misst |
|---|---|
| `neodesk_wazuh_events_total` | Zustellversuche nach Verbindung, Modus und Ergebnis. Mögliche Ergebnisse sind delivered, retry, failed und skipped. |
| `neodesk_wazuh_event_lag_seconds` | Alter des letzten Ereignisses zum Zeitpunkt seiner Zustellbestätigung, nach Verbindung und Modus. |
| `neodesk_wazuh_events_waiting` | Anzahl ausstehender Zustellungen pro Verbindung. |
| `neodesk_wazuh_oldest_waiting_seconds` | Alter der ältesten wartenden Zustellung pro Verbindung, bei leerer Warteschlange null. |
| `neodesk_wazuh_encode_check_failures_total` | Anzahl erzeugter Zeilen, die die Prüfung gegen den Feldkatalog nicht bestanden haben. |
| `neodesk_wazuh_loopback_state` | Letztes Heartbeat-Ergebnis nach Verbindung und Status. |
| `neodesk_wazuh_loopback_delay_seconds` | Laufzeit des letzten im Index gefundenen Heartbeats, pro Verbindung. |
| `neodesk_wazuh_requests_total` | Anfragen nach Verbindung, Endpunkt und Ergebnis. |
| `neodesk_wazuh_rate_limited_total` | HTTP-429-Antworten pro Verbindung. |
| `neodesk_wazuh_budget_wait_seconds_total` | Gesamte Wartezeit von Anfragen auf das Verbindungsbudget. |
| `neodesk_wazuh_budget_waiting_requests` | Anfragen, die gerade auf das Verbindungsbudget warten. |
| `neodesk_wazuh_agents` | Agenten, die NeoDesk führt, nach Verbindung und Zustand. |
| `neodesk_wazuh_agent_links` | Mit einem Gerät verknüpfte Agenten, nach Verbindung und Art der Verknüpfung. |
| `neodesk_wazuh_link_suggestions_open` | Verknüpfungsvorschläge, die auf eine Person warten, je Verbindung. |
| `neodesk_wazuh_agent_sync_duration_seconds`, `neodesk_wazuh_agent_sync_failures_total`, `neodesk_wazuh_agent_sync_last_success_timestamp_seconds` | Wie lange die letzte Agenten-Synchronisierung dauerte, wie viele fehlschlugen und wann die letzte ohne Fehler endete. |
| `neodesk_wazuh_alerts_imported_total` | Alarme, die NeoDesk gelesen und gespeichert hat, je Verbindung. |
| `neodesk_wazuh_alerts_collapsed_total`, `neodesk_wazuh_alerts_late_total`, `neodesk_wazuh_alerts_about_neodesk_total` | Alarme, die in die Zeile eines wiederholten Alarms kamen, die das erneute Lesen spät fand, und die NeoDesks eigene Ereignisse betreffen. |
| `neodesk_wazuh_alerts_skipped_total` | Übergangene Alarme nach Grund: unlesbar, von einem Agenten, den die Verbindung einer Organisation nicht hat, oder mit einem Zeitstempel in der Zukunft. |
| `neodesk_wazuh_alert_lag_seconds`, `neodesk_wazuh_alert_reread_lag_seconds` | Zeit, seit der Alarm-Import zuletzt alles gelesen hat, und wie lange das laufende erneute Lesen schon dauert. |
| `neodesk_wazuh_alert_reader_state` | 1 beim Zustand, in dem der Alarmleser einer Verbindung ist, etwa aktuell, im Rückstand oder angehalten, sonst 0. |
| `neodesk_wazuh_alert_poll_errors_total` | Lesevorgänge für Alarme, die mit einem Fehler endeten. |
| `neodesk_wazuh_state_devices`, `neodesk_wazuh_state_lag_seconds`, `neodesk_wazuh_state_sync_errors_total` | Geräte mit Gerätedaten, das Alter der ältesten und die fehlgeschlagenen Lesevorgänge, nach Verbindung und Art. |
| `neodesk_wazuh_vulnerability_findings` | Schwachstellenfunde nach Verbindung und Schweregrad. |
| `neodesk_wazuh_pack_runs_total` | Läufe des Paket-Installers nach Vorgang und Ergebnis. |
