---
title: Netzwerküberwachung
description: Den Server Hosts anpingen, Ports testen und Webadressen abrufen lassen, nach Zeitplan, und sehen, wann sie nicht mehr geantwortet haben.
order: 18
---

Die Netzwerküberwachung, **Netzwerk** unter **Verwalten**, **Überwachung**,
beobachtet Hosts und Ports, die du hinzufügst,
etwa den Router im Büro, einen Dateiserver oder eine Website. Die Prüfungen
laufen auf dem Server. Ein Ziel muss also vom Server aus erreichbar sein, nicht
von deinem Computer aus.

![Überwachung, Netzwerk mit vier Zielen, die erreichbar, nicht erreichbar oder pausiert sind, daneben die automatischen Prüfungen und die Antwortzeiten eines Ziels](shot:network-monitoring)

Wer was darf:

- **Metriken anzeigen**: die Seite öffnen, die Ziele, ihren Verlauf und den
  Stand der Überwachung sehen.
- **Mit Geräten verbinden**, zusammen mit **Metriken anzeigen**:
  **Jetzt prüfen**.
- **Servereinstellungen ändern**: Ziele hinzufügen, bearbeiten und löschen und
  die Überwachung starten und beenden.

## Ziel hinzufügen {#add-a-target}

Klicke auf **Ziel hinzufügen** und fülle aus:

- **Name**: wie das Ziel in der Liste steht, zum Beispiel Router Büro.
- **Host**: ein Name oder eine IP-Adresse, ohne `http://` und ohne Pfad.
  Adressen in deinem privaten Netz gehen. Der Server lehnt Loopback-Adressen
  wie `localhost` und `127.0.0.1`, Link-Local-Adressen und die
  Metadatendienste von Clouds ab.
- **Was geprüft wird**: **Ping: Antwortet der Host?**, **TCP-Port: Nimmt der
  Port Verbindungen an?**, **HTTP: Antwortet der Webserver?** oder **HTTPS:
  Antwortet der Webserver über TLS?**
- **Port**: bei einer TCP-Prüfung der Port, auf dem der Dienst lauscht, zum
  Beispiel 22 oder 3389. Bei HTTP und HTTPS lass ihn leer für 80 oder 443.
- **Wie oft**: alle 30 Sekunden, 1, 5 oder 10 Minuten.
- **Dieses Ziel während der Überwachung prüfen**: Schalte es aus, um das Ziel
  und seinen Verlauf zu behalten, ohne es zu prüfen. Die Liste zeigt es dann
  als **Pausiert**.

Für eine HTTP- oder HTTPS-Prüfung darf der Name Buchstaben wie ü enthalten, zum
Beispiel `bücher.example`. Für Ping und TCP gib die Form mit `xn--` ein, hier
`xn--bcher-kva.example`.

Eine HTTPS-Prüfung schlägt bei einem Zertifikat fehl, dem der Server nicht
vertraut, etwa einem selbstsignierten, außer der Server läuft mit der
Einstellung `ALLOW_SELF_SIGNED_CERTS=true`.

## Automatische Prüfungen {#automatic-checks}

Der Server prüft die Ziele nur von selbst, solange die Überwachung läuft.
**Automatische Prüfungen** neben der Tabelle sagt, ob sie läuft, und
**Überwachung starten** oder **Überwachung beenden** schaltet sie um. Die
Einstellung bleibt über einen Neustart des Servers erhalten. Solange die
Überwachung aus ist, wird ein Ziel nur geprüft, wenn jemand in seiner Zeile auf
**Jetzt prüfen** klickt.

## Die Liste und der Verlauf {#the-list-and-the-history}

Die Tabelle zeigt für jedes Ziel den **Status** (**Erreichbar**, **Nicht
erreichbar**, **Pausiert** oder **Noch nicht geprüft**), die **Antwortzeit**
und die **Letzte Prüfung**. Eine Zeile darüber zählt die Ziele, die nicht
erreichbar sind. Die Suche findet Ziele nach Name oder Host.

Ein Klick auf eine Zeile oder **Prüfverlauf** in ihrem Menü zeigt die letzten
100 Prüfungen des Ziels mit Zeit, Ergebnis, Antwortzeit und dem Fehler oder
HTTP-Status. **Antwortzeit** neben der Tabelle zeichnet die Antworten eines
Ziels als Diagramm. Der Server behält die neuesten 10.000 Prüfungen jedes
Ziels, etwa eine Woche bei einer Prüfung pro Minute.

Die Seite [Berichte](/docs/console/activity#reports) bezieht diese
Netzwerkprüfungen ein. Für eine einmalige Prüfung eines Hosts oder Ports nimm
die [Netzwerk-Tools](/docs/console/network-tools).
