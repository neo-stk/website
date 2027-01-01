---
title: Netzwerk-Tools
description: Einen Host anpingen, einen Port testen, Zertifikat oder DNS prüfen, einen Computer aufwecken und die Logs lesen, alles vom NeoDesk-Server aus.
order: 19
---

**Netzwerk-Tools** unter **Support**, **Sitzungen** sind Prüfungen und
Helfer, die auf dem NeoDesk-Server laufen, nicht auf deinem Computer. Ein Ping
oder eine Portprüfung zeigt, was der Server erreicht. Das hilft, wenn sich ein
Computer nicht verbinden kann oder ein Relay nicht antwortet.

![Die Seite Netzwerk-Tools auf dem Tab Netzwerk mit geöffneter TCP-Portprüfung: Port 443 von neode.sk ist offen](shot:network-tools)

Die Tools stehen in vier Tabs: **Netzwerk**, **Passwörter und Hashes**,
**Kodierung** und **Server**. Klicke auf ein Tool, um es zu öffnen, fülle sein
Formular aus und führe es aus; das Ergebnis steht neben dem Formular. Die
Adresse merkt sich den Tab, zum Beispiel `/toolkit#crypto`.

Die Tools, die sich irgendwohin verbinden (Ping, TCP-Portprüfung,
Zertifikatsprüfung, HTTP-Prüfung, DNS-Abfrage und DNS-Einträge), erreichen nie
Loopback-Adressen wie `localhost`, Link-Local-Adressen oder die
Metadatendienste von Clouds. Adressen in deinem privaten Netz, etwa
`192.168.1.10`, erreichen sie nur für Konten mit **Servereinstellungen
ändern**, das Konten mit den Rollen Super-Admin, Administrator und
Serveradministrator haben. Für alle anderen
Konten, auch Operatoren und globale Admins, lehnen sie eine private Adresse und
einen Namen ab, der auf eine zeigt, damit niemand über den Server in das Netz
schaut, in dem er steht. Für Wake-on-LAN gilt diese Grenze nicht.

## Die Tools {#the-tools}

| Tab | Tool | Was es tut | Braucht |
|---|---|---|---|
| Netzwerk | **Ping** | Ob der Server einen Host erreicht und wie schnell er antwortet | Mit Geräten verbinden |
| Netzwerk | **TCP-Portprüfung** | Ob ein Port auf einem Host Verbindungen vom Server annimmt | Mit Geräten verbinden |
| Netzwerk | **Zertifikatsprüfung** | Wer das TLS-Zertifikat einer Website ausgestellt hat, welche Namen es abdeckt und wann es abläuft | |
| Netzwerk | **HTTP-Prüfung** | Ob eine Webadresse antwortet, mit Statuscode und Antwortzeit. Namen mit Buchstaben wie ü gehen hier; für die anderen Werkzeuge gib die Form mit `xn--` ein | Mit Geräten verbinden |
| Netzwerk | **DNS-Abfrage** | Die IP-Adresse, zu der ein Name auf dem Server aufgelöst wird | Mit Geräten verbinden |
| Netzwerk | **DNS-Einträge** | Die A-, AAAA-, MX-, TXT- und NS-Einträge einer Domain | |
| Netzwerk | **Geschwindigkeitstest** | Wie schnell dein Browser 1 MB vom Server lädt | Metriken anzeigen |
| Netzwerk | **Wake-on-LAN** | Schickt ein Weckpaket an einen schlafenden Computer, vom Relay-Knoten an seinem Standort oder vom Server | Mit Geräten verbinden |
| Passwörter und Hashes | **Hash** | Der MD5-, SHA-1-, SHA-256- oder SHA-512-Hash eines Texts | |
| Passwörter und Hashes | **Passwortgenerator** | Ein zufälliges Passwort, auf dem Server erzeugt und nicht gespeichert | |
| Passwörter und Hashes | **JWT-Decoder** | Header und Payload eines JSON Web Tokens, ohne die Signatur zu prüfen | |
| Kodierung | **Base64**, **URL-Kodierung** | Wandelt Text in diese Kodierung um oder zurück | |
| Server | **Prozesse** | Die 15 Prozesse auf dem Server, die am meisten CPU brauchen | Servereinstellungen ändern |
| Server | **Speicherplatz** | Wie voll jedes Laufwerk des Servers ist | Metriken anzeigen |
| Server | **Datenbank** | Datenbanktyp, Größe, letzte Sicherung und Zeilen pro Tabelle | Servereinstellungen ändern |
| Server | **Docker-Container** | Die Container auf dem Server und ob sie laufen | Servereinstellungen ändern |
| Server | **Protokolle** | Die letzten Zeilen des Logs der Webkonsole oder des Servers | Servereinstellungen ändern |

Ein Tool ohne Eintrag unter **Braucht** steht jedem Konto offen, das die Seite
öffnen kann. Die Seite lässt die Tools weg, die deine Rolle nicht ausführen
darf, und einen Tab, in dem keines übrig bleibt. Mit reinem Lesezugriff auf die
Seite in deinem [Konsolenzugriff](/docs/people/permissions#console-access)
bleiben nur die Tools, die nur lesen: **Geschwindigkeitstest** und der Tab
**Server**.

## Wake-on-LAN {#wake-on-lan}

Gib die **MAC-Adresse** des Computers ein. **Broadcast-Adresse** kann leer
bleiben, dann gilt 255.255.255.255. Gehört die Adresse zu einem Gerät an einem
[Standort](/docs/operations/sites-and-relay-nodes#wake-on-lan-at-a-site), dessen
Relay-Knoten online ist, sendet der Knoten das Paket in das Netz des Standorts.
Sonst sendet es der Server, und es erreicht nur Computer im eigenen Netz des
Servers. Das Ergebnis zeigt, welcher der beiden Wege es war und warum. Siehe
[Unbeaufsichtigter Zugriff und Wake-on-LAN](/docs/console/unattended-access#wake-on-lan).
