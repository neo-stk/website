---
title: MeshAgent-Geräte
description: Computer mit dem Agenten von MeshCentral an den Server anbinden, genehmigen und ihr Terminal, ihre Dateien, Port-Relays und Energiebefehle nutzen.
order: 12
---

NeoDesk spricht das Protokoll von MeshAgent, dem Agenten von MeshCentral. Ein Computer mit dem unveränderten MeshAgent verbindet sich mit dem Server und erscheint in [der Geräteliste](/docs/console/devices) als Mesh-Agent, neben den RustDesk-Clients. Du öffnest seinen Bildschirm in [NeoDesk Viewer](/docs/console/remote-in-browser), der im Browser läuft, und bekommst ein Terminal, einen Dateibrowser, Port-Relays und Energiebefehle. Der Filter **Mesh-Agenten** in der Geräteliste zeigt nur diese Geräte.

## Die MeshCentral-Schicht {#the-meshcentral-layer}

Die Schicht ist eingeschaltet, außer der Server startet mit `MESH_ENABLED=N`, siehe [Konfiguration](/docs/operations/configuration). Ihre Einstellungen liegen unter **Einstellungen**, **Integrationen und E-Mail**, **MeshCentral**, im Abschnitt **MeshCentral-Kompatibilität**, für Konten, die Servereinstellungen ändern dürfen. Der Abschnitt zeigt:

| Zeile | Was sie zeigt |
|---|---|
| **MeshCentral-Schicht** | **Aktiviert**, solange die Schicht läuft |
| **Jetzt verbundene Agenten** | Wie viele Agenten online sind |
| **Server-ID** | Die ID des Agenten-Zertifikats, die jede .msh-Datei nennt |
| **Agenten-Zertifikat** | Ob die Datei `mesh_agent_server.pem` existiert und seit wann |

![Der Tab MeshCentral mit eingeschalteter Schicht, der Server-ID, der Standard-Mesh-Gruppe und dem Download der .msh-Datei](shot:settings-meshcentral)

