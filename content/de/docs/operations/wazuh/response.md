---
title: Reaktionen
description: Beende Sitzungen, sperre, sende Nachrichten oder isoliere ein Gerät von Hand oder per Regel und Workflow, nutze Wazuhs aktive Reaktion, sperre Adressen.
order: 4
icon: receipt_long
related: /docs/operations/wazuh/device-data, /docs/console/alerts-and-automation, /docs/console/fleet-tasks
---

NeoDesk kann an einem Gerät eingreifen, wenn etwas nicht stimmt: seine Sitzungen beenden, neue ablehnen, es sperren, seinem Benutzer eine Nachricht zeigen oder es vom Netzwerk trennen. Eine Person macht das im Seitenbereich des Geräts, und Alarmregeln und Workflows können es selbst tun, in Grenzen, die du festlegst. Die Reaktionen funktionieren auch ohne Wazuh; mit Wazuh kann eine Regel vom Typ Wazuh-Alarm oder ein Workflow sie starten, und NeoDesk kann Wazuhs eigene aktive Reaktion auf dem Agenten des Geräts ausführen.

## Berechtigungen {#permissions}

| Berechtigung | Erlaubt |
|---|---|
| **Sitzungen beenden, Geräte sperren und Nachrichten senden** (`device.respond`) | Sitzungen beenden, neue Sitzungen sperren und zulassen, den Bildschirm sperren, eine Nachricht senden |
| **Geräte vom Netzwerk isolieren** (`device.isolate`) | Isolieren und Aufheben, Wazuhs aktive Reaktion, das Einschalten der automatischen Isolierung und der Adresssperre |

Beide wirken nur auf Geräte, die das Konto verwalten darf. Operatoren haben keine von beiden von Anfang an.

## Von Hand an einem Gerät eingreifen {#act-on-a-device-by-hand}

Der Tab **Aktionen** im Seitenbereich eines Geräts hat einen Abschnitt **Reaktion**. Jede Aktion fragt vorher nach und sagt, was sie tut.

