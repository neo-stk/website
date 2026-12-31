---
title: Gerätedetails und Verbinden
description: Der Seitenbereich eines Geräts Tab für Tab, wie du ein Gerät bearbeitest und auf welchen Wegen du dich mit ihm verbindest.
order: 4
---

Ein Klick auf ein Gerät in [der Geräteliste](/docs/console/devices) öffnet seinen Seitenbereich am Rand der Seite. Der Bereich zeigt alles, was der Server über das Gerät weiß, lässt dich das Gerät ändern und verbindet dich mit ihm.

![Der Seitenbereich eines Geräts mit geöffnetem Tab Übersicht](shot:device)

Die Kopfzeile zeigt den Namen des Geräts, seine ID mit einer Schaltfläche zum Kopieren, seinen Status, seine Plattform und den Benutzer, der am Gerät angemeldet ist. Die Fußzeile enthält **Bearbeiten**, **Verbinden** und **Schließen**. Auch Escape schließt den Bereich.

Solange der Bereich offen ist, steht die ID des Geräts in der Adressleiste (`?open=` gefolgt von der ID). So kannst du einen Link als Lesezeichen speichern oder teilen, der dasselbe Gerät öffnet. Der Bereich lädt das Gerät alle 15 Sekunden neu, solange der Tab sichtbar ist.

## Tabs {#tabs}

Der Bereich zeigt nur die Tabs, die zum Gerät passen:

| Tab | Erscheint bei |
|---|---|
| **Übersicht** | Jedem Gerät |
| **Hardware** und **Metriken** | Jedem Gerät außer RDP/VNC-Zielen |
| **Live-Daten** | Jedem Gerät außer RDP/VNC-Zielen, NeoDesk Companion und gelöschten Geräten |
| **Tags und Notizen** | Jedem Gerät |
| **Felder** | Wenn das Gerät ein [Gerätefeld](/docs/console/device-fields) hat, das du sehen kannst |
| **Sicherheit** | Wenn eine [Wazuh-Verbindung](/docs/operations/wazuh) Agenten synchronisiert und dein Konto Sicherheitsdaten von Geräten sehen darf. Siehe [Wazuh-Daten an einem Gerät](/docs/operations/wazuh/device-data). |
| **Aktionen** | Wenn dein Konto mindestens eine Sache mit dem Gerät tun darf |

### Übersicht {#overview}