Agenten verbinden sich über HTTPS mit der eigenen Adresse der Konsole, unter `/agent.ashx`. Die Konsole reicht `/agent.ashx`, `/meshrelay.ashx` und `/control.ashx` an die Schicht weiter, die im selben Programm läuft. Die Konsole muss deshalb unter der Adresse, die die Agenten nutzen, über HTTPS erreichbar sein: entweder hinter einem [Reverse Proxy mit TLS](/docs/operations/reverse-proxy-tls), der WebSocket-Upgrades durchreicht, oder mit dem [eigenen HTTPS der Konsole](/docs/operations/reverse-proxy-tls#https-without-a-proxy).

## Den Agenten auf einem Gerät installieren {#install-the-agent-on-a-device}

1. Öffne in **MeshCentral-Kompatibilität** den Punkt **MeshAgent auf einem Gerät installieren**.
2. Gib unter **Name in der .msh-Datei** den Namen ein, den MeshAgent für den Server anzeigt, und klicke auf **MeshAgent .msh herunterladen**. Diese Datei gilt für die Gruppe mit der ID `default`. Für eine andere Gruppe nimm **.msh-Datei herunterladen** in der Zeile dieser Gruppe unter **Mesh-Gruppen**.
3. Öffne die Datei, `meshagents.msh`, in einem Texteditor und prüfe die Zeile `MeshServer=`. Sie nennt die öffentliche Adresse der Konsole (`PANEL_PUBLIC_URL` oder `PANEL_PUBLIC_HOST`) oder, wenn keine von beiden gesetzt ist, die Adresse, unter der du die Konsole geöffnet hast. Die Zeile muss aus `wss://`, der Adresse, unter der die Agenten die Konsole über HTTPS erreichen (mit dem Port, wenn er nicht 443 ist), und `/agent.ashx` bestehen, zum Beispiel `MeshServer=wss://desk.example.com/agent.ashx`. Korrigiere die Zeile, wenn sie eine andere Adresse zeigt, etwa `127.0.0.1`.
4. Installiere den unveränderten MeshAgent zusammen mit der .msh-Datei auf dem Gerät.
5. Der Agent bittet um Aufnahme und wartet unter [Warten auf Beitritt](/docs/console/enrollment), wo in **Eingegangen über** der Eintrag **Mesh-Agent** steht. Genehmige ihn. Der Agent kommt bei seiner nächsten Verbindung herein und erscheint als online.

Jeder neue Agent wartet auf eine Genehmigung, unabhängig vom Beitrittsmodus. Solange 500 Anfragen warten, nimmt der Server keine neuen von Agenten an. Ein abgelehnter, gesperrter oder gelöschter Agent wird abgewiesen, ebenso ein Agent, dessen .msh-Datei zu keiner Gruppe gehört; das Log zeigt dann `[mesh] agent from <address> refused: unknown mesh id`.

## Mesh-Gruppen {#mesh-groups}

**Mesh-Gruppen** listet die Gruppen mit **Name**, **Gruppen-ID** und **MeshID**. Jede Gruppe hat ihre eigene .msh-Datei, und ein Gerät, das mit der Datei einer Gruppe installiert wird, tritt dieser Gruppe bei. **Gruppe hinzufügen** fragt nach einer Gruppen-ID, also einem kurzen Namen ohne Leerzeichen, der sich später nicht ändern lässt, und nach einem Anzeigenamen. Das Zeilenmenü enthält **.msh-Datei herunterladen**, **Bearbeiten** und **Entfernen**.

::: warning
Der Server lässt einen Agenten nur herein, solange die Gruppe seiner .msh-Datei existiert. Entfernst du eine Gruppe, sperrst du damit auch die Agenten aus, die mit der Datei dieser Gruppe installiert wurden, und zwar bei ihrer nächsten Verbindung.
:::

### Die Person am Computer fragen {#ask-the-person-at-the-computer}

Die Computer einer Gruppe können die Person dort fragen, bevor sich eine Sitzung öffnet. Klicke im Zeilenmenü der Gruppe auf **Bearbeiten** und schalte **Person am Computer fragen** ein. Der Schalter ist zunächst aus und gilt für jede Sitzung: Desktop, Terminal, Dateien und die TCP- und UDP-Port-Relays.

Die Frage nennt das Konto, das die Sitzung öffnet, oder sagt, dass es jemand mit einem Gastlink ist, und was geöffnet werden soll. Sie erscheint in der Standardsprache der Konsole. Nur ein Ja innerhalb von 30 Sekunden öffnet die Sitzung. Sonst öffnet sich nichts, und die Konsole sagt, warum: Die Person hat abgelehnt, niemand hat rechtzeitig geantwortet, am Computer ist niemand angemeldet, oder der Computer konnte die Frage nicht anzeigen. Linux zeigt sie mit `zenity`, `kdialog` oder `xmessage`, eines davon muss also installiert sein.

- Ein Ja zum Desktop gibt die Maus ab und damit auch die Antwort auf spätere Fragen.
- **Befehl ausführen** und die Energiebefehle fragen nicht. Wer das Terminal eines Geräts benutzen darf, kann dort auch ohne Frage Befehle ausführen.
- Der Agent braucht für die Frage den Teil von NeoDesk, den ihm der Server beim Verbinden schickt. Zu einem Agenten, der ihn nicht ausführt, öffnet der Server keine Sitzung, solange der Schalter an ist. Starte den MeshAgent auf diesem Computer neu. Hilft das nicht, installiere ihn mit der .msh-Datei seiner Gruppe noch einmal.

Das [Audit-Protokoll](/docs/console/activity) sagt für jede Sitzung, ob die Person gefragt wurde und was sie geantwortet hat. Es hat auch einen Eintrag, wenn jemand den Schalter ein- oder ausschaltet oder ein Gerät zwischen einer Gruppe, die fragt, und einer, die nicht fragt, verschiebt.

## Zertifikate {#certificates}

Am Agenten-Zertifikat, `mesh_agent_server.pem` (`MESH_AGENT_CERT_FILE` nennt eine andere Datei), erkennen die Agenten den Server: Seine ID steht in der Zeile `ServerID=` jeder .msh-Datei. Nimm es in deine [Backups](/docs/operations/backup) auf.

MeshAgent meldet außerdem das TLS-Zertifikat, das er unter der Adresse aus `MeshServer` gesehen hat. Hat der Server ein Zertifikat für diesen Vergleich, lehnt er einen Agenten ab, der ein anderes gesehen hat, und das Log zeigt `[mesh] agent web cert hash mismatch from <address>`. Der Server nimmt das Zertifikat aus `MESH_WEB_CERT_FILE`, sonst sein eigenes TLS-Zertifikat (`TLS_CERT` oder `-tls-cert` der Installer). Fehlt beides, vergleicht er nicht.

Hinter einem Reverse Proxy sehen die Agenten das Zertifikat des Proxys. Setze `MESH_WEB_CERT_FILE` auf diese Zertifikatsdatei, zum Beispiel die `fullchain.pem`, die certbot erzeugt hat, damit der Server mit dem richtigen Zertifikat vergleicht. Der Server liest die Datei beim Start, starte ihn deshalb neu, nachdem das Zertifikat erneuert wurde.

## Ein MeshAgent-Gerät nutzen {#using-a-meshagent-device}

Solange der Agent online ist, bieten das Zeilenmenü und der Tab **Aktionen** im [Seitenbereich des Geräts](/docs/console/device-details) diese Werkzeuge, jeweils für Konten mit der passenden Berechtigung:

| Werkzeug | Was es tut |
|---|---|
| **Web-Remote** | Öffnet den Bildschirm des Geräts im Viewer |
| **Terminal** | Eine Shell auf dem Gerät in einem Seitenbereich. Escape geht an die Shell, Shift+Escape schließt das Terminal, und das Schließen beendet die Verbindung |
| **Dateibrowser** | Öffnet die Dateien des Geräts in der Dateiübertragung des Viewers, in einem neuen Tab |
| **Befehl ausführen** | Schickt einen Befehl an den Agenten, mit **In Shell ausführen**, um ihn in einer Shell laufen zu lassen. Die Konsole meldet, wann der Agent ihn angenommen hat; die Ausgabe zeigt sie nicht |
| **Mit einem RustDesk- oder CDAP-Gerät auf demselben Rechner verknüpfen** | Verknüpft den Agenten mit dem RustDesk- oder CDAP-Gerät auf demselben Computer, über dessen ID. Lass die ID leer, um die Verknüpfung zu lösen |
| **Gast-Desktop-Link** | Ein Link nur zum Ansehen des Bildschirms, für jemanden ohne Konto in der Konsole, gültig für 15 bis 1440 Minuten, standardmäßig 120. Braucht **Mit Geräten verbinden** und **Gastzugangslinks erstellen**; steht in derselben Liste wie andere [Gastzugriff-Links](/docs/console/device-details#guest-access-links) und lässt sich dort zurücknehmen |
| **TCP-Port-Relay**, **UDP-Port-Relay** | Öffnet vom Agenten aus eine Verbindung zu einem Host und Port aus Sicht des Geräts (`127.0.0.1` ist das Gerät selbst), zeigt, was zurückkommt, und sendet Text, den du eintippst. Das Schließen des Bereichs beendet die Verbindung |
| **Aufwecken**, **Schlafen**, **Neustart**, **Ausschalten** | Energiebefehle, jeweils nach einer Bestätigung |

Ist der Agent offline, bleibt nur **Aufwecken**. Dann geht ein Wake-on-LAN-Paket als Broadcast hinaus, an den Netzwerkadapter, den der Agent früher gemeldet hat, oder, falls es keinen gibt, an den des verknüpften Geräts. Steht das Gerät an einem [Standort](/docs/operations/sites-and-relay-nodes#wake-on-lan-at-a-site), dessen Relay-Knoten online ist, sendet der Knoten es in das Netzwerk des Standorts. Sonst sendet es der Server in sein eigenes Netzwerk, und es erreicht das Gerät nur, wenn Server und Gerät im selben lokalen Netzwerk sind. Die Konsole zeigt, wer von beiden es gesendet hat.

Im Viewer schaltet **Sitzung aufzeichnen** unter **Einstellungen** in einer MeshAgent-Sitzung die Aufzeichnung auf dem Server ein oder aus, und die Sitzung verbindet sich neu. Die Aufnahmen stehen unter **Aufgezeichnete Sitzungen** in **MeshCentral-Kompatibilität**, mit **Herunterladen** für Konten, die sich mit Geräten verbinden dürfen. Der Server legt sie als `.mcrec`-Dateien in einem Ordner `mesh-recordings` neben seiner Datenbankdatei ab.

Welche Rolle das Terminal, die Dateien und die Energiebefehle bekommt, steht in [Was jede Rolle darf](/docs/people/users-and-roles#what-each-role-can-do).

### Was funktioniert, und ab welcher Version {alias=was-heute-funktioniert}

Diese Werkzeuge brauchen NeoDesk-Server 4.3.2 oder neuer. Davor hat sich ein MeshAgent zwar verbunden und war online, ließ sich aber nicht steuern: Befehl ausführen, Terminal, Dateibrowser, Remote-Desktop, Energiebefehle und Portweiterleitungen taten nichts.

Mit dem unveränderten MeshAgent, den MeshCentral ausliefert, funktioniert unter Linux und unter Windows alles: der Remote-Desktop (**Web-Fernzugriff** und der Gastlink zum Bildschirm), **Befehl ausführen**, das Terminal, der Dateibrowser, die Energiebefehle und die TCP- und UDP-Portweiterleitungen.

Das Terminal unter Windows braucht Windows 10 1809 oder Windows Server 2019 oder neuer, weil es die Windows-Pseudokonsole (ConPTY) öffnet. Unter älteren Windows-Versionen funktionieren die anderen Werkzeuge weiter, das Terminal nicht.