![Der Abschnitt Reaktion eines Geräts, dessen neue Sitzungen der Server sperrt: wer es wann gesperrt hat, dass nur der Server die Sperre durchsetzt, die Aktionen, welche davon die App des Geräts nicht kann, und die letzten Aktionen](https://img.rath.li/neodeskapp/website/docs-wazuh/response-light-42511ecc.png "1022x656")

| Aktion | Was passiert |
|---|---|
| **Sitzungen beenden** | Jede eingehende Sitzung auf dem Gerät endet: Fernsteuerung, Dateiübertragung, Terminal. |
| **Neue Sitzungen sperren** | Der Server lehnt jede neue Sitzung zum Gerät ab: über den ID-Server und die Relays, CDAP und Mesh und die Werkzeuge der Konsole für Bildschirm, Eingabe, Zwischenablage, Terminal und Dateien. Laufende Sitzungen bleiben offen. Dienststeuerung, das Beenden eines Prozesses, Fleet-Aufgaben, Skripte und Reaktionen funktionieren weiter, damit sich das Gerät reparieren lässt. RDP-, VNC- und SSH-Verbindungen über die Adresse sind nicht abgedeckt. **Neue Sitzungen zulassen** hebt die Sperre auf. |
| **Bildschirm sperren** | Die Sitzung jedes angemeldeten Benutzers wird gesperrt. Laufende Sitzungen bleiben offen. |
| **Nachricht senden** | Ein Fenster mit dem Namen deiner IT im Titel zeigt deinen Titel und Text und bleibt auf dem Gerät im Vordergrund, bis sein Benutzer es bestätigt. |
| **Vom Netzwerk isolieren** | Das Gerät erreicht nur noch die Adressen, die die Rückfrage aufzählt, bis **Isolierung aufheben** es wieder öffnet. Sie kann nach 4, 8 oder 24 Stunden von selbst enden. |

Wo das Gerät es kann, setzt es die Sperre zusätzlich selbst durch. Wo nicht, lehnt nur der Server Sitzungen ab, und der Abschnitt sagt das. Eine Verbindung über die IP-Adresse läuft nicht über den Server. Eine installierte NeoDesk-App lehnt sie ohnehin ab, gesperrt oder nicht, weil sie sich [nicht verschlüsseln lässt](/docs/development/security-model#sessions-between-devices). RustDesk und ein nicht installiertes NeoDesk Desktop nehmen sie weiter an.

### Was die Isolierung offen lässt {#what-isolation-keeps-open}

Ein isoliertes Gerät erreicht weiterhin:

- die API, den ID-Server und die Relays dieses Servers, und die Server, die in der App des Geräts eingestellt sind
- die Manager eines Wazuh-Agenten, den NeoDesk installiert oder übernommen hat, auf den Ports, die der Agent nutzt
- die Namensauflösung über die im System eingestellten Resolver, DHCP und Loopback

Alles andere ist gesperrt, und Verbindungen, die vorher offen waren, werden getrennt. Solange es isoliert ist, nimmt das Gerät Sitzungen nur über das Relay an, und NeoDesk Desktop und der Companion zeigen ihrem Benutzer, dass die IT es isoliert hat, mit dem Namen der Organisation und dem Ende.

Das Gerät muss die Isolierung bestätigt bekommen: Erhält es innerhalb von 10 Minuten keine Antwort des Servers, die die Isolierung enthält, nimmt es sie zurück, und der Abschnitt sagt, dass sie zurückgenommen sein kann. Einmal bestätigt, bleibt die Isolierung auch bestehen, wenn der Server nicht erreichbar ist. NeoDesk isoliert nicht, solange es seine eigene öffentliche Adresse nicht kennt. Ein Gerät, auf dem dieser NeoDesk-Server oder ein Wazuh-Manager läuft, wird erst isoliert, nachdem du ein Kästchen angekreuzt hast. Virtuelle Maschinen an einer einfachen Bridge und macvlan- oder ipvlan-Container auf dem Gerät werden nicht isoliert.

Unter Windows nutzt NeoDesk Regeln der Windows-Firewall in der Gruppe „NeoDesk isolation“ und lehnt ab, wenn der Firewall-Dienst nicht läuft oder ein Profil ausgeschaltet ist. Unter Linux nutzt es eine eigene nftables-Tabelle, die beim Start vor dem Netzwerk wieder geladen wird. Auf einem Mac nutzt es eigene Regeln im Paketfilter des Systems (pf) und lehnt ab, wenn Regeln eines anderen Produkts davor kommen; nach einem Neustart gelten sie wieder, sobald der Dienst des Companions läuft, ein paar Sekunden nach dem Netzwerk.

Wird die Firewall während einer Isolierung ausgeschaltet, steht im Abschnitt, dass die Isolierung fehlgeschlagen ist, und warum. Das Gerät versucht es weiter und isoliert sich wieder, sobald die Firewall an ist.

### Der Ausweg auf dem Gerät {#the-way-out-on-the-device}

Ein Administrator des Geräts kann Sperre und Isolierung dort aufheben, etwa wenn das Gerät den Weg zum Server verloren hat:

```bash
neodesk --release-response            # Linux als root, Windows in einer Eingabeaufforderung mit Administratorrechten
sudo "/Applications/NeoDesk Companion.app/Contents/MacOS/NeoDesk Companion" --release-response   # macOS
```

Das Gerät schreibt das in die [Audit-Datei des Geräts](/docs/operations/device-audit-file) und meldet es dem Server, der „Ein Administrator auf dem Gerät hat die Isolierung aufgehoben“ zeigt. Solange eine Sperre oder Isolierung gilt, können die Servereinstellungen des Geräts und **Pause** nur von einem Administrator des Geräts geändert werden, und eine solche Änderung hebt vorher beides auf. Auch das Deinstallieren der App entfernt die Regeln.

### Welches Gerät was kann {#which-device-can-do-what}

| Aktion | Windows | Linux, NeoDesk Headless | [Verwalteter Mac](/docs/console/companion#manage-a-mac) | [Verwalteter Linux-Desktop](/docs/console/fleet-tasks#manage-a-linux-desktop) | Andere NeoDesk Desktops unter Linux und macOS |
|---|---|---|---|---|---|
| Sitzungen beenden | Ja | Ja | Ja | Ja | Ja |
| Neue Sitzungen sperren | Auf dem Gerät und am Server | Auf dem Gerät und am Server | Nur am Server; jede Sitzung kommt über ihn | Nur am Server | Nur am Server |
| Bildschirm sperren | Ja | Ja | Ja | Ja | Unter Linux, für die Person, unter der NeoDesk läuft |
| Nachricht senden | Ja | Nein | Ja | Ja, mit zenity oder kdialog | Ja, unter Linux mit zenity oder kdialog |
| Isolieren | Ja | Ja, mit nftables | Ja | Ja, mit nftables | Nein |

Die App auf dem Gerät braucht eine Version, die die Reaktionen kennt. Der Abschnitt nennt die Aktionen, die ein Gerät nicht kann.

Die Geräteliste markiert gesperrte und isolierte Geräte und hat den Filter **Isoliert**.

## Regeln und Workflows {#rules-and-workflows}

### Automatische Isolierung und ihre Obergrenzen {#automatic-isolation-and-its-caps}

**Warnungen und Automatisierung** unter **Verwalten**, **Automatisierung** hat den Tab **Reaktionen**. Dort stehen die Grenzen für alles, was Regeln und Workflows von selbst an Geräten tun, und ihr Protokoll. Der Tab gehört dem ganzen Server: Nur ein Konto des ganzen Servers sieht und ändert ihn, auch wenn der Admin einer Organisation **Servereinstellungen ändern** hat.

![Der Tab Reaktionen: die automatische Isolierung mit ihren Obergrenzen, die anderen automatischen Aktionen, die Sperre nach fehlgeschlagenen Anmeldungen und das leere Protokoll](shot:responses-tab)

- **Regeln und Workflows dürfen Geräte isolieren** ist aus, bis du es einschaltest. Das Einschalten fragt vorher nach und braucht **Geräte vom Netzwerk isolieren**; zum Ausschalten reicht **Servereinstellungen ändern**. Ein Probelauf einer Isolierung funktioniert auch, solange sie aus ist.
- **Isolierungen pro Stunde**: standardmäßig 50 für die Installation, 10 je Organisation und 5 je Regel oder Workflow. **Aktionen pro Stunde**, für Sitzungen beenden, Sperren, Bildschirm sperren und Nachrichten: 300, 60 und 20. Geräte ohne Organisation zählen zusammen. Eine Obergrenze je Regel kann nicht über der je Organisation liegen und diese nicht über der für die Installation. Eine Obergrenze zu ändern braucht **Geräte vom Netzwerk isolieren**.
- An einer Obergrenze nimmt NeoDesk für den Rest der Stunde keine Aktionen dieser Art mehr an, schreibt einen Audit-Eintrag und löst einen Alarm je Regel oder Workflow und Stunde aus.
- Eine automatische Isolierung oder Sperre endet immer: nach 4 Stunden, wenn die Regel oder der Schritt nichts anderes sagt, nach höchstens 24. Eine automatische Aufhebung beendet nur eine Isolierung, die dieselbe Regel oder derselbe Workflow gesetzt hat.
- Keine automatische Aktion isoliert je den Host dieses NeoDesk-Servers oder eines Wazuh-Managers.

Das Protokoll führt jede automatische Aktion mit Gerät, Regel oder Workflow, Konto und Ergebnis: gesendet, Probelauf, abgelehnt, übersprungen, von der Obergrenze gestoppt, aufgehoben oder vorgeschlagen. Jedes Ergebnis steht auch im Audit-Protokoll.

### Aktionen an einer Regel vom Typ Wazuh-Alarm {#actions-on-a-wazuh-alert-rule}

Eine [Regel vom Typ Wazuh-Alarm](/docs/operations/wazuh/device-data#neodesk-alerts-from-wazuh-alerts) hat einen Abschnitt **Reaktionen** mit bis zu vier Aktionen: **Sitzungen beenden**, **Neue Sitzungen sperren**, **Bildschirm sperren** und **Vom Netzwerk isolieren**. Jede hat einen Schalter **Probelauf**, der festhält, was passieren würde, und nichts sendet; eine Sperre und eine Isolierung enden nach den Stunden, die du einstellst. Die Aktionen gehen an das Gerät des Alarms, einmal je Alarm, wenn die Regel auslöst.

Die Aktionen laufen unter dem Konto, das die Regel zuletzt gespeichert hat, mit dessen Berechtigungen und Gerätebereich im Moment des Auslösens. Wer bei einer Regel mit Aktionen ändert, worauf sie passt, ihre Stufe, Abklingzeit oder Filter, oder sie einschaltet oder fortsetzt, braucht die Berechtigungen der Aktionen; umbenennen oder ausschalten geht ohne. Abklingzeit und Bremse der Regel begrenzen ihre Aktionen, bevor es die Obergrenzen tun. Eine Regel einer Organisationsverbindung zu Wazuh handelt nur auf Geräten, die beim Ausführen in dieser Organisation sind; andere werden übersprungen und protokolliert.

### Workflows {#workflows}

Ein Workflow kann starten, wenn ein Alarm zu einem Gerät ausgelöst wird, und auf diesem Gerät laufen:

- **Alarm ausgelöst**: eine Alarmregel, oder jede Regel ab einem niedrigsten Schweregrad.
- **Wazuh-Alarm**: ein aus Wazuh ausgelöster Alarm, ab einer niedrigsten Wazuh-Stufe, auf Wunsch nur für einige Wazuh-Regelnummern. Alarme von Agenten ohne verknüpftes Gerät starten nichts.

Jeder Start läuft einmal je Alarm. **Läufe pro Gerät und Stunde** ist 3, wenn du nicht 1 bis 20 einstellst, und **Läufe pro Stunde, alle Geräte** ist 30, wenn du nicht 1 bis 500 einstellst; ein Alarm darüber hinaus startet keinen Lauf und steht im Verlauf als begrenzt. Alarme, die NeoDesk über sich selbst auslöst, etwa an einer Obergrenze oder an der Bremse einer Regel, starten nie einen Workflow.

Die Schritte für Reaktionen sind **Sitzungen beenden**, **Neue Sitzungen sperren**, **Bildschirm sperren**, **Vom Netzwerk isolieren**, **Isolierung beenden**, **Nachricht senden** und **Aktive Reaktion von Wazuh**. Jeder wirkt auf die Geräte, die ihn erreichen (in einem Lauf, den ein Alarm gestartet hat, das Gerät des Alarms), oder auf die Geräte, die er nennt, und hat einen Probelauf. Ein Schritt läuft unter dem Konto des Workflows, das die Berechtigung des Schritts beim Speichern und bei jedem Lauf braucht; bei einem API-Token zählen auch dessen eigene Berechtigungen. Ein Gerät, das die Aktion nicht kann, wird übersprungen. Den Rest des Editors beschreibt [Fleet-Aufgaben](/docs/console/fleet-tasks#workflows).

## Wazuhs aktive Reaktion {#wazuhs-active-response}

Konten mit **Geräte vom Netzwerk isolieren** und **Sicherheitsdaten von Geräten sehen** finden **Aktive Reaktion von Wazuh** im Tab **Sicherheit** eines Geräts, für einen Agenten einer Verbindung, die sie nutzen dürfen: einer ihrer Organisationen oder, für ein Konto des ganzen Servers, jeder. Dort stehen die Standardbefehle, die der Manager des Agenten anbietet, mit dem Programm, das jeder ausführt, und dem Feld, das er liest, und einer läuft nach einer Rückfrage, die Befehl und Agent nennt:

| Befehl | Liest |
|---|---|
| `firewall-drop`, `host-deny`, `route-null`, `win_route-null`, `netsh` | Eine Adresse |
| `disable-account` | Einen Kontonamen |
| `restart-wazuh` | Nichts |

Befehle, die eine Installation ihrem Manager selbst hinzugefügt hat, werden nicht angeboten. Die Adresse ist eine einzelne Adresse. NeoDesk lehnt Loopback-, Multicast-, Link-Local- und Broadcast-Adressen ab, und jede Adresse, die das Gerät braucht: die eigenen dieses Servers, seine API, sein ID-Server und seine Relays, die Relay-Knoten, die Hosts jeder Wazuh-Verbindung und die eigenen Adressen des Geräts. Gateway und Resolver des Geräts kennt es nicht, prüfe diese also selbst. Der Kontoname ist ein einfacher Name, und `root` wird abgelehnt.

**Wazuh beendet keinen Befehl, den NeoDesk sendet.** Ein `firewall-drop`, eine Route, eine Host-Sperre oder ein deaktiviertes Konto bleibt, bis jemand es auf dem Gerät rückgängig macht; die Rückfrage sagt das. Deshalb führt der Workflow-Schritt **Aktive Reaktion von Wazuh** nur `restart-wazuh` aus, das nichts zurücklässt. Der Schritt zählt als Isolierung: Er braucht die eingeschaltete automatische Isolierung und zählt gegen ihre Obergrenzen.

Die Wazuh-Rolle der Verbindung braucht `active-response:command`. Einer Verbindung, die vor den Reaktionen eingerichtet wurde, fehlt das: Nutze **Wazuh-Benutzer anlegen** bei der Verbindung noch einmal.

## Reaktionen am Server {#responses-on-the-server}

Zwei der [Korrelationsregeln](/docs/operations/wazuh#correlation-rules) beobachten die eigenen Ereignisse dieses Servers, und NeoDesk kann auf ihre Alarme reagieren. Beide brauchen den eingeschalteten [Alarm-Import](/docs/operations/wazuh/device-data#import-alerts) mit einer niedrigsten Stufe, die sie erreicht, und die Zustellung der Ereignisse im [Dateimodus](/docs/operations/wazuh#file-mode). Sie wirken nur auf Alarme aus der Datei, die NeoDesk geschrieben und der Agent auf seinem eigenen Host gelesen hat, nachdem die [Ankunftsprüfung](/docs/operations/wazuh#check-that-events-arrive) dort ihren Heartbeat gefunden hat. Über die API oder Syslog könnte jeder einen solchen Alarm senden, deshalb wirkt in diesen Modi nichts, und der Schalter sagt warum.

### Eine Adresse nach vielen fehlgeschlagenen Anmeldungen sperren {#ban-an-address-after-many-failed-sign-ins}

Regel 117900 (Stufe 10) löst aus, wenn sich eine Adresse oft vergeblich anmeldet. Ist **Adresse nach vielen fehlgeschlagenen Anmeldungen sperren** im Tab **Reaktionen** eingeschaltet, setzt NeoDesk diese Adresse für 60 Minuten auf die Sperrliste des Servers, oder so lange, wie du zwischen 5 und 10080 einstellst. Das Einschalten fragt vorher nach und braucht **Geräte vom Netzwerk isolieren** und **Servereinstellungen ändern**.

Eine gesperrte Adresse hält jedes Gerät und NeoDesk Desktop dahinter vom Server fern. Anmeldungen an der Konsole sind nicht betroffen. NeoDesk sperrt nie:

- Loopback-, private, Link-Local- und geteilte (CGNAT) Adressen, auch in ihrer NAT64- oder 6to4-Form
- die eigenen Adressen und Endpunkte dieses Servers und seine Relay-Knoten
- die vertrauenswürdigen Proxys des API-Servers und der Konsole
- die Wazuh-Manager

Für eine Adresse, von der sich in den letzten 24 Stunden ein Gerät oder ein angemeldetes NeoDesk Desktop verbunden hat, schlägt NeoDesk eine Sperre im Protokoll nur vor. Eine Sperre endet von selbst; entferne die Adresse von der Sperrliste, um sie früher zu beenden.

### Vorschlag, ein API-Token zu widerrufen {#proposal-to-revoke-an-api-token}

Regel 117902 (Stufe 7) löst aus, wenn ein Konto oder API-Token viele Geräte löscht oder sperrt. War es ein API-Token, schlägt NeoDesk im Protokoll vor, dieses Token zu widerrufen. Widerrufen tut es eine Person, nie NeoDesk.
