---
title: Datenschutz
description: Was NeoDesk auf deinem Server und NeoDesk Desktop auf deinem Computer speichert, was die App sendet und welche Hosts sie kontaktieren, und wann.
order: 2
---

NeoDesk läuft auf einem Rechner, den du kontrollierst. Das Projekt betreibt keinen Dienst, der deine Geräte, Konten oder Sitzungen empfängt, und der Code schickt keine Analysedaten, Absturzberichte oder Nutzungsdaten an irgendwen. Diese Seite behandelt zuerst den Server und dann [NeoDesk Desktop](#desktop), die App auf deinem Computer: was sie speichern, was sie senden und jeden Host, den sie kontaktieren. Der Teil über den Server beschreibt den Code von NeoDesk {{VERSION}} aus [neo-stk/neodesk](https://github.com/neo-stk/neodesk); andere Builds können abweichen.

## Was auf deinem Server bleibt {#what-stays-on-your-server}

Die Datenbank, eine SQLite-Datei oder PostgreSQL, enthält:

- Geräte: ID, IP-Adresse, Hostname, Betriebssystem, Client-Version, wann das Gerät zuletzt online war, sowie seine Notizen und Tags
- Konten: Benutzername, E-Mail-Adresse, Anzeigename, Passwort-Hash, Rolle, Zwei-Faktor-Geheimnis und letzte Anmeldung
- die Adressbücher, die RustDesk-Clients abgleichen
- Gerätemetriken (Auslastung von CPU, Arbeitsspeicher und Festplatte), das Audit-Protokoll der Konsole, die Ereignisse des Servers und Aufzeichnungen über Verbindungen und Dateiübertragungen
- die Nachrichten, die im **Chat** geschickt werden

Der Server speichert Chatnachrichten so, wie sie geschrieben wurden. Sie sind nicht Ende-zu-Ende-verschlüsselt: Wer die Datenbank lesen kann, kann auch sie lesen. Die stündliche Bereinigung löscht sie nicht.

Die Konsole legt außerdem Dateien in ihrem Datenordner ab, etwa hochgeladene Bilder und Schriften, Dateien aus dem Chat und ihre eigenen Backups. [Backup und Wiederherstellung](/docs/operations/backup#what-to-back-up) listet jede Datei für jede Installationsart, und unter [Monitoring](/docs/operations/monitoring#how-long-records-are-kept) steht, wie lange der Server jede Art von Aufzeichnung aufbewahrt.

### Leerlaufzeit {#idle-time}

Die Apps können deinem Server mitteilen, wie lange niemand am Computer war, für [Warnregeln](/docs/console/alerts-and-automation#alert-rules) zur **Leerlaufdauer**. Sie tun es erst, wenn **Leerlaufzeit mit dem Server teilen** eingeschaltet ist.

- **Was gesendet wird:** die vollen Minuten, seit Tastatur oder Maus zuletzt benutzt wurden, mit dem Auslastungsbericht alle ein bis zwei Minuten. Was getippt wurde, welche Programme liefen und wer am Computer war, steht nicht darin. Die App sendet den Wert nur an einen Server, der angibt, ihn nicht zu speichern. Im Bericht steht außerdem, ob das Teilen an, aus oder auf diesem System nicht möglich ist, auch solange es aus ist.
- **Wofür:** Der Server vergleicht den Wert mit den Warnregeln, wenn er ankommt. Die Regeln nehmen nur „länger als“, ab 10 Minuten, damit die Warnungen nicht zeigen, wann jemand mit der Arbeit anfängt und aufhört.
- **Wer es sieht:** niemand, solange keine Regel eine Warnung auslöst. Die Warnung nennt die Zeit. Sie geht per E-Mail an die Empfänger der Regel und an ihre Kanäle, an andere Integrationen, die Warnungen bekommen, etwa Webhooks und Syslog, und Konten, die das Gerät sehen dürfen, lesen sie im Warnungsverlauf.
- **Wie lange es bleibt:** der Wert selbst gar nicht. Der Server merkt sich, seit wann eine Regel für ein Gerät zutrifft, und vergisst das, sobald jemand den Computer benutzt oder das Teilen endet. Geht der Computer vorher offline, bleibt der Vermerk, bis er wieder da ist oder bis der Computer oder die Regel gelöscht wird. Warnungen bleiben 90 Tage im Verlauf (siehe [Monitoring](/docs/operations/monitoring#how-long-records-are-kept)) und in E-Mails und Kanälen so lange, wie diese sie aufbewahren. Sie stehen auch im Log des Servers und in seinen Sicherungen.
- **Wie du es ausschaltest:** in der App unter **Einstellungen**, **Sicherheit**, **Berechtigungen**, hinter **Entsperren**. Dafür brauchst du Administratorrechte auf dem Computer oder die PIN zum Entsperren der App; hast du beides nicht, frag deinen Admin. Setzt es eine [Richtlinie](/docs/console/policies#idle-time), schaltet ein Admin es dort aus. Per Richtlinie einschalten kann es nur ein Server, dem ein Administrator erlaubt hat, den Computer zu verwalten. Warnungen, die es schon gibt, bleiben. Zieht der Computer auf einen anderen Server um oder bekommt sein Server einen neuen Schlüssel, endet die eigene Wahl der Person, und der Schalter ist aus. Die Einstellungen sagen dann, warum.

Ein Schalter gilt für alle, die den Computer benutzen, auch für Konten, die ihn nie gesehen haben. Die Einstellungen zeigen ihn; NeoDesk Companion hat keine Einstellungsseite und sagt es in einer Zeile unter **Hilfe holen**. **App-Aktivität mit dem Server teilen** ist ein eigener Schalter und schaltet das hier nicht ein.

Hier geht es um Menschen bei der Arbeit. Sag es ihnen, bevor du es einschaltest. Der Betriebsrat kann ein Mitbestimmungsrecht haben. Frag im Zweifel deine Datenschutzbeauftragte oder deinen Datenschutzbeauftragten.

## Was der Server von selbst kontaktiert {#what-the-server-contacts-on-its-own}

Diese Verbindungen entstehen, ohne dass jemand etwas tut.

### Die öffentliche IP-Adresse {#the-public-ip-address}

Bei jedem Start fragt der Server `https://checkip.amazonaws.com`, dann `https://api.ipify.org`, dann `https://ifconfig.me/ip` nach seiner öffentlichen IPv4-Adresse. Scheitert HTTPS, versucht er dieselben Hosts über einfaches HTTP. Clients bekommen diese Adresse als Relay-Adresse, außer `RELAY_SERVERS` oder die Einstellungen der Konsole nennen einen Relay-Server. Die Abfrage beim Start läuft auch dann, wenn einer genannt ist. Findet der Server keine öffentliche Adresse und ist kein Relay-Server genannt, fragt er alle 60 Sekunden erneut, bis er eine findet. Die letzte Antwort behält er in seiner eigenen Datenbank und nutzt sie beim nächsten Start, bis eine neue da ist.

Um seine Adresse im lokalen Netz zu erfahren, fragt der Server das Betriebssystem, welche Adresse es nutzen würde, um 8.8.8.8 zu erreichen. Dabei wird kein Paket verschickt.

### Zeitserver {#time-servers}

Alle 60 Sekunden fragt der Server jeden Zeitserver auf seiner Liste per NTP (UDP-Port 123) nach der Zeit und vergleicht sie mit seiner eigenen Uhr. Die Liste ist pool.ntp.org, time.google.com und time.cloudflare.com. Ändern kannst du sie unter **Einstellungen**, **Server**, **Zeit**, **Zeitserver** (siehe [Zeiteinstellungen](/docs/console/settings/time)) oder mit `NTP_SERVERS` in der env-Datei. Steht dein eigener Zeitserver auf der Liste, bleiben diese Abfragen in deinem Netz.

### Das lokale Netz {#the-local-network}

Die Konsole beantwortet Discovery-Anfragen auf UDP-Port 21119 (`DISCOVERY_PORT`), damit Apps im selben Netz sie finden. Sie antwortet nur Absendern aus einem lokalen Netz: Loopback, die privaten und Link-Local-Bereiche, Carrier-Grade NAT und die Netze der eigenen Schnittstellen des Servers. Die Antwort enthält den Namen des Rechners, die NeoDesk-Version, die Ports, den öffentlichen Schlüssel des Servers, die IPv4-Adressen des Servers und die Adresse der Konsole. Die Konsole sendet nichts, bis eine Anfrage eintrifft.

Ist `PANEL_MDNS` eingeschaltet, kündigt sich die Konsole außerdem per mDNS (UDP-Port 5353) als `_neodesk._tcp` an, mit Port, Adresse und Version. Ohne diese Einstellung gibt es keine Ankündigung.

## Was der Server kontaktiert, wenn jemand eine Funktion nutzt {#what-the-server-contacts-when-someone-uses-a-feature}

### Updates {#updates}

Wenn jemand **Einstellungen**, **Sicherungen und Updates**, **Updates** öffnet und wenn jemand auf **Jetzt prüfen** klickt, fragt die Konsole die API von GitHub (api.github.com) nach den Releases von neo-stk/neodesk oder des Repositorys, das `UPDATE_GITHUB_OWNER` und `UPDATE_GITHUB_REPO` nennen. Sie behält die Antworten zwei Minuten lang. **Install Update** lädt das Release von github.com und den Datei-Hosts von GitHub herunter.

Die Anfragen tragen den User-Agent `NeoDesk-Console/<version>` und keine Kennung deiner Installation. GitHub sieht die IP-Adresse des Servers, wie bei jedem Download. Ein Token in `UPDATE_GITHUB_TOKEN` oder `GITHUB_TOKEN` geht nur an api.github.com. Siehe [Aktualisieren](/docs/operations/updating#the-updates-page-in-the-console).

### Client-Downloads für Einladungen {#client-downloads-for-invites}

Ein Einladungslink aus **Computer hinzufügen** oder **Schnellhilfe** öffnet eine Seite, auf der die App zum Download bereitsteht, NeoDesk Companion. Ein System ohne Paket des Companions bekommt NeoDesk Desktop, und die Seite einer Einladung lässt sich darauf umstellen. Um sie zu füllen, sucht der Server höchstens alle sechs Stunden das neueste Release von neo-stk/neodesk-client auf GitHub. Ein Paket lädt er herunter, wenn es zum ersten Mal jemand anfordert, prüft es gegen die signierten Prüfsummen des Releases und legt es in seinem Datenordner ab. `NEODESK_CLIENT_REPO` nennt ein anderes Repository. Mit `NEODESK_CLIENT_RELEASE_DIR` nimmt der Server die Pakete aus diesem Ordner und fragt GitHub nicht.

### Releases von NeoDesk Companion {#neodesk-companion-releases alias=support-agents}

Der Server sucht alle sechs Stunden auf GitHub nach einem neuen signierten Release des Companions bei neo-stk/neodesk-client, oder im Repository, das `NEODESK_COMPANION_RELEASE_REPO` nennt, und importiert es. Ein Admin kann das mit **Neue Versionen automatisch importieren** auf dem Tab **Companion** unter **Verwalten**, **Geräte hinzufügen** ausschalten; **Neueste Version importieren** dort importiert sofort, auch dann. Installierte Companions laden ihre Updates nur von deinem Server, nie von GitHub, und teilen ihm mit, welche Version sie haben.

### E-Mail {#mail}

Die Konsole verschickt E-Mails nur über den Mailserver, der unter **Einstellungen**, **Integrationen und E-Mail**, **E-Mail** oder in `SMTP_HOST` eingestellt ist (siehe [E-Mail-Einstellungen](/docs/console/settings/email) und [Konfiguration](/docs/operations/configuration#mail)). Sie verschickt Alarme, Hilfeanfragen von Geräten sowie Einladungs- und Schnellhilfe-Links, die jemand per E-Mail verschicken will. Der Verbindungstest meldet sich am Mailserver an, ohne eine E-Mail zu verschicken. Ohne Mailserver verschickt die Konsole keine E-Mails.

### Schriften {#fonts}

Wählt jemand unter **Einstellungen**, **Erscheinungsbild**, **Darstellung** (siehe [Darstellungs-Einstellungen](/docs/console/settings/appearance#fonts)) eine Schrift aus **Google Fonts**, lädt der Server sie von fonts.googleapis.com und fonts.gstatic.com herunter. Danach liefert die Konsole die Schrift selbst aus.

### Anmeldeanbieter {#sign-in-providers}

Mit Single Sign-on spricht der Server mit den Adressen des Anbieters, wenn sich jemand anmeldet und wenn jemand auf **Discovery testen** klickt. Ist **Automatische Discovery** an, holt er außerdem beim Start das Discovery-Dokument des Anbieters, und zwar alle zwei Minuten, bis er eines bekommt. Schickt der Anbieter bei der Anmeldung eine Bildadresse mit, lädt die Konsole das Bild herunter und speichert es als Bild des Kontos. Siehe [Single Sign-on mit OIDC](/docs/people/oidc).

Mit LDAP oder Active Directory verbindet sich der Server mit dem Verzeichnisserver, wenn sich jemand mit einem Verzeichniskonto anmeldet oder die Einstellungen testet. Siehe [LDAP und Active Directory](/docs/people/ldap).

### Hosts, die ein Admin einträgt {#hosts-an-administrator-names}

Diese Funktionen erreichen nur die Adressen, die jemand in der Konsole einträgt:

- [Netzwerküberwachung](/docs/console/network-monitoring) pingt die Ziele, öffnet ihre Ports oder ruft ihre URLs ab.
- [Netzwerk-Tools](/docs/console/network-tools) prüft Zertifikate und fragt DNS-Einträge der Namen ab, die du einträgst.
- [RDP- und VNC-Ziele](/docs/console/remote-targets) verbinden sich über guacd mit den RDP- und VNC-Hosts, die du hinzufügst.
- Wake-on-LAN sendet einen Broadcast im eigenen Netz des Servers.

## Was der Browser lädt {#what-the-browser-loads}

Die Seiten der Konsole tragen eine Content-Security-Policy, nach der der Browser Skripte, Styles, Schriften und Bilder nur von der Konsole laden und sich mit nichts anderem verbinden darf. Die Links der Konsole zu GitHub, etwa zum Projekt und zu den Releases von RustDesk, sind einfache Links: Es wird nichts gesendet, bis jemand auf einen davon klickt.

## Installer und Docker {#installers-and-docker}

Die Installationsskripte laden NeoDesk von GitHub herunter, und die Docker-Compose-Dateien ziehen das Image `ghcr.io/neo-stk/neodesk`. Fehlt Docker, lädt `neodesk-docker.sh` das Installationsskript von Docker von get.docker.com herunter. Ein Build aus dem Quellcode lädt Go von go.dev, Go-Module von proxy.golang.org und die npm-Pakete der Web-App herunter.

Mit [HTTPS mit Let's Encrypt](/docs/getting-started/docker#https-with-lets-encrypt) zieht die Compose-Datei außerdem das Image `traefik` von Docker Hub. Traefik fragt Let's Encrypt (acme-v02.api.letsencrypt.org, oder mit `--letsencrypt-staging` dessen Staging-Server) nach dem Zertifikat und jeder Erneuerung und gibt dabei die E-Mail-Adresse aus `--email` als Kontakt an. Die eigene Update-Prüfung und die Nutzungsstatistik von Traefik sind ausgeschaltet.

Auch die Installer fragen nach der öffentlichen IP-Adresse des Servers:

| Wo | Hosts, die gefragt werden, in dieser Reihenfolge |
|---|---|
| `neodesk.sh` unter Linux | ifconfig.me, icanhazip.com |
| `neodesk.ps1` unter Windows | ipv4.icanhazip.com, ifconfig.me, icanhazip.com |
| Das Docker-Image, bei jedem Start, solange `RELAY_SERVERS` leer ist | checkip.amazonaws.com, api.ipify.org, ifconfig.me |

## NeoDesk Desktop {#desktop}

Dieser Teil handelt von der App auf deinem Computer. Er beschreibt NeoDesk Desktop 1.8.1 aus [neo-stk/neodesk-client](https://github.com/neo-stk/neodesk-client). Hinter der App steht kein Server von uns: Geräte, Konten und Sitzungen laufen über den NeoDesk-Server, den du oder jemand für dich eingerichtet hat. Wer ihn betreibt, entscheidet, was mit den Daten darauf passiert. Frag dort nach der Datenschutzerklärung. Solange kein Server eingestellt ist, meldet sich die App nirgends an.

### Was die App auf deinem Computer speichert {#desktop-storage}

- **Identität:** die ID des Computers und sein Schlüsselpaar.
- **Passwörter für diesen Computer:** das permanente Passwort als Hash mit Salt, die PIN zum Entsperren und das Zwei-Faktor-Geheimnis verschlüsselt. Das Einmalpasswort wird nie auf die Festplatte geschrieben.
- **Computer, mit denen du verbunden warst:** ID, Name, System, Ansichtseinstellungen und Tunnel. Ein Passwort bleibt nur gespeichert, wenn du **Passwort merken** ankreuzt, und dann verschlüsselt.
- **Anmeldung an deinem Server:** das Anmelde-Token, dein Name und Bild, das eigene Token des Geräts und eine verschlüsselte Kopie deines Adressbuchs.
- **Im Netzwerk gefundene Computer:** ID, Name, angemeldete Person, System, IP- und MAC-Adresse.
- **Logs:** eine Datei pro Tag, bis zu 90 Dateien je Teil der App. Darin stehen IDs und IP-Adressen von Computern, die sich verbunden haben, und es können Pfade übertragener Dateien darin stehen.
- **Aufzeichnungen,** wenn du eine Sitzung aufzeichnest oder eine Regel es verlangt. Automatisch wird nur aufgezeichnet, wenn du oder die Regel deines Servers das einschaltet.
- **Berichte, die dein Server noch nicht bekommen hat:** verschlüsselt, bis zu 7 Tage.

Was hier verschlüsselt ist, ist an diesen Computer gebunden. Das schützt eine kopierte Datei, aber nicht vor jemandem, der diesen Computer mit deinem Konto benutzen kann. Das Anmelde-Token und das Token des Geräts sind nicht verschlüsselt.

| System | Einstellungen | Logs |
|---|---|---|
| Windows, dein Konto | `%APPDATA%\NeoDesk Desktop\config` | `%APPDATA%\NeoDesk Desktop\log` |
| Windows, der Hintergrunddienst | `%ProgramData%\NeoDesk Desktop\config` | `%ProgramData%\NeoDesk Desktop\log` |
| Linux | `~/.config/neodeskdesktop` | `~/.local/share/logs/NeoDesk Desktop` |
| macOS | `~/Library/Preferences` | `~/Library/Logs/NeoDesk Desktop` |

Aufzeichnungen deiner eigenen Sitzungen liegen im Ordner `NeoDesk Desktop` bei deinen Videos. Aufzeichnungen von Sitzungen auf diesem Computer liegen unter Windows in `C:\ProgramData\NeoDesk Desktop\recording`. Die Einstellungen zeigen beide Ordner.

### Was die App an deinen Server sendet {#desktop-server}

- **Um gefunden zu werden:** ID, Maschinen-ID, öffentlicher Schlüssel, Hostname, System und App-Version. Der Server sieht die IP-Adresse des Computers.
- **Über den Computer:** Prozessor, Arbeitsspeicher, Architektur, Betriebssystem, Hostname, Domäne und angemeldete Person, dazu alle ein bis zwei Minuten die Auslastung von Prozessor, Arbeitsspeicher, Festplatte und Netzwerk.
- **Über Sitzungen auf diesem Computer:** wer verbunden war, mit ID, Name, IP-Adresse und Art der Anmeldung, wann die Sitzung anfing und endete, und Pausen darin. Bei einer Dateiübertragung der Ordner, die Zahl der Dateien sowie Namen und Größen der zehn größten. Nicht, was in den Dateien steht. Auch fehlgeschlagene und blockierte Versuche werden gemeldet.
- **Blockierte und protokollierte Dateien**, nur wenn eine [Datenschutzrichtlinie](/docs/console/data-protection) für den Computer gilt: die Richtlinie, die Richtung und die Zahl der Dateien. Die Namen von bis zu 20 Dateien nur, wenn die Richtlinie das verlangt.
- **Wenn ein Administrator dem Server erlaubt, diesen Computer zu verwalten,** oder das zurücknimmt: die Zeit, wie es geschah, das Konto des Administrators auf dem Computer, wenn die App es kennt, und die Sitzungen, die gerade offen sind.
- **Wenn du dich anmeldest:** Benutzername und Passwort oder die Anmeldung deines Anbieters, danach dein Adressbuch.
- **Support-Chat:** die Nachrichten und Dateien, die du dort schickst.
- **App-Aktivität:** die Namen der benutzten Programme und wie lange, nie die Fenstertitel. Aus, bis **App-Aktivität mit dem Server teilen** eingeschaltet wird. Die [Leerlaufzeit](#idle-time) hat einen eigenen Schalter und ist ebenfalls aus.
- **Aufzeichnungen** von Sitzungen auf diesem Computer, nur wenn die Aufzeichnungsregel des Servers sie verlangt.

Erlaubt ein Administrator dieses Computers dem Server, ihn zu verwalten, können die Betreiber des Servers darauf auch Skripte ausführen, seine Dateien öffnen, sein Systemprotokoll lesen, seine Einstellungen ändern und ein Passwort für den unbeaufsichtigten Zugriff setzen. Die Listen der laufenden Programme und Dienste bekommen sie auch ohne das.

Nimm einen Server mit HTTPS. Über einfaches HTTP lassen sich Anmeldungen und die Daten über den Computer unterwegs mitlesen.

Wie lange der Server diese Daten aufbewahrt, steht unter [Monitoring](/docs/operations/monitoring#how-long-records-are-kept).

### Was mit den Daten einer Sitzung passiert {#desktop-sessions}

Bei einer Sitzung zwischen zwei Apps gehen Bildschirm, Ton, Tastatur und Maus, Zwischenablage, Dateien und der Chat der Sitzung direkt von einem Computer zum anderen. Gibt es keinen direkten Weg, laufen sie über das Relay. Das gehört zu deinem Server oder ist eines, das sein Betreiber eingetragen hat.

Die Sitzung ist zwischen den beiden Computern verschlüsselt. Server und Relay reichen sie weiter, ohne sie lesen zu können. Sie sehen, welche Computer verbunden sind, ihre Adressen, wann, und wie viele Daten fließen. Dein Server bürgt für den Schlüssel des anderen Computers; darin vertraust du seinem Betreiber. Vom Bildschirm, den Eingaben, der Zwischenablage und den Dateien behält der Server nichts, außer den Berichten oben und Aufzeichnungen, die seine Regel verlangt.

Eine installierte App lehnt unverschlüsselte Sitzungen auf diesem Computer ab. Kann eine Verbindung zu einem anderen Computer nicht verschlüsselt werden, etwa über dessen IP-Adresse, fragt dich die App vorher.

Der Computer, mit dem du dich verbindest, bekommt deine ID, deinen Namen, dein System und dein Bild.

### Wer sich verbinden kann und was du abschalten kannst {#desktop-control}

- Jemand kommt herein, wenn du es am Bildschirm erlaubst, oder mit dem Einmalpasswort oder einem permanenten Passwort. Eine neue Installation hat kein permanentes Passwort. Die Richtlinie einer Organisation kann jedes Mal deine Zustimmung verlangen oder die eigenen Leute ohne sie hereinlassen.
- Während einer Sitzung steht in einer Leiste am Bildschirm, wer verbunden ist und ob aufgezeichnet wird. **Sitzung beenden** beendet sie sofort.
- Unter **Einstellungen**, **Sicherheit** kannst du Tastatur und Maus, Zwischenablage, Dateiübertragung, Ton, Kamera, Terminal, Tunnel, Neustart und Aufzeichnung einzeln abschalten. Sie sind anfangs an.
- Ist **Verbindungen zu diesem Computer erlauben** aus, kann sich niemand verbinden.
- Im lokalen Netzwerk antwortet eine installierte App anderen NeoDesk-Apps, die nach Computern suchen, mit ID, Name, angemeldeter Person, System und MAC-Adresse. **Im lokalen Netzwerk verbergen** schaltet das ab.

### Andere Hosts, die die App kontaktiert {#desktop-hosts}

| Host | Wann | Was er bekommt |
|---|---|---|
| github.com, api.github.com und die Datei-Hosts von GitHub | Um nach Updates zu suchen und sie zu laden, beim Start der App und bei einer installierten App auch im Hintergrund | Deine IP-Adresse und den Namen der App, keine ID |
| stun.l.google.com, stun.cloudflare.com, stun.nextcloud.com | Um die öffentliche IPv6-Adresse des Computers zu erfahren, beim Start des Dienstes der App und vor manchen Verbindungen; für IPv4 nur, wenn **Direkte Verbindungen** an ist | Deine IP-Adresse |
| api.telegram.org | Nur, wenn du Telegram für Zwei-Faktor-Codes einrichtest | Den Code und das Token deines Bots |
| Adressen, die dein Server für sein Logo oder das Bild einer Person nennt | Wenn die App sie anzeigt | Deine IP-Adresse |

Damit die App GitHub nicht mehr fragt, schalte **Beim Start nach Updates suchen** und **Updates automatisch installieren** aus. Ist ein Proxy oder WebSocket eingestellt, fragt die App die STUN-Server nicht. Links zu unserer Website, zur Doku und zu GitHub öffnen sich im Browser, wenn du sie anklickst.

Die App hat keine Werbung, keine Analyse und keine Absturzberichte.

### Die Daten löschen {#desktop-delete}

- **Löschen** im Menü eines Computers entfernt ihn mit seinem gemerkten Passwort. **Gespeichertes Passwort löschen** entfernt nur das Passwort.
- Abmelden entfernt das Anmelde-Token und deinen Namen.
- Aufzeichnungen und Logs bleiben, bis du die Dateien in den Ordnern oben löschst. Bei den Logs fällt die älteste Datei weg, wenn es mehr als 90 sind.
- Deinstallieren entfernt das Programm und seinen Dienst, lässt aber Einstellungen, Schlüssel, Logs und Aufzeichnungen liegen, damit eine neue Installation ihre ID behält. Lösche danach die Ordner oben, um sie zu entfernen. Unter Debian und Ubuntu entfernt `apt purge` die Einstellungen des Dienstes.
- Was der Server über den Computer hat, löscht sein Betreiber in der Konsole.

## Eine Verbindung melden, die hier fehlt {#report-a-connection-this-page-misses}

Stellst du fest, dass NeoDesk einen Host kontaktiert, den diese Seite nicht nennt, melde das so, wie es [SECURITY.md](https://github.com/neo-stk/.github/blob/main/SECURITY.md) beschreibt, und nicht in einem öffentlichen Issue.

## Diese Website {#this-website}

neode.sk zählt seine Besuche mit [Umami](https://umami.is), einem Open-Source-Analysewerkzeug, das wir selbst auf unserem Server in Deutschland betreiben, unter stats.neode.sk. Die Daten gehen an niemanden sonst.

- Keine Cookies und nichts im Speicher deines Browsers.
- Pro Seitenaufruf speichern wir die Seite und ihren Titel, die Seite, von der du kamst, deinen Browser, dein Betriebssystem, die Geräteart, die Bildschirmgröße und die Sprache sowie Land, Region und Stadt, auf die deine IP-Adresse zeigt.
- Deine IP-Adresse wird nicht gespeichert. Der Statistik-Server führt kein Zugriffsprotokoll. Umami nutzt die Adresse nur, solange es den Seitenaufruf verarbeitet: Zusammen mit dem User-Agent deines Browsers und einem Wert, der sich jeden Tag ändert, macht es daraus eine Besucher-ID. So können wir Besucher pro Tag zählen, aber niemanden von einem Tag zum nächsten verfolgen.
- Die Adresse im Browser wird ohne den Teil nach `?` oder `#` gespeichert.
- Wenn dein Browser Do Not Track oder Global Privacy Control sendet, wird nichts gespeichert.
- beta.neode.sk zeichnet nichts auf.

Der Webserver von neode.sk selbst protokolliert wie die meisten Webserver jeden Aufruf mit der IP-Adresse und löscht diese Protokolle nach 90 Tagen; Kopien in unserer verschlüsselten nächtlichen Sicherung bleiben bis zu vier Monate erhalten.
