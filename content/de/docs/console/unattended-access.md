---
title: Unbeaufsichtigter Zugriff und Wake-on-LAN
description: Ein Gerät ohne jemanden davor erreichen, mit einem permanenten Passwort in NeoDesk oder RustDesk, und einen schlafenden Computer wecken.
order: 10
seoTitle: Unbeaufsichtigter Zugriff mit RustDesk und NeoDesk
---

Unbeaufsichtigter Zugriff heißt, sich mit einem Gerät zu verbinden, wenn niemand da ist, der die Verbindung annimmt. Das geht über ein permanentes Passwort, das auf dem Gerät selbst gesetzt wird, in NeoDesk Desktop oder im normalen RustDesk. Computer mit [NeoDesk Companion](/docs/console/companion#unattended-access) brauchen kein Passwort, weil der Server bestätigt, wer sich verbindet. Diese Seite zeigt, wo du dieses Passwort setzt, wie die Konsole dir hilft, es zu teilen, und wie du einen schlafenden Computer aufweckst.

## Das permanente Passwort setzen {#set-the-permanent-password}

Die Konsole setzt das permanente Passwort eines aktuellen NeoDesk Desktop oder NeoDesk Companion, eingetippt oder erzeugt, für einen oder viele Computer: siehe [Gerätepasswörter](/docs/console/device-passwords). In RustDesk oder einem älteren NeoDesk Desktop kann sie es nicht setzen; setze es auf diesen Geräten auf einem der Wege unten. Wie das Gerät eine Sitzung annimmt, legst du auf dem Gerät fest, außer die Richtlinie der Organisation entscheidet es für einen beigetretenen NeoDesk Desktop, siehe [Freigabe von Sitzungen aus der Richtlinie](#session-approval-from-the-policy). Eine Einladung aus [Computer hinzufügen](/docs/console/add-a-computer) setzt in NeoDesk Desktop den Server, den Schlüssel und das Geräte-Token, aber kein Passwort. Strategien, die Einstellungen, die der Server an Clients schickt, enthalten nur Berechtigungen für Sitzungen, etwa Dateiübertragung und Zwischenablage.

### In NeoDesk Desktop {#in-neodesk-desktop alias=in-the-neodesk-client}

Desktop muss installiert sein: Ein nicht installiertes NeoDesk Desktop nimmt Verbindungen nur an, solange sein Fenster offen ist. Eine Einladung installiert es, wenn die Seite auf NeoDesk Desktop umgestellt ist.

Installierst du Desktop unter Linux oder auf dem Mac zum ersten Mal, übernimmt es, was die Person eingestellt hatte, die es installiert. Das permanente Passwort, die Zwei-Faktor-Authentifizierung und andere gesperrte Einstellungen kommen nur von einem Administrator mit. Ein Proxy kommt von allen mit, wenn die API-Adresse des Servers mit `https://` beginnt oder noch kein Server eingerichtet ist; sonst bleibt er weg, und ein Administrator trägt ihn unter **Einstellungen**, **Server** ein. Die Startseite sagt, wenn etwas fehlt, und ein Administrator legt es in den Einstellungen noch einmal fest. Einstellungen, die den Zugriff nur einschränken, etwa erlaubte Adressen oder **Sitzung mit einem Klick bestätigen**, kommen von allen mit. Ändere sie am Computer selbst, wenn du aus der Ferne nicht mehr hineinkommst. Ein Update behält alles.

Administratoren sind unter Linux root und die Mitglieder von `sudo` oder `wheel`. Ein Konto, das nur in sudoers steht, zählt nicht dazu.

1. Öffne in NeoDesk Desktop **Einstellungen**, dann **Sicherheit**. In einem installierten Desktop ist die Seite zuerst gesperrt: Klicke auf **Entsperren** und bestätige mit Administratorrechten oder, wenn eine gesetzt ist, mit deiner PIN.
2. Wähle im Abschnitt **Passwort**, wie eine Sitzung angenommen wird. **Sitzung mit Klick und Passwort bestätigen**, der Standard, nimmt das Passwort oder einen Klick auf **Erlauben** am Computer. **Sitzung mit Passwort bestätigen** nimmt nur das Passwort. **Sitzung mit einem Klick bestätigen** nimmt gar kein Passwort, dann muss jemand am Computer sein.
3. Wähle, welches Passwort gilt: **Permanentes Passwort verwenden** oder **Beide Passwörter verwenden**, der Standard, bei dem das Einmalpasswort weiter gilt.
4. Klicke auf **Permanentes Passwort festlegen** und gib das Passwort zweimal ein. Es braucht mindestens 8 Zeichen, mit einer Ziffer, einem Groß- und einem Kleinbuchstaben.

Desktop zeigt das permanente Passwort danach nicht mehr an.

Ein Administrator kann das Passwort in einem installierten Desktop auch auf der Kommandozeile setzen, zum Beispiel aus einem Werkzeug zur Softwareverteilung. Unter Windows, in PowerShell als Administrator, mit dem Client in seinem Standardordner und dem Passwort anstelle von `<permanent-password>`:

```powershell
Start-Process -FilePath "$env:ProgramFiles\NeoDesk Desktop\neodesk.exe" -ArgumentList @('--password', '<permanent-password>') -Wait -NoNewWindow
```

Unter Linux, wieder mit dem Passwort anstelle von `<permanent-password>`:

```bash
sudo neodesk --password '<permanent-password>'
```

Dasselbe Programm setzt die beiden anderen Wahlen mit `--option`: `--option approve-mode password` ist **Sitzung mit Passwort bestätigen**, und `--option verification-method use-permanent-password` ist **Permanentes Passwort verwenden**.

Das **Windows-Installationsskript (Intune)** der Konsole erreicht NeoDesk Desktop nicht: Es startet `rustdesk.exe` aus dem RustDesk-Ordner, für das normale RustDesk.

### Im normalen RustDesk {#in-stock-rustdesk}

Setze das Passwort in RustDesk auf dem Gerät, oder setze es beim Ausrollen mit dem Windows-Installationsskript. Öffne dazu auf **Start** unter **Client-Einrichtung** das Menü **Mehr** und wähle **Windows-Installationsskript (Intune)**. Das Skript endet mit zwei auskommentierten Zeilen:

```powershell quoted
# Optional unattended password:
# Start-Process -FilePath $RustDesk -ArgumentList @('--password', 'YourPermanentPassword') -Wait -NoNewWindow
```

Entferne das `#` am Anfang der zweiten Zeile und setze für `YourPermanentPassword` das Passwort ein. Jeder Computer, auf dem das Skript läuft, bekommt dann dieses Passwort. Wer das Skript lesen kann, kann auch das Passwort lesen; bewahre es deshalb so auf, dass nur Administratoren es sehen. [Viele Computer auf einmal einrichten](/docs/getting-started/connect-a-client/many-computers) erklärt den Rest des Skripts.

## Freigabe von Sitzungen aus der Richtlinie {#session-approval-from-the-policy}

NeoDesk Desktop folgt **Freigabe von Sitzungen** und **Mitarbeiter, die sich ohne Nachfrage verbinden dürfen** in den [Richtlinien](/docs/console/policies) seiner Organisation, wenn es beigetreten ist und die Konsole über HTTPS läuft. Es liest sie alle fünf Minuten. Das normale RustDesk tut das nicht.

| Freigabe von Sitzungen | Was NeoDesk Desktop tut |
|---|---|
| **Immer fragen** | Jede Sitzung braucht jemanden am Computer, der auf **Erlauben** klickt. Die App lehnt eine Anmeldung mit Passwort ab, auch mit dem permanenten Passwort, und sagt dem Anrufer, er soll sich ohne Passwort verbinden und warten. |
| **Unbetreut: ohne Rückfrage verbinden** oder **Betreut** mit **Unbeaufsichtigten Zugriff aktivieren** in der Zugriffsrichtlinie des Geräts | Mitarbeiter, die der Server bestätigt, kommen ohne Nachfrage und ohne Passwort hinein, im Zeitplan der Zugriffsrichtlinie und nach den Listen der Mitarbeiter, wie bei [NeoDesk Companion](/docs/console/companion#what-you-set) beschrieben. Alle anderen gehen über die eigenen Einstellungen der App. |
| **Betreut: die Person am Gerät muss zustimmen** ohne unbeaufsichtigten Zugriff oder nicht festgelegt | Die eigenen Einstellungen der App entscheiden, wie bisher. |

Schaltet der Server den unbeaufsichtigten Zugriff für einen Computer aus (**Immer fragen**, oder eine Zugriffsrichtlinie ohne **Unbeaufsichtigten Zugriff aktivieren**), beendet NeoDesk Desktop bei seinem nächsten Heartbeat auch die Sitzungen, die sein permanentes Passwort hereingelassen hat. In einer aktuellen NeoDesk-App sieht der Anrufer „Diese Sitzung wurde beendet: Die IT dieses Computers hat den Zugriff ohne Nachfrage ausgeschaltet.“; RustDesk und ältere NeoDesk-Apps zeigen „Session ended: unattended access to this computer is not allowed any more.“ und verbinden sich nicht von selbst neu. Ein TCP- oder RDP-Tunnel schließt einfach. Die [Audit-Datei des Geräts](/docs/operations/device-audit-file) schreibt das Ende mit dem Grund `policy`. Sitzungen, die das Einmalpasswort hereingelassen hat oder die am Computer angenommen wurden, bleiben.

Solange **Immer fragen** oder der bestätigte Weg gilt, steht auf der Seite **Einstellungen**, **Sicherheit** der App oben im Abschnitt **Passwort**: „Die Richtlinie deiner Organisation legt fest, wie Sitzungen auf diesem Computer angenommen werden.“ Die eigenen Einstellungen der Person bleiben, wie sie sind, und gelten wieder, sobald die Richtlinie nicht mehr entscheidet.

## Das Passwort mit deinem Team teilen {#share-the-password-with-your-team}

Wer sich im RustDesk-Client mit seinem Konto anmeldet, kann das Passwort eines Geräts vom Server bekommen und muss es nicht eintippen. Füge das Gerät als Kontakt zum gemeinsamen Adressbuch einer Organisation hinzu und wähle beim Kontakt **Passwort setzen**. Das Passwort muss mit dem übereinstimmen, das auf dem Gerät gesetzt ist. [Das gemeinsame Adressbuch](/docs/people/organizations#the-shared-address-book) erklärt, wer es bekommt.

**Verbinden** in NeoDesk Viewer, der im Browser läuft, nutzt dieses Passwort ebenfalls, für Mitglieder der Organisation, auch wenn das Gerät ihr nicht zugewiesen ist. Der Server beantwortet die Passwortfrage des Geräts selbst, sodass der Browser das Passwort nie bekommt. Lehnt das Gerät es ab, sagt der Viewer das und fragt einmal nach dem Passwort. Die Konsole, die Kommandozeile und MCP zeigen das gespeicherte Passwort nicht: ihr Befehl `devices connect-password` sagt nur, ob eines gespeichert ist. Der Server hält diese Passwörter verschlüsselt mit der Schlüsseldatei, die [Gespeicherte Anmeldung](/docs/console/saved-sign-in#where-the-details-are-kept) beschreibt.

## Am Sperrbildschirm anmelden {#sign-in-at-the-lock-screen}

Das Gerätepasswort bringt dich zum Bildschirm des Computers, und der kann ein gesperrter Windows-Desktop sein. Die [gespeicherte Anmeldung](/docs/console/saved-sign-in) hält Namen und Passwort eines Windows-Kontos für ein Gerät bereit, und der Viewer meldet sich damit am Sperrbildschirm an.

Abgesehen von der Richtlinie der Organisation entscheidet der Client auf dem Gerät, NeoDesk oder RustDesk, ob eine Verbindung das Passwort braucht oder jemanden am Gerät, der sie annimmt. Das normale RustDesk prüft die Zugriffsrichtlinie eines Geräts, also Zeitplan und erlaubte Operatoren, nicht. NeoDesk Desktop und [NeoDesk Companion](/docs/console/companion#unattended-access) prüfen sie für Mitarbeiter, die der Server bestätigt.

## Terminal unter Linux {#terminal-on-linux}

Eine Terminal-Sitzung auf einem Linux-Computer läuft als das Konto, das am Bildschirm des Computers angemeldet ist. Solange der Computer den Anmeldebildschirm zeigt, öffnet NeoDesk Desktop überhaupt kein Terminal, egal unter welchem Konto der Anmeldebildschirm läuft, und die Sitzung endet mit „Für den Fernzugriff aufs Terminal muss eine Desktop-Sitzung aktiv sein". Ein root-Terminal öffnet sich nur, solange root selbst am Bildschirm des Computers angemeldet ist. [NeoDesk Headless](/docs/console/servers-without-a-desktop) öffnet seine Terminals als sein Shell-Konto.

## Wake-on-LAN {#wake-on-lan}

Die Konsole kann einen schlafenden Computer mit einem Wake-on-LAN-Paket wecken. Das Paket ist ein Broadcast und erreicht deshalb nur Computer in dem Netzwerk, in das es gesendet wird. Steht der Computer an einem [Standort](/docs/operations/sites-and-relay-nodes#wake-on-lan-at-a-site), dessen Relay-Knoten online ist, sendet der Knoten es in das Netzwerk des Standorts. Für jeden anderen Computer sendet es der Server, in sein eigenes Netzwerk.

1. Öffne **Support**, dann [Netzwerk-Tools](/docs/console/network-tools).
2. Öffne im Tab **Netzwerk** den Punkt **Wake-on-LAN**.
3. Gib die **MAC-Adresse** des Computers ein, zum Beispiel `AA:BB:CC:DD:EE:FF`.
4. Lass **Broadcast-Adresse** leer, um das Paket an `255.255.255.255` zu senden, oder gib die IPv4-Broadcast-Adresse des Netzwerks ein, in dem der Computer steht, etwa `192.168.1.255`.
5. Klicke auf **Weckpaket senden**.

![Die Netzwerk-Tools mit geöffnetem Wake-on-LAN und eingetragener MAC-Adresse](shot:wake-on-lan)

Die Konsole zeigt danach, von wo das Paket ausging:

- Der Relay-Knoten am Standort des Computers hat es gesendet. Das passiert, wenn ein Gerät, das du sehen darfst, die MAC-Adresse in seinem Inventar gemeldet hat und an einem Standort steht, dessen Relay-Knoten online ist. Die **Broadcast-Adresse** wird dann nicht benutzt: Der Knoten sendet in jedes Netzwerk, in dem er ist.
- Der Server hat es an UDP-Port 9 der Broadcast-Adresse gesendet. Die Konsole nennt den Grund: Kein Computer an einem Standort hat diese Adresse, der Computer gehört zu keinem Standort, der Standort hat keinen Relay-Knoten, oder sein Knoten ist offline oder braucht ein Update.

Das Werkzeug braucht die Berechtigung **Mit Geräten verbinden**, die Konten mit den Rollen Super-Admin, Globaler Administrator und Remote-Operator standardmäßig haben. Jedes Paket steht unter **Verwalten**, **Berichte und Protokoll**, **Audit-Protokoll**, mit der Adresse, dem Gerät, deinem Konto und dem Knoten, der es gesendet hat.

Ein Gerät, das sich über einen MeshAgent verbindet, hat **Aufwecken** in seinem Tab **Aktionen**. Solange der Agent offline ist, geht ein Wake-on-LAN-Paket hinaus, wenn der Server die MAC-Adresse des Geräts kennt: vom Relay-Knoten am Standort des Geräts, oder vom Server, wenn das Gerät keinen Standort hat oder der Knoten es nicht senden kann. Die Konsole zeigt, wer es gesendet hat. **Aufwecken** braucht die Berechtigung **Ein-/Ausschalten von MeshCentral-Agenten**, und jedes steht unter **Server-Ereignisse**, mit dem Gerät, deinem Konto und dem Knoten.
