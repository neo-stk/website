---
title: Standorte und Relay-Knoten
description: Ein Relay-Knoten in jedem Büro hält die Sitzungen seiner Computer im eigenen Netz, der zentrale Server behält Konten, Geräte und Audit.
order: 2.5
seoTitle: Standorte und Relay-Knoten für Büros und Filialen
---

Ein Standort ist ein Büro, eine Filiale, ein Lager oder jeder andere Ort mit eigenem Netz. Ein Relay-Knoten ist ein kleiner NeoDesk-Server an diesem Standort. Können sich zwei Computer am Standort nicht direkt verbinden, läuft ihre Sitzung über den Relay-Knoten des Standorts statt über das Relay deines zentralen Servers, und der Verkehr der Sitzung bleibt im Netz des Standorts.

Der zentrale Server behält die Kontrolle. Er hält die Konten, Geräte, Richtlinien und das Audit-Log, und er entscheidet für jede Sitzung, welches Relay sie trägt. Ein Relay-Knoten hat keine Datenbank und keine Web-Konsole: Er hält eine Verbindung zum zentralen Server und leitet die Sitzungen weiter, die der zentrale Server ihm schickt. Außerdem sendet er die [Wake-on-LAN-Pakete](#wake-on-lan-at-a-site) für die Computer des Standorts, die der zentrale Server von außerhalb des Standortnetzes nicht erreicht.

![Die Seite Standorte mit vier Standorten, ihren Netzen, Relay-Knoten und Geräten](shot:sites-list)

## Was ein Relay-Knoten tut {#what-a-relay-node-does}

Braucht eine Sitzung ein Relay, sieht der zentrale Server nach, an welchem Standort die beiden Computer sind:

- Beide Computer sind am selben Standort, und der Standort hat einen Relay-Knoten online: Die Sitzung läuft über diesen Knoten. Hat ein Standort mehrere Knoten, nimmt der Server den Knoten mit den wenigsten aktiven Sitzungen.
- Die Computer sind an zwei Standorten derselben Organisation, und beide Standorte haben einen Knoten online: Die Sitzung läuft über beide Knoten, siehe [Standort zu Standort](#site-to-site).
- Alles andere: das zentrale Relay, wie auf einem Server ohne Standorte.

Die Computer versuchen wie bisher zuerst eine direkte Verbindung. Der Relay-Knoten ersetzt das zentrale Relay, nicht die direkte Verbindung.

Ein Standort gehört zu einer Organisation und bedient nur deren Geräte. Auf einem Server ohne Organisationen bedient ein Standort jedes Gerät.

Welches Relay eine Sitzung getragen hat, siehst du im Gerät auf dem Tab **Metriken**. Unter **Verbindungssitzungen** nennt die Spalte **Transport** das Relay unter der Verbindungsart: **Direkt**, **Zentrales Relay**, **LAN-Relay**, den Namen des Knotens oder bei einer Sitzung zwischen zwei Standorten die Namen beider Knoten.

![Verbindungssitzungen eines Geräts: Sitzungen über einen Relay-Knoten und über zwei Knoten zweier Standorte](shot:sites-connection-sessions)

## Voraussetzungen {#requirements}

Ein Relay-Knoten läuft auf:

- Einer Linux-VM oder einem Linux-Server mit systemd und einem 64-Bit-x86-, arm64- oder armv7-Prozessor.
- Einem Raspberry Pi 4 mit 1 GB Arbeitsspeicher, mit dem Linux-Installer oder mit Docker auf einem 64-Bit-System.
- Einem NAS oder einem anderen Rechner mit Docker und Compose 2.24 oder neuer. Das Image gibt es für amd64 und arm64.
- 64-Bit-Windows, als Windows-Dienst.

Der Knoten braucht:

- Eine ausgehende TCP-Verbindung zum zentralen Server auf Port 21123. Einen eingehenden Port vom zentralen Server braucht er nicht.
- Eine Adresse, unter der die Computer des Standorts ihn auf den Ports 21117 und 21119 erreichen.
- Für Computer, die ihn von außerhalb des Standortnetzes erreichen, eine öffentliche Adresse mit einer Portweiterleitung zum Knoten.

Auf dem zentralen Server musst du nichts zusätzlich installieren. Relay-Knoten sind in jeder Installation eingeschaltet, und die Installer öffnen Port 21123. `NODE_CONTROL_PORT=0` in den Einstellungen des Servers schaltet sie aus; die Seite Standorte sagt dann „Relay-Knoten sind auf diesem Server ausgeschaltet (NODE_CONTROL_PORT=0)“.

### Speicherbedarf {#memory-use}

Ein Relay-Knoten braucht wenig Arbeitsspeicher. Diese Werte stammen von linux/amd64, in einem Container mit 1 GB Grenze:

- Im Leerlauf belegt der Knoten 37 bis 40 MB (RSS). Davon sind etwa 12 MB sein eigener Arbeitsspeicher, der Rest ist die eingeblendete Programmdatei.
- Mit 10 weitergeleiteten Sitzungen zu je 4 Mbit/s in jede Richtung bleibt er unter 42 MB, und der Wert bleibt über die Zeit gleich. Bei dieser Last braucht er 8 bis 12 % eines x86-Kerns.

Die CPU-Last auf einem Raspberry Pi wurde nicht gemessen. Das arm64-Build lief nur unter Emulation (qemu), und das ergibt nur eine Obergrenze, keinen genauen Wert. Ein Raspberry Pi 4 mit 1 GB hat für einen Knoten reichlich Luft.

## Ports {#ports}

| Port | Protokoll | Auf | Wer sich verbindet |
|---|---|---|---|
| 21117 | TCP | Relay-Knoten | Die Computer des Standorts: das Relay |
| 21119 | TCP | Relay-Knoten | Die Computer des Standorts, die WebSocket nutzen: das Relay über WebSocket |
| 21125 | TCP (TLS) | Relay-Knoten | Relay-Knoten deiner anderen Standorte, für Sitzungen zwischen zwei Standorten |
| 21123 | TCP (TLS) | Zentraler Server | Relay-Knoten: ihre Steuerverbindung |

Öffne 21117 und 21119 auf dem Knoten zu den Computern des Standorts hin. Hat der Knoten eine öffentliche Adresse, leite beide von dort weiter. Laufen Sitzungen zwischen Standorten, öffne 21125 zu den Relay-Knoten deiner anderen Standorte hin, über dein VPN oder weitergeleitet von der öffentlichen Adresse. Auf dem zentralen Server muss 21123 von jedem Knoten aus erreichbar sein.

Ein Knoten an einem [Standort ohne Internetzugang](#sites-without-internet-access) lauscht außerdem auf 21115, 21116 (TCP und UDP), 21118 und 21121.

Der Knoten liest diese Einstellungen, aus seiner env-Datei, der `.env` der Compose-Datei oder dem Windows-Dienst:

| Einstellung | Standard | Was sie tut |
|---|---|---|
| `NODE_JOIN` | | Der Beitrittsschlüssel aus der Konsole. Der Knoten liest ihn nur beim ersten Start und behält danach seinen Schlüssel und seine Anmeldung. |
| `NODE_LAN_ADDR` | die eigene Adresse des Knotens, Port 21117 | `host:port`, unter dem Computer im Netz des Standorts das Relay erreichen. |
| `NODE_PUBLIC_ADDR` | keine | `host:port`, unter dem Computer außerhalb des Standortnetzes das Relay erreichen, über eine Portweiterleitung. Leer: Nur Computer, die die LAN-Adresse bekommen, nutzen den Knoten. |
| `NODE_WS_LAN_ADDR`, `NODE_WS_PUBLIC_ADDR` | der Port der Adresse oben plus 2 | Wo Computer das Relay über WebSocket erreichen. |
| `NODE_LEG_PORT` | `21125` | Der Port, mit dem sich Relay-Knoten anderer Standorte verbinden. `0` schaltet ihn aus. |
| `NODE_LEG_LAN_ADDR`, `NODE_LEG_PUBLIC_ADDR` | der Host von `NODE_LAN_ADDR` oder `NODE_PUBLIC_ADDR` mit Port 21125 | Wo andere Knoten diesen über ein VPN und aus dem Internet erreichen. `none` für keine. |
| `NODE_FORWARD` | aus | `Y` reicht den ID-Server und die Client-API an den zentralen Server weiter, für einen [Standort ohne Internetzugang](#sites-without-internet-access). |
| `NODE_FORWARD_SIGNAL_PORT` | `21116` | Mit `NODE_FORWARD`: der Port des ID-Servers, TCP und UDP. Der NAT-Typ-Test lauscht einen Port darunter, der ID-Server über WebSocket zwei Ports darüber. |
| `NODE_FORWARD_API_PORT` | `21121` | Mit `NODE_FORWARD`: der Port der Client-API. |
| `NODE_FORWARD_LISTEN` | der Host von `NODE_LAN_ADDR`, wenn er eine IP-Adresse ist, sonst jede Adresse | Mit `NODE_FORWARD`: die Adresse, auf der die weitergeleiteten Ports lauschen. |
| `NODE_WAKE` | an | Mit `N` sendet der Knoten keine [Wake-on-LAN-Pakete](#wake-on-lan-at-a-site). Der zentrale Server sendet sie dann selbst. |
| `NODE_DATA_DIR` | der Datenordner des Servers | Wo der Knoten `node.key`, seine Identität, und `node.json`, seine Anmeldung, ablegt. |

Der zentrale Server liest eine:

| Einstellung | Standard | Was sie tut |
|---|---|---|
| `NODE_CONTROL_PORT` | `21123` | Der Port, mit dem sich Relay-Knoten verbinden. `0` schaltet Relay-Knoten aus. |

## Wie der Standort eines Geräts bestimmt wird {#how-a-devices-site-is-found}

Der zentrale Server geht diese Punkte der Reihe nach durch und nimmt den ersten, der einen Standort ergibt:

1. Die Zuordnung des Geräts selbst.
2. Die Zuordnung des Ordners, in dem das Gerät liegt.
3. Die Adresse, von der sich das Gerät anmeldet. Eine private Adresse passt zu den privaten Netzen des Standorts, eine öffentliche zu seinen öffentlichen Netzen. Das genaueste Netz gewinnt, bei Gleichstand der älteste Standort.
4. Keiner: Das Gerät ist an keinem Standort.

Es zählen nur Standorte der Organisation des Geräts. Private Adressen sind die in 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 100.64.0.0/10 und fc00::/7.

Gemeint ist die Adresse, die der zentrale Server sieht. Computer, die den zentralen Server über den NAT-Router des Standorts erreichen, melden sich alle von der öffentlichen Adresse des Standorts an. Gib dem Standort diese Adresse deshalb als öffentliches Netz. Computer, die den zentralen Server über ein VPN oder im selben Netz erreichen, melden sich von ihrer privaten Adresse an.

Dieselben Adressen entscheiden, welche Adresse des Knotens ein Computer bekommt. Ein Computer in den Netzen des Standorts bekommt die LAN-Adresse des Knotens: einer, der sich von einer privaten Adresse angemeldet hat, oder von einer öffentlichen Adresse in einem öffentlichen Netz des Standorts, etwa dem NAT-Router des Standorts. Ein Computer außerhalb der Netze des Standorts bekommt die öffentliche Adresse des Knotens. Computer, die den zentralen Server über den NAT-Router des Standorts erreichen, wählen den Knoten also trotzdem im LAN, und der Router braucht für sie kein NAT-Loopback.

Um ein Gerät zuzuordnen, öffne es und klicke auf dem Tab **Übersicht** neben **Standort** auf **Ändern…**. Wähle den Standort, oder **Nicht zugeordnet**, um die Zuordnung zu entfernen. Die Liste enthält nur die Standorte der Organisation des Geräts, denn ein Standort dient nur seiner Organisation. Ein zugeordnetes Gerät bleibt an seinem Standort, egal von welcher Adresse es kommt. Die Zeile **Standort** sagt auch, woher der Standort kommt: zugeordnet, über seinen Ordner oder über seine Adresse.

![Der Zuordnungsdialog eines Geräts, ein Standort seiner Organisation ist gewählt](shot:sites-pin-device)

Um einen Ordner zuzuordnen, wähle im Menü des Ordners **Bearbeiten** und unter **Standort** den Standort. Die Geräte des Ordners sind dann an diesem Standort, außer ein Gerät hat eine eigene Zuordnung.

Die Geräteliste hat auch eine Spalte **Standort**. Sie ist ausgeblendet, bis du sie unter **Spalten** einschaltest.

![Die Geräteliste mit eingeschalteter Spalte Standort](shot:devices-site-column)

## Einen Standort hinzufügen {#add-a-site}

Standorte findest du unter **Geräte**, **Standorte**. Konten, die Einstellungen ändern dürfen, können Standorte anlegen und ändern; Konten, die Geräte sehen dürfen, können sie lesen. Die Admins einer Organisation sehen nur die Standorte ihrer Organisation.

1. Klicke auf **Standort hinzufügen**. Gib ihm einen **Namen**, zum Beispiel das Büro oder die Stadt, und wähle seine **Organisation**.
2. Lass **VPN-Gruppe** leer, außer der Standort erreicht deine anderen Standorte über ein VPN; siehe [Standort zu Standort](#site-to-site).
3. Klicke unter **Netze** für jedes Netz des Standorts auf **Netz hinzufügen**. Schreib es als Adresse/Präfix, etwa `10.1.0.0/16`, und wähle **Privat (LAN)** oder **Öffentlich**. Klicke auf **Netze speichern**.

Ohne Netze sind nur zugeordnete Geräte und Geräte in zugeordneten Ordnern am Standort.

![Die Seite Standorte mit einem geöffneten Standort: seine Netze und seine Relay-Knoten, einer online und einer offline](shot:sites)

## Einen Relay-Knoten hinzufügen {#add-a-relay-node}

Klicke beim Standort auf **Relay-Knoten hinzufügen**. Der Dialog zeigt den Installationsbefehl für **Linux**, **Docker** und **Windows** und den **Beitrittsschlüssel** darin, jeweils mit **Kopieren**. Der Schlüssel fügt einen Knoten hinzu und gilt 24 Stunden. Er wird nur jetzt angezeigt; schließt du den Dialog, brauchst du einen neuen.

![Der Dialog zum Hinzufügen eines Relay-Knotens mit dem Linux-Installationsbefehl und dem Beitrittsschlüssel](shot:sites-add-relay-node)

Führe den Befehl auf dem Rechner am Standort aus, wie unten beschrieben. Der Dialog zeigt „Warte auf die Verbindung des Knotens…“ und dann, dass der Knoten dem Standort beigetreten ist. Der Knoten steht unter **Relay-Knoten** mit seinem Status, seiner LAN- und öffentlichen Adresse, seinen aktiven Sitzungen und seinem Verkehr. **Umbenennen…** ändert seinen Namen.

![Die Relay-Knoten eines Standorts, während einer eine Sitzung weiterleitet: Sitzungen 1 und sein Datenverkehr](shot:sites-node-session)

### Unter Linux und auf einem Raspberry Pi {#on-linux-and-a-raspberry-pi}

Kopiere den Befehl aus dem Tab **Linux**, oder setze den Beitrittsschlüssel für `<enrollment-string>` ein:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --node --join <enrollment-string>
```

Der Installer richtet den Dienst `neodesk-relay-node` ein, der das Server-Binary im Knotenmodus unter einem eigenen Systemkonto ausführt. Das Binary liegt in `/opt/neodesk-relay-node`, die Einstellungen in `/etc/neodesk-relay-node/node.env` und der Schlüssel in `/var/lib/neodesk-relay-node`. Ein NeoDesk-Server auf demselben Rechner bleibt, wie er ist. Sobald der Knoten beigetreten ist, entfernt der Installer den Beitrittsschlüssel aus der env-Datei.

Ohne weitere Optionen nimmt der Knoten die LAN-Adresse des Rechners mit Port 21117 und keine öffentliche Adresse. Gib sie mit `--lan-addr` und `--public-addr` an, als `host:port` oder als Host allein, der Port 21117 bekommt. Setze den Beitrittsschlüssel für `<enrollment-string>` und die öffentliche Adresse des Knotens für `<public-address>` ein:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --node --join <enrollment-string> --public-addr <public-address>
```

Die Relay-Ports öffnet der Installer nicht in der Firewall. Am Ende nennt er die Ports, die du öffnen musst. Nur mit `--forward`, für einen [Standort ohne Internetzugang](#sites-without-internet-access), öffnet er die weitergeleiteten Ports.

Führe den Befehl ohne `--join` erneut aus, um den Knoten zu aktualisieren. So entfernst du ihn:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --node --uninstall
```

Der Schlüssel bleibt in `/var/lib/neodesk-relay-node`; mit `--purge` wird er auch gelöscht. Widerrufe den Knoten auch in der Konsole: **Widerrufen** in seiner Zeile.

Das Release, das der Installer herunterlädt, muss den Knotenmodus haben. Ein älteres bricht mit „This neodesk-server has no relay node mode yet“ ab.

### Mit Docker {#with-docker}

Die Compose-Datei startet das Image `ghcr.io/neo-stk/neodesk-server` im Knotenmodus. Lade sie in einen leeren Ordner:

```bash
curl -fsSLO https://neode.sk/install/docker-compose.relay-node.yml
```

Schreib die Einstellungen in eine `.env` daneben, mit dem Beitrittsschlüssel für `<enrollment-string>` und der LAN-Adresse des Knotens für `<lan-address>`, etwa die Adresse des Rechners mit Port 21117. Hat der Knoten eine öffentliche Adresse, ergänze `NODE_PUBLIC_ADDR`.

```ini
NODE_JOIN=<enrollment-string>
NODE_LAN_ADDR=<lan-address>
```

Starte ihn:

```bash
docker compose -f docker-compose.relay-node.yml up -d
```

Setze `NODE_LAN_ADDR` unter Docker. Ohne die Einstellung meldet der Knoten die Adresse, die er in Dockers Netz hat, und die erreichen die Computer nicht. Unter Linux geht auch `network_mode: host` statt der veröffentlichten Ports, und [Wake-on-LAN](#wake-on-lan-at-a-site) braucht es: Mit veröffentlichten Ports bleiben die Broadcasts des Knotens in Dockers Netz.

Der Knoten hält seinen Schlüssel im Volume `neodesk-relay-node-data`. `docker compose -f docker-compose.relay-node.yml logs -f relay-node` zeigt sein Log. So aktualisierst du ihn:

```bash
docker compose -f docker-compose.relay-node.yml pull
docker compose -f docker-compose.relay-node.yml up -d
```

`docker compose -f docker-compose.relay-node.yml down -v` entfernt den Knoten mit seinem Schlüssel. Auf einem NAS legst du in der Docker-App des NAS ein Projekt aus der Compose-Datei an und gibst ihm dieselben Einstellungen.

### Unter Windows {#on-windows}

Kopiere die Befehle in PowerShell als Administrator aus dem Tab **Windows**, oder setze den Beitrittsschlüssel für `<enrollment-string>` ein:

```powershell
Invoke-WebRequest https://neode.sk/neodesk.ps1 -OutFile $env:TEMP\neodesk.ps1 -UseBasicParsing
& $env:TEMP\neodesk.ps1 -Node -Join <enrollment-string>
```

Das Skript richtet den Windows-Dienst `NeoDeskRelayNode` („NeoDesk Relay Node“) in `C:\NeoDeskRelayNode` ein, unter einem eigenen Dienstkonto. Nur Administratoren, SYSTEM und der Dienst lesen den Ordner, in dem der Schlüssel liegt. Es öffnet 21117, 21119 und 21125 in der Windows-Firewall, in Regeln mit dem Namen „NeoDesk relay node - “. Das Log ist `C:\NeoDeskRelayNode\logs\server.log`. Ein NeoDesk-Server auf demselben Rechner bleibt, wie er ist.

`-LanAddr` und `-PublicAddr` setzen die Adressen, wie unter Linux. Führe das Skript mit `-Node` und ohne `-Join` erneut aus, um den Knoten zu aktualisieren; `-Node -Uninstall` entfernt ihn, und `-Purge` löscht auch den Schlüssel.

## Standort zu Standort {#site-to-site}

Sind die beiden Computer einer Sitzung an zwei Standorten derselben Organisation, und haben beide Standorte einen Relay-Knoten online, läuft die Sitzung über beide Knoten. Jeder Computer verbindet sich mit dem Knoten seines Standorts, und ein Knoten öffnet eine Verbindung zum Verbindungsport 21125 des anderen. Diese Verbindung nutzt TLS 1.3 mit den eigenen Schlüsseln beider Knoten. Ein Knoten nimmt sie nur für eine Sitzung an, die der zentrale Server genau diesen beiden Knoten geschickt hat, und nur von dem Knoten, den der zentrale Server genannt hat.

### VPN-Gruppen {#vpn-groups}

Welche Adresse ein Knoten wählt, hängt von der **VPN-Gruppe** ab. Sie ist eine Bezeichnung deiner Wahl: Gib allen Standorten, die einander über dasselbe VPN erreichen, dieselbe Bezeichnung.

- Zwei Standorte mit derselben VPN-Gruppe erreichen die Netze des anderen über ein VPN. Ein Knoten wählt die private Adresse des anderen Knotens: `NODE_LEG_LAN_ADDR`, standardmäßig der Host seiner `NODE_LAN_ADDR` mit Port 21125. Das VPN muss zwischen den beiden Knoten routen und 21125 durchlassen.
- Sonst wählt ein Knoten die öffentliche Adresse des anderen: `NODE_LEG_PUBLIC_ADDR`, standardmäßig der Host seiner `NODE_PUBLIC_ADDR` mit Port 21125. Dieser Knoten braucht eine öffentliche Adresse mit weitergeleitetem Port 21125.

Setze `NODE_LEG_LAN_ADDR` oder `NODE_LEG_PUBLIC_ADDR`, wenn andere Knoten diesen unter einer anderen Adresse oder einem anderen Port als sein Relay erreichen, etwa über eine Portweiterleitung von 21225. `none` meldet keine Adresse dieser Art, andere Knoten wählen ihn dort also nie. `NODE_LEG_PORT=0` schaltet den Verbindungsport aus.

Das Windows-Skript öffnet 21125 in der Windows-Firewall, und die Compose-Datei veröffentlicht ihn. Der Linux-Installer lässt die Firewall in Ruhe, öffne 21125 dort also selbst zu den Knoten der anderen Standorte hin.

### Prüfungen und Ausweichwege {#checks-and-fallback}

Die Knoten prüfen einander, wenn sie sich verbinden, und alle fünf Minuten. Für jeden Knoten der Organisation, der an einem anderen Standort online ist, bittet der zentrale Server den Knoten, eine TLS-Verbindung zu der Adresse zu öffnen, die eine Sitzung nehmen würde, und den Schlüssel des anderen Knotens zu prüfen, mit einer Zeitgrenze von 3 Sekunden. Sobald zwei Standorte Knoten haben, listet der Abschnitt **Standort zu Standort** auf der Seite Standorte diese Prüfungen: von welchem Standort und Knoten zu welchem, **Über** ein **Privates Netz** oder das **Internet**, das **Ergebnis**, also die Zeit, die die Verbindung brauchte, oder **Nicht erreicht**, und wann **Geprüft** wurde.

![Der Abschnitt Standort zu Standort mit den Prüfungen zwischen den Relay-Knoten dreier Standorte](shot:sites-site-to-site)

Der zentrale Server versucht zuerst die Richtung vom Knoten des anfragenden Computers zum anderen, dann umgekehrt. Es reicht also, wenn ein Knoten erreichbar ist, und ein Standort hinter NAT ohne Portweiterleitung kann trotzdem nach außen wählen. Eine Richtung, deren letzte Prüfung gescheitert ist, überspringt er; ein Paar, das noch nicht geprüft wurde, gilt als erreichbar. Kann ein Knoten in einer Richtung, die die letzte Prüfung als erreichbar fand, keine Verbindung öffnen, prüft der zentrale Server diese Richtung sofort neu, und die nächste Sitzung nimmt die andere Richtung. Klappt keine Richtung, läuft die Sitzung über einen Knoten, den beide Computer erreichen, und gibt es keinen, über das zentrale Relay. Dasselbe passiert, wenn ein Knoten des Paars offline ist, die Sitzung nicht rechtzeitig bestätigt oder sie ablehnt.

Deine Standorte sind über ein VPN verbunden, aber du willst keine Relay-Knoten? Siehe [Ohne Relay-Knoten](#without-a-relay-node-the-central-server-on-your-vpn).

## Standorte ohne Internetzugang {#sites-without-internet-access}

Auch ein Standort, dessen Netz keinen Weg ins Internet hat, kann ein Standort sein. Sein Relay-Knoten ist dort der einzige Rechner, der den zentralen Server erreicht, auf Port 21123. Mit eingeschalteter Weiterleitung übernimmt der Knoten auch die Ports des ID-Servers und die Client-API für die Computer des Standorts und reicht ihren Verkehr über seine eigene TLS-Verbindung an den zentralen Server weiter. Die Computer nutzen dann den Knoten als ID-Server.

### Weiterleitung einschalten {#turn-on-forwarding}

Unter Linux ergänzt du den Installationsbefehl um `--forward` und setzt den Beitrittsschlüssel für `<enrollment-string>` ein:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --node --forward --join <enrollment-string>
```

Unter Windows ergänzt du `-Forward` und setzt ebenso den Beitrittsschlüssel für `<enrollment-string>` ein:

```powershell
& $env:TEMP\neodesk.ps1 -Node -Forward -Join <enrollment-string>
```

Beide Installer setzen `NODE_FORWARD=Y` und öffnen die weitergeleiteten Ports: der Linux-Installer in ufw oder firewalld, wenn eins davon aktiv ist, oder mit iptables, wenn keins von beiden installiert ist, und das Windows-Skript in der Windows-Firewall, in Regeln mit dem Namen „NeoDesk relay node - forward …“. Ein Update lässt die Weiterleitung an. Auf einem installierten Knoten schaltest du sie ein, indem du den Befehl mit `--forward` (oder `-Forward`) und ohne `--join` ausführst.

Mit Docker ergänzt du `NODE_FORWARD=Y` in der `.env` und ersetzt den Abschnitt `ports` der Compose-Datei durch `network_mode: host`. Über die veröffentlichten Ports von Docker sähe der Knoten jeden Computer unter derselben Adresse in Dockers Netz, und der zentrale Server könnte sie nicht auseinanderhalten.

Der Knoten lauscht auf diesen Ports, auf seiner LAN-Adresse, außer `NODE_FORWARD_LISTEN` sagt etwas anderes:

| Port | Protokoll | Was die Computer dort erreichen |
|---|---|---|
| 21115 | TCP | Den NAT-Typ-Test |
| 21116 | TCP und UDP | Den ID-Server |
| 21118 | TCP | Den ID-Server über WebSocket |
| 21121 | TCP (HTTP) | Die Client-API |

Die Relay-Ports 21117 und 21119 bleiben wie bei jedem Knoten. `NODE_FORWARD_SIGNAL_PORT` und `NODE_FORWARD_API_PORT` ändern die Ports auf dem Knoten. Die Ports des zentralen Servers muss der Knoten nicht kennen; er nennt den Dienst, und der zentrale Server wählt den Port.

### Die Computer einrichten {#set-up-the-computers}

In den Netzwerkeinstellungen des Clients am Standort:

- **ID-Server**: die LAN-Adresse des Knotens ohne Port, etwa `192.168.10.5`.
- **Schlüssel**: der Schlüssel des zentralen Servers, derselbe wie auf jedem anderen Computer.
- **Relay-Server** und **API-Server**: leer. Der Client nutzt dann das Relay des Knotens und seine Client-API auf 21121.

Der Linux- und der Windows-Installer nennen diese Einstellungen am Ende. Trag unter **Netze** auch das private Netz des Standorts ein, damit die Computer am Standort erscheinen.

Auf der Seite Standorte bekommt die Zeile des Knotens eine Spalte **Weitergeleitete Geräte**, solange er welche weiterleitet. Der Tab **Übersicht** des Geräts zeigt **Verbunden über** mit „Relay-Knoten“ und dem Namen des Knotens.

![Die Zeile eines Relay-Knotens mit der Zahl seiner weitergeleiteten Geräte](shot:sites-forwarded)

![Der Abschnitt Netzwerk eines weitergeleiteten Geräts: sein Standort und Verbunden über mit dem Relay-Knoten](shot:sites-connects-through)

### Wie Sitzungen laufen {#how-sessions-run}

Ein Computer an einem solchen Standort erreicht nur seinen Knoten, deshalb schickt der zentrale Server seine Sitzungen nie an das zentrale Relay:

- Zwei Computer, die derselbe Knoten oder zwei Knoten desselben Standorts weiterleiten, oder einer davon an diesem Standort: nur über diesen Knoten. Zwei Computer im selben Netz hinter demselben Knoten können sich weiter direkt verbinden.
- Der andere Computer an einem anderen Standort mit einem Knoten online: über beide Knoten, wie bei [Standort zu Standort](#site-to-site).
- Der andere Computer an keinem Standort oder an einem Standort ohne Knoten online: nur über den weiterleitenden Knoten, wenn sich der andere Computer von einer öffentlichen Adresse angemeldet hat. Dafür braucht der Knoten eine `NODE_PUBLIC_ADDR`, die der andere Computer erreicht.
- Für alles andere gibt es keinen Weg, und die Verbindung scheitert mit „Relay temporarily unavailable“.

Ist der Knoten ausgefallen, stehen die Computer des Standorts auf offline: Sie haben keinen anderen Weg zum zentralen Server.

### Was der zentrale Server glaubt {#what-the-central-server-trusts}

Der Knoten teilt dem zentralen Server die eigene Adresse jedes Computers mit. So sehen die Standortsuche, die Rate-Limits, die Sperrliste und das Audit-Log die Adresse des Computers, nicht die des Knotens. Der zentrale Server nimmt diese Adresse nur von einem Knoten an, dessen Steuerverbindung steht, der also angemeldet und nicht widerrufen ist und dessen Standort noch existiert. Er nimmt außerdem nur private Adressen und Adressen in den Netzen des Standorts des Knotens an und lehnt alles andere ab. Widerrufst du den Knoten, schließen sich seine weitergeleiteten Verbindungen sofort.

Die Weiterleitung reicht die Bytes unverändert durch. Die Ende-zu-Ende-Verschlüsselung zwischen den Computern bleibt, und die Computer prüfen wie bisher den Schlüssel des zentralen Servers. Ein Knoten kann sich also nicht als zentraler Server ausgeben.

Der zentrale Server begrenzt, wie viele Verbindungen und UDP-Pakete jeder Knoten und jeder Computer dahinter pro Minute schicken darf. Der Knoten antwortet über UDP nur Computern, von denen er in den letzten fünf Minuten etwas gehört hat. Nutzen zwei Standorte ohne Internet denselben privaten Adressbereich und haben zwei Computer dort dieselbe Adresse und denselben UDP-Port, schickt der zentrale Server UDP-Antworten über den Knoten, von dem er zuletzt gehört hat.

## Wake-on-LAN an einem Standort {#wake-on-lan-at-a-site}

Ein Wake-on-LAN-Paket ist ein Broadcast, und Router leiten Broadcasts nicht weiter. Ein Paket vom zentralen Server weckt deshalb nur Computer im eigenen Netzwerk des zentralen Servers. Für einen Computer an einem Standort bittet der zentrale Server den Relay-Knoten des Standorts, das Paket zu senden, über die Steuerverbindung, die der Knoten ohnehin hält. Der Knoten sendet es als Broadcast in jedes Netzwerk, in dem er ist, an UDP-Port 9.

Das gilt überall, wo ein Computer geweckt wird: **Aufwecken** im Tab **Aktionen** eines Geräts, **Wake-on-LAN** in den [Netzwerk-Tools](/docs/console/unattended-access#wake-on-lan), die [API](/docs/development/api) und die Kommandozeile. Die Konsole und die Antwort der API zeigen, von wo das Paket ausging:

| Lage | Wer das Paket sendet |
|---|---|
| Der Standort des Computers hat einen Relay-Knoten, der online ist | Der Knoten, in das Netzwerk des Standorts |
| Der Computer gehört zu keinem Standort | Der zentrale Server, wie auf einem Server ohne Standorte |
| Der Standort hat keinen Relay-Knoten, oder seine Knoten sind offline | Der zentrale Server |
| Der Knoten läuft mit einer älteren Version, die das Paket noch nicht senden kann | Der zentrale Server. Die Konsole zeigt, dass der Knoten ein Update braucht: Aktualisiere ihn so, wie du ihn [installiert hast](#add-a-relay-node). |
| Der Knoten konnte das Paket nicht senden | Der zentrale Server. Das Log des Knotens nennt den Grund. |

Ein Paket, das der zentrale Server sendet, erreicht nur Computer im eigenen Netzwerk des zentralen Servers und hilft einem Computer an einem Standort deshalb selten. Hat ein Standort mehrere Knoten, fragt der zentrale Server den ersten, der online ist und senden kann.

Der Knoten sendet ein Paket nur, wenn all das zutrifft:

- Der zentrale Server hat über die Steuerverbindung darum gebeten. Nichts im Netzwerk des Standorts kann den Knoten dazu bringen, eines zu senden.
- Die Bitte gilt einem Gerät am eigenen Standort des Knotens. Jede Bitte nennt den Standort des Geräts, und der Knoten lehnt eine ab, die einen anderen Standort nennt. Der zentrale Server fragt ohnehin nur einen Knoten am Standort des Geräts.
- In den Netzwerk-Tools, wo du die MAC-Adresse selbst eingibst: Ein Gerät, das du sehen darfst, hat diese Adresse in seinem Inventar oder über seinen MeshAgent gemeldet, und es steht am Standort des Knotens. Jede andere Adresse geht vom zentralen Server aus.

Jedes Wecken wird mit dem Gerät, dem Konto und dem Knoten festgehalten, der das Paket gesendet hat: unter **Server-Ereignisse** für **Aufwecken** an einem Gerät und für die API, im **Audit-Protokoll** für die Netzwerk-Tools.

Mit Docker braucht der Knoten dafür `network_mode: host`, siehe [Mit Docker](#with-docker). `NODE_WAKE=N` schaltet es an einem Knoten ab.

## Wenn ein Knoten ausfällt {#when-a-node-is-down}

Eine Sitzung scheitert nie nur daran, dass ein Relay-Knoten ausgefallen ist. Ist der Knoten, den eine Sitzung nutzen soll, offline, nutzt sie das zentrale Relay. Bestätigt der Knoten eine Sitzung nicht innerhalb von 2 Sekunden, schickt der zentrale Server die Sitzung an sein eigenes Relay und schreibt den Grund ins Log. Bei einer Sitzung zwischen zwei Standorten geht die Sitzung bei einem ausgefallenen Knoten auf einen Knoten über, dann auf das zentrale Relay. Die Ausnahme ist ein [Standort ohne Internetzugang](#sites-without-internet-access): Seine Computer haben keinen anderen Weg nach draußen.

Die Zusammenfassung des Standorts auf der Seite Standorte zeigt es: „Sein Relay-Knoten ist offline. Die Sitzungen seiner Geräte laufen über das Relay dieses Servers, bis er wieder da ist.“

## Sicherheit {#security}

- Die Ende-zu-Ende-Verschlüsselung der Computer ändert sich nicht. Ein Relay-Knoten reicht nur verschlüsselten Sitzungsverkehr weiter und bekommt die Sitzungsschlüssel nie. Er bekommt keine Kontodaten und keine Konsolensitzungen, nur das Paar Computer, das jede Sitzung verbindet.
- Der Beitrittsschlüssel enthält die Adresse des zentralen Servers, den Fingerabdruck seines Zertifikats und ein Token. Das Token gilt einmal und 24 Stunden, und der zentrale Server speichert nur seinen Hash.
- Die Steuerverbindung nutzt TLS in beide Richtungen. Der Knoten prüft das Zertifikat des zentralen Servers gegen den Fingerabdruck aus dem Beitrittsschlüssel, und der zentrale Server erkennt den Knoten an dem Schlüssel, den der Knoten bei seinem ersten Start erzeugt hat.
- Der Knoten hält seinen Schlüssel in `node.key` und seine Anmeldung in `node.json`, lesbar nur für das Konto des Knotens. Beides erscheint in keinem Log.
- Ein Knoten sendet Wake-on-LAN-Pakete nur, wenn der zentrale Server darum bittet, und nur für Geräte an seinem eigenen Standort, siehe [Wake-on-LAN an einem Standort](#wake-on-lan-at-a-site).
- Ein gestohlener Knotenschlüssel bekommt nur die Sitzungen, die der zentrale Server diesem Knoten schickt, also die seines Standorts. Widerrufe den Knoten in der Konsole: **Widerrufen** in seiner Zeile. Er bekommt keine neuen Sitzungen und wird getrennt. Sitzungen, die er gerade weiterleitet, laufen, bis sie enden, und der Knoten kann nicht wieder beitreten. Einen Standort zu löschen, tut dasselbe für alle seine Knoten.
- **Verwalten**, **Berichte und Protokoll**, **Audit-Protokoll** hält fest, was Konten in der Konsole tun: Beitrittsschlüssel erzeugen, Knoten umbenennen und widerrufen, Standorte und ihre Netze ändern. **Server-Ereignisse** hält fest, was der zentrale Server von den Knoten sieht, mit dem Knoten als Ziel: Knoten, die beitreten, abgelehnte Beitritte, widerrufene Knoten, die Sitzungen, die jeder Knoten bekam, abgelehnte Verbindungen zwischen Knoten und abgelehnte weitergeleitete Verbindungen.
- Der zentrale Server hält sein Steuerzertifikat in `node_control.crt` und `node_control.key` in seinem Schlüsselordner, neben dem Schlüsselpaar des Servers. Ein vollständiges Backup enthält beide, und wenn du es zurückspielst, kommen sie zurück. Ohne sie muss jeder Knoten neu beitreten.

## Fehlersuche {#troubleshooting}

Schau zuerst ins Log des Knotens. Unter Linux:

```bash
journalctl -u neodesk-relay-node -f
```

Mit Docker, im Ordner des Knotens:

```bash
docker compose -f docker-compose.relay-node.yml logs -f relay-node
```

Unter Windows ist es die Datei `C:\NeoDeskRelayNode\logs\server.log`. Ein Knoten, der immer wieder scheitert, versucht es mit wachsender Pause von bis zu einer Minute erneut.

### Der Knoten steht auf offline {#the-node-shows-as-offline}

- Prüfe, ob der Knoten Port 21123 auf dem zentralen Server erreicht. Setze auf dem Knoten die Adresse des zentralen Servers für `<server-address>` ein:

  ```bash
  nc -vz <server-address> 21123
  ```

  Eine Cloud-Firewall oder ein Reverse Proxy vor dem zentralen Server muss 21123 als reines TCP durchlassen. Die Verbindung hat ihr eigenes TLS und bricht, wenn ein Proxy TLS beendet.
- „central certificate does not match the pin“: Der zentrale Server hat ein neues Steuerzertifikat, meist weil er ohne seinen Schlüsselordner neu installiert wurde. Spiel ein vollständiges Backup zurück, oder hol `node_control.crt` und `node_control.key` aus einem, und starte den Server neu. Oder lass jeden Knoten neu beitreten: Entferne ihn mit `--purge` (`-Purge`, mit Docker `down -v`) und installiere ihn mit einem neuen Beitrittsschlüssel.
- „central refused the node: …“: Der zentrale Server hat die Steuerverbindung abgelehnt. Der Code nach dem Doppelpunkt sagt, warum; siehe den nächsten Abschnitt.

### Ablehnungen im Log des Knotens {#refusals-in-the-nodes-log}

Lehnt der zentrale Server einen Knoten ab, schreibt der Knoten „central refused the node: “ mit einem Code und einem kurzen Grund ins Log, etwa „central refused the node: revoked (this node was revoked)“. Nach seiner Pause versucht er es erneut. „Neu beitreten“ heißt unten: Entferne den Knoten mit `--purge` (`-Purge`, mit Docker `down -v`) und installiere ihn mit einem neuen Beitrittsschlüssel aus **Relay-Knoten hinzufügen**.

| Code | Was er bedeutet | Was du tust |
|---|---|---|
| `bad_token` | Der Beitrittsschlüssel ist unbekannt, wurde schon benutzt oder ist älter als 24 Stunden. | Erzeuge mit **Relay-Knoten hinzufügen** einen neuen. |
| `rate_limited` | Von der Adresse des Knotens kamen mehr als 10 Beitrittsversuche in einer Minute. | Warte. Der Knoten versucht es selbst erneut. |
| `unknown_node` | Der zentrale Server kennt den Schlüssel des Knotens nicht, und der Knoten hat keinen Beitrittsschlüssel geschickt. Das passiert, nachdem der Standort des Knotens gelöscht wurde, oder wenn der zentrale Server mit einer neuen Datenbank neu aufgesetzt wurde oder mit einer, die von vor dem Beitritt des Knotens stammt. | Neu beitreten. |
| `revoked` | Der Knoten wurde widerrufen, oder sein Standort oder seine Organisation wurde gelöscht, während er verbunden war. Er leitet seine laufenden Sitzungen weiter, bis sie enden, und nimmt keine neuen an. | Neu beitreten, an einem Standort, der noch existiert. |
| `site_gone` | Der Standort des Knotens oder der Standort des Beitrittsschlüssels existiert nicht mehr. | Neu beitreten, an einem Standort, der noch existiert. |
| `node_mismatch` | Die `node.json` des Knotens nennt einen anderen Knoten als den, zu dem seine `node.key` gehört, meist weil eine der Dateien von einem anderen Knoten kopiert wurde. | Neu beitreten. |
| `replaced` | Eine andere Verbindung mit demselben Schlüssel hat den Platz des Knotens übernommen. Einmal, nach einem Netzwechsel, ist das normal. | Kommt es immer wieder, laufen zwei Rechner mit demselben Schlüssel, etwa eine geklonte VM oder ein kopierter Datenordner. Halte einen an und lass den anderen neu beitreten. |
| `bad_hello` | Der zentrale Server konnte die erste Nachricht des Knotens nicht lesen. | Aktualisiere den Knoten auf das Release des zentralen Servers. |
| `internal` | Der zentrale Server konnte seine Datenbank nicht lesen oder schreiben. | Schau ins Log des zentralen Servers. |

Ein Knoten an einem Standort ohne Internet schreibt abgelehnte weitergeleitete Verbindungen als „Central refused the signal forward of “ mit der Adresse des Computers, einem Code und einem Grund ins Log. Der Dienst ist `signal`, `nat`, `ws` oder `api`.

| Code | Was er bedeutet | Was du tust |
|---|---|---|
| `not_online` | Die Steuerverbindung des Knotens steht nicht, oder der Knoten ist nicht angemeldet. | Bring zuerst die Steuerverbindung in Ordnung, siehe oben. |
| `bad_forward` | Die Adresse des Computers ist weder privat noch in einem Netz des Standorts des Knotens, oder der zentrale Server nimmt keinen weitergeleiteten Verkehr an. Der Grund sagt, was zutrifft. | Trag das Netz des Computers beim Standort unter **Netze** ein. |
| `rate_limited` | Der Knoten oder ein Computer dahinter hat in einer Minute mehr Verbindungen geöffnet, als der zentrale Server erlaubt. | Such nach einem Computer, der sich immer wieder neu verbindet. |

### Sitzungen laufen weiter über das zentrale Relay {#sessions-still-go-through-the-central-relay}

- Das Gerät ist nicht am Standort. Die Zeile **Standort** auf dem Tab **Übersicht** des Geräts zeigt seinen Standort oder „Kein Standort“. Trag die Adresse, die der zentrale Server sieht, als Netz des Standorts ein, oder ordne das Gerät oder seinen Ordner zu.
- Der Knoten hat keine Adresse für den Computer. Ein Computer außerhalb der Netze des Standorts braucht die öffentliche Adresse des Knotens, einer darin seine LAN-Adresse. Die Spalte **Adressen** auf der Seite Standorte zeigt, was der Knoten gemeldet hat. Siehe [Wie der Standort eines Geräts bestimmt wird](#how-a-devices-site-is-found).
- Die [Netzwerkrichtlinie](/docs/console/policies#what-takes-effect-today) der Organisation **Erlaubte Relay-Server** nennt die Adresse des Knotens nicht. Der zentrale Server überspringt den Knoten dann, und sein Log sagt „excluded by allowed_relay_servers“.
- Die Computer haben sich direkt verbunden. **Verbindungssitzungen** zeigt dann **Direkt** unter der Verbindungsart.

### Computer an einem Standort ohne Internet bleiben offline {#computers-at-a-site-without-internet-stay-offline}

- Das Log des Knotens sollte nach dem Start „Forwarding signal …“ zeigen. Fehlt die Zeile, steht `NODE_FORWARD` nicht auf `Y`, oder ein anderes Programm belegt schon einen der Ports.
- Der **ID-Server** des Computers ist die LAN-Adresse des Knotens, und sein **Schlüssel** ist der Schlüssel des zentralen Servers. Passt der Schlüssel nicht, lehnt der Client den Server ab.
- Die Firewall des Knotens lässt 21115, 21116 (TCP und UDP), 21118 und 21121 aus dem Netz des Standorts durch.
- Mit Docker läuft der Knoten mit `network_mode: host`.

### Normale RustDesk-Clients {#stock-rustdesk-clients}

Neuere normale RustDesk-Clients prüfen die Relay-Adresse in einer Relay-Anfrage gegen das Relay, das ihnen genannt wurde, und verwerfen eine Anfrage, die nicht passt; siehe [Die Relay-Adresse, die ein Gerät bekommt](/docs/development/rustdesk-compatibility#the-relay-address-a-device-is-sent). Eine Sitzung über einen Relay-Knoten schickt dem Computer, mit dem sich jemand verbindet, die Adresse des Knotens. Läuft auf diesem Computer ein solcher normaler RustDesk-Client, kann er die Anfrage verwerfen, und die Verbindung läuft in eine Zeitüberschreitung. NeoDesk Desktop verbindet sich mit der Adresse, die er bekommt. Nutze ihn auf Computern an Standorten mit Relay-Knoten.

## Ohne Relay-Knoten: der zentrale Server in deinem VPN {#without-a-relay-node-the-central-server-on-your-vpn}

Sind deine Standorte schon über ein VPN verbunden, kannst du Sitzungen auch ohne Relay-Knoten aus dem Internet heraushalten. Stell den zentralen Server ins VPN und gib den Computern seine private Adresse als ID-Server und Relay: Trag die Adresse unter **Einstellungen**, **Server**, **Allgemein**, **Öffentliche Client-Endpunkte** bei **Öffentlicher ID-Server** und **Öffentlicher Relay-Server** ein und richte die Clients damit ein. Signalisierung und weitergeleitete Sitzungen laufen dann über dein VPN, und an den Standorten musst du nichts installieren. Computer, die nicht im VPN sind, erreichen diese Adresse nicht. Das passt also, wenn alle Computer im VPN sind.

Der Unterschied ist, wohin der Verkehr geht. Jede weitergeleitete Sitzung läuft über den zentralen Server, auch zwischen zwei Computern im selben Büro, und die VPN-Strecken zum zentralen Server tragen all das. Mit einem Relay-Knoten bleibt eine Sitzung zwischen zwei Computern an einem Standort im Netz dieses Standorts.