Ist das Gerät gesperrt, steht oben ein Hinweis, wann und von wem, und der Grund, falls einer angegeben wurde. Ist der Computer mit einem neuen Schlüssel zurückgekommen, etwa nach einer Neuinstallation, folgt ein Hinweis **Neuer Schlüssel**. Nach einer abgelehnten Einladung nennt er den Computer, seine Adresse, die Uhrzeit und den Fingerabdruck des neuen Schlüssels und bietet Konten mit **Beitrittsanfragen genehmigen** die Schaltfläche **Neuen Schlüssel genehmigen** an; sonst sagt er, dass der Server den neuen Schlüssel nicht annimmt. Siehe [Ein neu installierter oder zurückgesetzter Computer](/docs/console/add-a-computer#a-reinstalled-or-reset-computer). Wurde die App eines von deiner Organisation verwalteten Macs gelöscht, während ihr Hintergrunddienst weiterläuft, sagt das ein Hinweis **App gelöscht**, mit einem Link, um die App wieder zu installieren. Wartet ein Windows-Companion darauf, dass ein Administrator auf dem Computer deinen Server erlaubt, sagt ein Hinweis, dass er bis dahin von hier keinen unbeaufsichtigten Zugriff, kein Passwort und keine Aufgaben annimmt, bis jemand dort NeoDesk Companion öffnet und **Erlauben** wählt. Konnte der Computer eine [Ressource](/docs/console/fleet-tasks#resources) nicht entfernen, die ihm genommen wurde, etwa einen Drucker oder einen Proxy, nennt der Hinweis **Noch auf dem Computer** sie mit dem Grund, den der Computer angegeben hat. Der Server fordert den Computer jede Stunde erneut dazu auf, und der Hinweis verschwindet, wenn alles entfernt ist. Danach folgen diese Abschnitte:

- **Aktuelle Auslastung**: **CPU**, **Arbeitsspeicher** und **Festplatte** als Balken, **Netzwerk** mit dem, was das Gerät pro Sekunde empfängt und sendet, und unter **Aktualisiert** die Zeit dieser Werte. [Auslastungsdaten](#usage-data) sagt, welche Clients sie senden und was der Abschnitt zeigt, wenn sie fehlen.
- **Identität**: **ID**, **Anzeigename**, **Hostname**, **Benutzername**, **Plattform** und, wenn das Gerät sie gesendet hat, seine UUID, **Version** und **Funktionen**.
- **Verbindung**: nur bei einem RDP/VNC-Ziel, mit Technik, Adresse, dem Umgang mit dem Passwort, TLS und ob das Ziel aktiviert ist.
- **Verbindungsmodus**: nur bei Clients, die zwischen **Normal** und **Nur eingehend** wechseln können. Wähle den Modus, gib einen Grund an (er kommt ins Audit-Protokoll) und klicke auf **Modus anwenden**. Das Gerät wechselt, wenn es sich das nächste Mal meldet. Bei NeoDesk Companion sagt dieser Abschnitt nur, dass er bei „nur eingehend“ bleibt.
- **Netzwerk**: **IP-Adresse**, **Ordner** und **Gruppen**.
- **Zeitstempel**: **Erstmals gesehen** und **Zuletzt gesehen**, dazu **Statusstufe**, wenn die Stufe eines Online-Geräts **Eingeschränkt** oder **Kritisch** ist.

### Hardware {#hardware}

Was der Client über den Rechner gemeldet hat: System, Prozessor, Arbeitsspeicher, Bildschirme und Encoding-Fähigkeiten. Bei einem Gerät mit dem NeoDesk-Agenten folgt sein Inventarbericht mit Laufwerken, Netzwerkadaptern und den installierten Programmen, die du durchsuchen kannst. Die Seite [Inventar](/docs/console/inventory) listet diese Berichte für alle Geräte. **Erneut auslesen** bittet das Gerät, seine Hardwaredaten noch einmal zu senden; dafür brauchst du die Berechtigung, Geräte zu bearbeiten.

Hat das Gerät nie etwas gemeldet, steht im Tab „Keine Hardwareinformationen verfügbar“.

### Metriken {#metrics}

- **Server-Metriken**: eine kurze Zusammenfassung.
- **Auslastungsverlauf**: ein Diagramm der CPU-, Arbeitsspeicher- und Festplattennutzung in Prozent und darunter ein Diagramm des Netzwerkverkehrs in Bytes pro Sekunde, empfangen und gesendet. Jeder Punkt ist ein Messwert aus den Heartbeats, die das Gerät sendet. Eine Lücke in den Linien heißt, dass eine Zeit lang keine Messwerte ankamen, meist weil das Gerät aus war. Gibt es erst einen Messwert, nennt der Abschnitt seine Werte in einem Satz.
- **Verfügbarkeitsverlauf**: die Statuswechsel eines Tages als Band und als Tabelle, mit **Vorheriger Tag** und **Nächster Tag**. Der Server zeichnet sie nur auf, solange **Verfügbarkeitsverlauf** unter **Einstellungen**, **Gerätestandards**, **Beitrittsregeln** eingeschaltet ist.
- **Verbindungssitzungen**: wer sich mit dem Gerät verbunden hat, wann, von welcher IP-Adresse, ob die Verbindung **Direkt / Punch** lief oder über das **Relay** ging und wie lange sie dauerte. Auf einem Server mit [Relay-Knoten](/docs/operations/sites-and-relay-nodes) steht unter der Verbindungsart, welches Relay sie trug: das zentrale Relay, ein Knoten oder bei einer Sitzung zwischen zwei Standorten zwei Knoten.

### Auslastungsdaten {#usage-data}

NeoDesk Desktop sendet die Auslastung von CPU, Arbeitsspeicher, Festplatte und Netzwerk mit seinem Heartbeat, alle 60 bis 90 Sekunden. Der Server behält die Werte jedes Heartbeats als Messwert: **Aktuelle Auslastung** zeigt den neuesten, **Auslastungsverlauf** zeichnet alle. Normale RustDesk-Clients senden keine Auslastungsdaten.

Fehlen die Werte, sagen beide Abschnitte, warum:

- „Noch keine Daten. Der Client des Geräts sendet seine ersten Werte innerhalb von zwei Minuten nach dem Start.“ Das Gerät hat NeoDesk Desktop, das noch keine Werte gesendet hat.
- „Der Client dieses Geräts sendet keine Auslastungsdaten. Der normale RustDesk-Client tut das nicht, NeoDesk schon.“
- „Der Client auf diesem Gerät sendet keine Auslastungsdaten: Sie sind dort ausgeschaltet, oder das System erlaubt es nicht.“

NeoDesk Desktop 1.5.0-rc.7 und ältere messen die CPU-Last nicht: Sie senden unter Windows 100 % und unter Linux 0 %, und keinen Netzwerkverkehr. Der Server behält ihren CPU-Wert als unbekannt. Das Panel zeigt dann Arbeitsspeicher und Festplatte, keine Zeile **Netzwerk** und kein Netzwerkdiagramm und sagt „Diese Client-Version misst die CPU-Last nicht. Aktualisiere NeoDesk auf dem Gerät, um sie zu sehen.“ Releases von NeoDesk Desktop nach 1.5.0-rc.7 messen CPU und Netzwerk über die Zeit seit ihrem letzten Heartbeat, und das Panel zeigt alle vier Werte. Der Server liest Netzwerkraten in der Form, in der NeoDesk Desktop 1.6.0-rc.2 und NeoDesk Companion 0.0.15 oder neuer sie senden, in Bit pro Sekunde mit der Einheit im Feldnamen. Ältere Apps zeigen an diesem Server keinen Netzwerkverkehr, und ihre Ansicht **Dateien** zeigt Dateien mit 0 B, bis sie aktualisiert sind; siehe [Apps und Serverversionen](/docs/operations/updating#apps-and-server-versions).

### Live-Daten {#live-data}

Ansichten, die beim Öffnen vom Agenten auf dem Gerät gelesen werden: **Dienste**, **Prozesse**, **Ereignisse**, **Aktivität** und **Dateien**. Hat das Gerät die Ansicht schon einmal gesendet, erscheint sie sofort mit der Uhrzeit, zu der es sie gesendet hat: unter „Das hat das Gerät zuletzt gesendet:“, solange das Gerät online ist, sonst unter „Das Gerät ist offline. Das hat es zuletzt gesendet:“. Ist diese Kopie älter als eine Minute, bittet die Konsole das Gerät um eine neue und schreibt dazu „Die Daten erscheinen hier von selbst, sobald sich das Gerät wieder meldet.“ Hat das Gerät die Ansicht nie gesendet, wartet die Anfrage, bis sich das Gerät wieder meldet: Die Ansicht sagt „Beim Gerät angefragt“ und zeigt die Antwort von selbst, sobald sie ankommt.

Dienste starten und beenden und Prozesse beenden brauchen die Berechtigung, sich mit Geräten zu verbinden, und die Ansicht **Dateien** braucht **Dateien auf NeoDesk-Agenten**. Die Client-Funktionen **Fernsteuerung** und **Dateiübertragung** einer Person schalten sie ebenfalls ab. Siehe [Benutzer und Rollen](/docs/people/users-and-roles#what-each-role-can-do).

### Tags und Notizen {#tags--notes}

Tags ändern sich sofort, wenn du einen hinzufügst oder entfernst. Tippe einen Tag ein und drücke Enter oder **Hinzufügen**, oder wähle einen, den andere Geräte nutzen. Entfernst du hier einen Tag, verschwindet er nur von diesem Gerät. Die Notiz hat eine eigene Schaltfläche **Speichern**. Ohne die Berechtigung, Geräte zu bearbeiten, kannst du beides nur lesen.

### Felder {#fields}

Die Werte der [Gerätefelder](/docs/console/device-fields), die das Gerät hat, in der Reihenfolge unter **Einstellungen**, **Gerätestandards**, **Gerätefelder**, jeder mit seinem Hilfetext. Datumsangaben und Zahlen stehen so da, wie deine Konsolensprache sie schreibt, Links öffnen sich in einem neuen Tab, und ein Auswahlfeld mit mehreren Werten listet sie alle. Ein Wert, den das Gerät vom Standardwert des Felds hat, ist mit **Standard** markiert, ein Feld ohne Wert sagt **Nicht gesetzt**, und ein eingeschränktes Feld trägt die Markierung **Eingeschränkt**.

![Der Tab Felder von reception-01: Customer, Contract end, Location, Asset number, Warranty until, Managed backup, ein eingeschränktes Contract price und der Treatment room der Praxis](shot:device-fields-panel)

**Werte ändern** macht aus der Liste ein Formular mit einer Eingabe je Typ: einem Kalender für Datumsangaben, einem Kontrollkästchen für Ja/Nein, einer Liste oder Kontrollkästchen für Auswahlfelder. **Speichern** schickt nur, was sich geändert hat. Ein Wert, der nicht zu seinem Feld passt, zeigt den Grund unter seiner Eingabe, und nichts wird gespeichert, bis er passt. Werte ändern braucht **Gerätefelder bearbeiten**; die Werte eines gelöschten Geräts lassen sich nicht ändern. Jede Änderung kommt mit altem und neuem Wert ins Audit-Log, bei einem eingeschränkten Feld nur, dass es sich geändert hat.

### Aktionen {#actions}

Alles, was dein Konto mit dem Gerät tun darf, als Liste mit einer Zeile dazu, was jeder Eintrag tut. Die Einträge sind gruppiert:

- **Verbindung**: die Wege, dich zu verbinden, siehe [Verbinden](#connecting).
- **Mesh Agent**: für Geräte, die sich über einen MeshAgent verbinden, Werkzeuge wie **Terminal**, **Dateibrowser**, **Befehl ausführen**, **TCP-Port-Relay**, **UDP-Port-Relay** und die Energiebefehle. Siehe [MeshAgent-Geräte](/docs/console/meshagent#using-a-meshagent-device).
- **Reaktion**: **Sitzungen beenden**, **Bildschirm sperren**, **Nachricht senden**, **Neue Sitzungen sperren** und **Vom Netzwerk isolieren**, für Konten, die sie ausführen dürfen. Siehe [Reaktionen](/docs/operations/wazuh/response#act-on-a-device-by-hand).
- **Verwaltung**: **Bearbeiten**, **Gruppen verwalten**, **ID ändern**, **Neues Token ausstellen** und **Sperren** oder **Entsperren**. Siehe [Das Zeilenmenü](/docs/console/devices#the-row-menu).
- **Gefahrenbereich**: **Löschen**, das das Gerät ausblendet und seine ID behält oder es endgültig löscht. Siehe [Gelöschte Geräte](/docs/console/devices#deleted-devices).

Beim Companion, der nur eingehende Verbindungen annimmt, zeigt der Tab statt der Verwaltungsaktionen, was verfügbar ist (grundlegende Statistiken und Remote Desktop). Bei einem gelöschten Gerät bietet er nur **Wiederherstellen** und **Gerät dauerhaft löschen**.

## Ein Gerät bearbeiten {#editing-a-device}

**Bearbeiten** in der Fußzeile macht den oberen Teil von **Übersicht** zu einem Formular mit **Anzeigename**, **Benutzername**, **Notiz**, **Ordner** und **Tags**. Der Anzeigename erscheint in der Liste statt des Hostnamens; lass ihn leer, dann zeigt die Liste den Hostnamen. **Speichern** sendet nur, was sich geändert hat. **Abbrechen** verlässt das Formular, ohne zu speichern; Escape fragt vorher nach, wenn sich etwas geändert hat.

**Bearbeiten** im Zeilenmenü und im Tab **Aktionen** öffnet dasselbe Formular. Bei einem RDP/VNC-Ziel öffnet **Bearbeiten** stattdessen das Formular des Ziels, mit seiner Adresse, der Anmeldung und den Sicherheitseinstellungen.

Zum Bearbeiten brauchst du die Berechtigung, Geräte zu bearbeiten. Standardmäßig haben sie Konten mit den Rollen Super-Admin, Globaler Administrator und Remote-Operator.

## Verbinden {#connecting}

**Verbinden** in der Fußzeile öffnet eine Sitzung mit dem Gerät in NeoDesk Viewer, der im Browser läuft, in der Konsole; hat das Gerät schon eine offene Sitzung, kommst du zu ihr zurück. Ein RDP/VNC-Ziel öffnet den Viewer in einem neuen Browser-Tab. Das Zeilenmenü und der Tab **Aktionen** bieten weitere Wege:

| Option | Was sie tut | Was sie braucht |
|---|---|---|
| **Web-Remote** (die Schaltfläche **Verbinden**) | Öffnet das Gerät im Browser, ohne etwas zu installieren | Ein Konto, das sich mit Geräten verbinden darf, und einen Browser auf einem Desktop-Rechner oder Tablet. Siehe [Remote Desktop im Browser](/docs/console/remote-in-browser) |
| NeoDesk Desktop oder RustDesk (**In NeoDesk Desktop öffnen** oder **In RustDesk öffnen** im Zeilenmenü) | Öffnet einen `neodesk://`-Link mit der ID des Geräts, der NeoDesk Desktop auf diesem Computer startet, oder einen `rustdesk://`-Link für das normale RustDesk; siehe [Links, die die App öffnen](/docs/getting-started/connect-a-client#links-that-open-the-app) | NeoDesk Desktop oder RustDesk, auf diesem Computer installiert und für diesen Server eingerichtet, siehe [Einen RustDesk-Client verbinden](/docs/getting-started/connect-a-client) |
| **CDAP Snapshot Viewer** | Öffnet in einem neuen Tab einen Viewer, der Bilder des Bildschirms statt eines Live-Streams zeigt | Ein Gerät, das über den Kanal seines Agenten (CDAP) erreichbar ist, nicht nur über RustDesk |
| **Gastzugriff-Link** | Erstellt einen Link zum Viewer, der für begrenzte Zeit ohne Konto in der Konsole funktioniert | Die Berechtigung, Gastlinks zu erstellen |

Das Gerät kann trotzdem nach dem Passwort fragen, das in RustDesk auf diesem Gerät gesetzt ist; der Viewer fragt dann danach.

Zum Verbinden brauchst du die Berechtigung, dich mit Geräten zu verbinden. Standardmäßig haben sie Konten mit den Rollen Super-Admin, Globaler Administrator und Remote-Operator. Konten mit den Rollen Betrachter und Serveradministrator haben sie nicht.

### Auf dem Handy {#on-a-phone}

Der Viewer braucht ein Handy im Querformat, ab 640 Pixel Breite. Auf dem Handy fragt **Verbinden**, wie du dich verbinden willst:

- **NeoDesk Viewer** öffnet die Sitzung trotzdem; sie erscheint, sobald du das Handy quer drehst.
- **RustDesk-App** öffnet die RustDesk-App auf dem Handy mit der ID des Geräts. Ist die App nicht installiert, passiert nichts.

RDP/VNC-Ziele bieten nur den Viewer.

### Gastzugriff-Links {#guest-access-links}

**Gastzugriff-Link** erstellt einen Link für jemanden, der kein Konto in der Konsole hat. Der Dialog zeigt die Geräte, für die der Link gilt, und fragt nach:

- **Gültig für (Minuten)**: von 15 bis 1440, standardmäßig 120.
- **Bezeichnung (optional)**.
- **Nur Ansicht**: nur verfügbar, wenn jedes Gerät ein Mesh- oder CDAP-Gerät ist. Ein RustDesk-Gerät lässt sich nicht aufs Zuschauen beschränken, deshalb gibt ein Link, der eines enthält, volle Kontrolle.
- **Die Sitzungen dieses Links aufzeichnen**: zeichnet die Sitzungen des Links auf Geräten auf, die auf Wunsch aufgezeichnet werden. Geräte, die immer aufgezeichnet werden, werden ohnehin aufgezeichnet, und der Gast erfährt es, bevor die Sitzung startet. Siehe [Sitzungsaufzeichnungen](/docs/console/recordings#guest-links).

**Link erstellen** zeigt die Adresse zum Kopieren. Wer sie öffnet, sieht die Geräte des Links, bis wann er gilt und ob man den Bildschirm steuern oder nur zusehen darf. **Verbinden** öffnet ein Gerät im Viewer. Andere Geräte sind über den Link nicht zu sehen.

Ein hier erstellter Link funktioniert für beliebig viele Sitzungen, bis er abläuft. Die Web-Konsole hat keine Seite, die die erstellten Links auflistet; über die Kommandozeile (`neodesk guest-links list` und `neodesk guest-links revoke`, siehe [guest-links](/docs/command-line/reference/guest-links)) oder die API (`GET` und `DELETE /api/guest/access-links`) kannst du sie auflisten und vorzeitig beenden. Halte **Gültig für (Minuten)** trotzdem so kurz, wie die Aufgabe es zulässt.

Wähle in der Liste mehrere Geräte aus, um einen Link für alle zu erstellen, siehe [Mehrere Geräte auswählen](/docs/console/devices#selecting-several-devices).

Für jemanden, der nur diese Links verteilt, gibt es die Rolle **Gastlink-Aussteller**: Sie darf Geräte sehen und Gastlinks erstellen, sich aber nicht mit Geräten verbinden und nichts ändern. Siehe [Rollen](/docs/people/users-and-roles#roles). Ein Gerät, das sich über einen MeshAgent verbindet, hat außerdem einen eigenen **Gast-Desktop-Link** nur zum Ansehen, siehe [MeshAgent-Geräte](/docs/console/meshagent#using-a-meshagent-device).

Ein Gastlink endet mit dem Zugriff des Kontos, das ihn erstellt hat: Ist das Konto deaktiviert oder gelöscht, darf es keine Links mehr erstellen oder sieht es das Gerät nicht mehr, hört der Link auf, und eine Sitzung darüber endet. Ein Link mit begrenzten Nutzungen zählt jede Verbindung des Viewers, auch ein Neuladen. Der **Gast-Desktop-Link** eines MeshAgent-Geräts steht in derselben Liste auf der Kommandozeile und in der API und lässt sich dort zurücknehmen.
