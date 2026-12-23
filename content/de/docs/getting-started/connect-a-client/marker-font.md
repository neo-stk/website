---
title: Die Marker-Schrift
description: Die kleine Schrift, die NeoDesk auf den Computer legt, damit ein Einladungs- oder Schnellhilfe-Link sich in der installierten App öffnen kann.
order: 3
related: /docs/console/quick-support, /docs/console/add-a-computer
---

Ein installiertes NeoDesk legt eine kleine Schrift auf den Computer, die
NeoDesk Marker heißt. Sie zeichnet nichts, und kein Programm schreibt Text
damit. Sie ist da, damit die Seite einer Einladung oder eines
Schnellhilfe-Links erkennt, dass NeoDesk auf dem Computer ist, und anbietet,
den Link darin zu öffnen, statt eines Downloads, den die Person nicht braucht.

NeoDesk Desktop legt die Schrift ab Version 1.5.0 auf den Computer.

## Was die Seite damit macht {#what-the-page-does-with-it}

Findet die Seite die Schrift, stellt sie die App nach vorn:

- Eine Einladung zeigt **NeoDesk Companion öffnen** als Hauptknopf.
- Ein Schnellhilfe-Link zeigt **In NeoDesk Companion öffnen**.
- **Erneut herunterladen** steht daneben, für einen Computer, auf dem die
  App kaputt oder veraltet ist.
- Darüber steht „NeoDesk ist auf diesem Computer schon installiert. Öffne den
  Link darin; es fragt, bevor es etwas tut." Die Schritte zum Download fallen
  weg.

Die App fragt, bevor sie einem Server beitritt oder jemanden verbinden lässt,
genau wie nach einem Download. Ohne die Schrift bietet die Seite zuerst den
Download an, wie in
[Computer hinzufügen](/docs/console/add-a-computer#what-the-person-sees) und
[Schnellhilfe](/docs/console/quick-support#what-the-person-sees) beschrieben.
Der kurze Code und der Knopf, der die App öffnet, stehen dann weiter unten auf
der Seite.

Handys bekommen den App-Knopf nie zuerst, und Links, die die Konsole nicht an
die App geben kann, auch nicht.

## Wie die Seite sie findet {#how-the-page-finds-it}

Eine Webseite kann den Computer nicht fragen, welche Programme installiert
sind. Sie kann aber Text messen. Die Schrift hat ein einziges Zeichen, ein
leeres „Q", das dreimal so breit ist wie die Schriftgröße. Die Seite misst
„QQQQ" in NeoDesk Marker, mit einer einfachen Schrift als Ersatz. Ist der Text
genau zwölfmal so breit wie die Schriftgröße, ist die Schrift da; eine
einfache Schrift zeichnet vier schmale Buchstaben.

Mehr erfährt die Seite so nicht: weder die Version noch den Server, an dem der
Computer hängt, noch seine ID. Sie schickt nichts an den Server zurück.

## Browser, die die Schrift verbergen {#browsers-that-hide-the-font}

Nicht jeder Browser zeigt einer Seite die Schriften, die der Benutzer
installiert hat:

- **Chrome und Edge** sehen die Schrift, die Seite findet NeoDesk also.
- **Safari** zeigt Seiten nur die Schriften, die mit macOS kommen.
- **Firefox und Brave** verbergen installierte Schriften oder verfälschen die
  Messung, je nach ihren Datenschutzeinstellungen.

Findet die Seite die Schrift nicht, zeigt sie zuerst den Download. Die Person
kann trotzdem den kurzen Code oder den Knopf zum Öffnen weiter unten nehmen.
Eine verborgene Schrift kostet also einen Klick und hält niemanden auf.

## Wo die Schrift liegt {#where-the-font-goes}

| System | Ort | Dort abgelegt von |
|---|---|---|
| Windows | `C:\Windows\Fonts\NeoDeskMarker.ttf`, registriert als NeoDesk Marker Regular (TrueType) | dem Installationsprogramm, exe oder MSI |
| macOS | `~/Library/Fonts/NeoDeskMarker.ttf` | der App, beim ersten Start aus Programme |
| Linux | `/usr/share/fonts/truetype/neodesk/NeoDeskMarker.ttf` | dem deb-, rpm- oder pacman-Paket |

Unter Windows sagt das Installationsprogramm den offenen Programmen auch
Bescheid, dass es eine neue Schrift gibt. Ein Browser, der schon läuft, findet
sie so ohne neue Anmeldung. Unter macOS legt die App die Schrift für den
Benutzer ab, der sie öffnet, nie in der Schnellhilfe und nie als Dienst.
NeoDesk Companion, von einem Schnellhilfe-Link ohne Installation gestartet,
legt keine Schrift ab.

Die Deinstallation unter Windows und das Entfernen des Linux-Pakets nehmen die
Schrift mit der App weg. Unter macOS bleibt sie, wenn du die App löschst;
lösche `~/Library/Fonts/NeoDeskMarker.ttf` von Hand, wenn sie weg soll. Ohne
die Schrift bieten die Seiten wieder zuerst den Download an.
