---
title: NeoDesk und BetterDesk im Vergleich
description: NeoDesk ist als Fork von BetterDesk entstanden. Was beide teilen, worin sie sich unterscheiden, was BetterDesk besser kann und wie der Umzug aussieht.
order: 7
og: comparison
product: BetterDesk
logo: betterdesk.webp
---

BetterDesk ist ein selbst gehosteter Server für den RustDesk-Client von
UNITRONIX, mit einem Server in Go und einer Web-Konsole in Node.js. NeoDesk
ist als Fork von BetterDesk entstanden und seit dem 23. November 2026 ein
eigenständiges Projekt. Das meiste, was NeoDesk heute ausmacht, hat als Arbeit
von BetterDesk angefangen, und UNITRONIX hält weiterhin das Urheberrecht, das
NOTICE.md von NeoDesk nennt. Entsprechend viel haben die beiden gemeinsam: ein
Go-Programm statt hbbs und hbbr, die Client-API für den normalen
RustDesk-Client, LDAP und OIDC, Organisationen, NeoDesk Viewer im Browser,
MeshAgent-Geräte, RDP- und VNC-Hosts und CDAP. Diese Seite zeigt, wo sie sich
unterscheiden. Alles, was hier über BetterDesk steht, stammt aus seinem eigenen
Repository, den Wiki-Seiten, dem Changelog und den Releases, gelesen am
29. November 2026 und aufgeführt unter [Quellen](#sources).

## Für wen sich was eignet {#who-each-one-suits}

**BetterDesk** passt, wenn du das Originalprojekt und seinen Maintainer willst,
eine Shell auf dem Server und Dateibearbeitung direkt in der Konsole, den
Commercial Grant, mit dem Sponsoren eigene Patches privat halten dürfen, oder
einen Server unter FreeBSD, den BetterDesk als experimentell führt.

**NeoDesk** passt, wenn du ein einziges Go-Programm mit eingebauter Konsole
willst und kein Node.js auf dem Server, Updates, die nur signierte Releases
installieren, HTTPS gleich aus den Installern für Linux und Windows,
Kubernetes und Support-Links, die auf dem Rechner der anderen Person nichts
installieren. Es passt auch, wenn eine gestohlene Admin-Sitzung niemandem eine
Shell oder Schreibzugriff auf Dateien des Servers geben darf.

## Die Fakten nebeneinander {#the-facts-side-by-side}

| | NeoDesk | BetterDesk |
|---|---|---|
| Lizenz | AGPL-3.0. Ältere BetterDesk-Tags im Repository behalten die Lizenz, unter der sie erschienen sind | AGPL-3.0 ab v3.4.0. v3.3.x und älter bleiben unter Apache 2.0 |
| Urheberrecht | UNITRONIX, wie NOTICE.md es nennt | UNITRONIX (Krzysztof Nienartowicz) |
| Preis | Kostenlos | Kostenlos. Finanziert über GitHub Sponsors und Buy Me a Coffee |
| Commercial Grant | Keiner | Für GitHub-Sponsoren ab 50 US-Dollar im Monat und für Honorary Supporters |
| Neuestes stabiles Release | 3.6.0, 29. November 2026 | v3.6.0, 29. November 2026 |
| Server | Ein Go-Programm: ID-Server, Relay, Client-API und Web-Konsole in einem Prozess | Ein Go-Programm für ID-Server und Relay, dazu eine Web-Konsole in Node.js (Node.js 22) |
| Web-Konsole | Eine Svelte-App, ins Programm eingebaut. Port 3375; die Installer für Linux und Windows schalten HTTPS auf 5443 dazu | Node.js, auf Port 5000, unverschlüsseltes HTTP, solange du kein TLS einrichtest. Laut Doku soll 5000 nicht aus dem Internet erreichbar sein |
| Installation | Docker, Linux mit systemd (x86-64, arm64, armv7), 64-Bit-Windows, Kubernetes mit Helm-Chart oder Manifesten. Die Installer laden ein Release herunter | Docker (ein All-in-one-Container oder die ältere Aufteilung auf zwei Container), unter Linux ein Skript aus einem git clone, unter Windows ein PowerShell-Skript. FreeBSD experimentell, von Hand gebaut |
| Signierte Releases | Die Update-Funktion des Servers und der Linux-Installer lehnen ein Release ohne gültige Signatur ab | Die Update-Funktion der Konsole verlangt ein signiertes Manifest nur, wenn ein Schlüssel eingetragen ist oder `UPDATE_REQUIRE_SIGNED_MANIFEST=true` gesetzt ist |
| Datenbank | SQLite oder PostgreSQL | Standardmäßig SQLite, oder PostgreSQL |
| Anmeldung | Passwort mit Codes aus einer Authenticator-App, LDAP oder Active Directory, OIDC. Verzeichnis- und OIDC-Konten melden sich auch im normalen RustDesk-Client an | Passwort mit Codes aus einer Authenticator-App, wahlweise ein Code per E-Mail, LDAP oder Active Directory, OIDC. LDAP und OIDC gehen auch im normalen RustDesk-Client |
| Eigener Desktop-Client | NeoDesk Desktop für Windows, macOS und Linux, ein Fork des RustDesk-Clients. NeoDesk Companion für die Computer, die du betreust, tritt deinem Server über einen Einladungslink bei | BetterDesk Client 1.5.0 für Windows, macOS und Linux, ein Fork des RustDesk-Clients. Die Tauri-Apps für Verwaltung und Agent sind Alpha |
| Hilfe ohne Einrichtung | Schnellhilfe: ein Link, der einmal für eine Stunde gilt. Die Person startet NeoDesk Companion und klickt auf **Erlauben**; installiert wird nichts | Der Support Agent, eine App nur für eingehende Verbindungen, die die Person startet und die ein Operator mit einem Einmalcode koppelt |
| Was sich verbindet | Der normale RustDesk-Client, NeoDesk Desktop und NeoDesk Companion, der unveränderte MeshAgent, RDP- und VNC-Hosts, CDAP-Geräte | Der normale RustDesk-Client, der BetterDesk-Client und der Support Agent, MeshAgent, RDP- und VNC-Hosts, CDAP-Geräte |
| Remote Desktop im Browser | Ja, mit Dateiübertragung in beide Richtungen und Aufnahme als WebM-Datei | Ja, mit Aufnahme als WebM-Datei. Der Changelog nennt Dateiübertragung im Browser |
| Shell auf dem Server in der Konsole | Nein | Ja: ein Reiter Terminal unter Server Management, für die Rollen Super Admin und Server Admin |
| Dateien auf dem Server in der Konsole | Nur lesen: durchsuchen und ansehen | Durchsuchen, lesen, schreiben, Ordner anlegen, umbenennen und löschen |
| Sprachen | 26 | 26 |
| Support | Kostenlose Hilfe auf Discord und GitHub; bezahlter Support auf Anfrage über support@neode.sk | Discord, GitHub Issues und Discussions |

## Was BetterDesk besser kann {#what-betterdesk-does-better}

- **Es ist das Original.** UNITRONIX hat BetterDesk 2025 begonnen, hält das
  Urheberrecht und hat die längere Release-Geschichte. NeoDesk baut auf dieser
  Arbeit auf.
- **Shell und Dateibearbeitung in der Konsole.** Die Seite Server Management
  von BetterDesk hat einen Reiter Terminal mit einer Shell auf dem Server, und
  der Dateibrowser kann Dateien schreiben, umbenennen und löschen. NeoDesk hat
  das Terminal entfernt, und sein Reiter **Dateien** liest nur; siehe
  [Serverstatus](/docs/operations/server-status#files). Wer seinen Server über
  die Konsole verwaltet, kann mit BetterDesk dort mehr tun.
- **Der Commercial Grant.** Sponsoren ab 50 US-Dollar im Monat dürfen private
  Patches unveröffentlicht lassen, was die AGPL allein bei einem Netzwerkdienst
  nicht erlaubt. NeoDesk bietet so etwas nicht an: Einen solchen Grant kann nur
  UNITRONIX erteilen, für Code, an dem es die Rechte hält.
- **Ein Anmeldecode per E-Mail.** BetterDesk 3.6.0 hat einen optionalen Code
  eingeführt, der nach dem Passwort per E-Mail kommt, zusätzlich zu den Codes
  aus der Authenticator-App. Die Doku von NeoDesk beschreibt so etwas nicht.
- **FreeBSD.** BetterDesk hat einen experimentellen Weg für FreeBSD mit einem
  Beispielskript für rc.d. NeoDesk läuft unter Linux, Windows, Docker und
  Kubernetes.

## Was NeoDesk anders macht {#what-neodesk-does-differently}

- **Kein Node.js.** Die Konsole ist eine Svelte-App im selben Go-Programm wie
  ID-Server und Relay. Ein laufender Server braucht also kein Node.js und läuft
  als ein Prozess; siehe [Einführung](/docs/getting-started/introduction#what-it-is-made-of).
- **Nur signierte Releases.** Die Update-Funktion des Servers prüft die
  Signatur jedes Release mit einem Schlüssel, der im Server steckt, und lehnt
  ein Release ohne gültige Signatur ab, ebenso der Linux-Installer; siehe
  [Aktualisieren](/docs/operations/updating). Auch die Client-Downloads, die
  die Konsole ausliefert, werden geprüft.
- **HTTPS und Installation mit einer Zeile.** Die Installer für Linux und
  Windows laden ein Release herunter und geben der Konsole HTTPS auf 5443 mit
  einem eigenen Zertifikat. Unter Docker holt `--domain` ein Zertifikat von
  Let's Encrypt; siehe [Installation mit Docker](/docs/getting-started/docker#https-with-lets-encrypt).
  Für [Kubernetes](/docs/getting-started/kubernetes) gibt es ein Helm-Chart.
- **Weniger Angriffsfläche in der Konsole.** Es gibt keine Shell auf dem
  Server, und die Dateien des Servers lassen sich nur lesen. Mit einer
  gestohlenen Admin-Sitzung kann niemand über die Konsole eine Shell öffnen
  oder Dateien auf dem Server ändern.
- **Eigene Apps und Beitritt per Link.** [Computer hinzufügen](/docs/console/add-a-computer)
  erstellt einen Einladungslink, der NeoDesk Companion installiert und den
  Computer gleich genehmigt aufnimmt. Die [Schnellhilfe](/docs/console/quick-support)
  erstellt einen Link, der einmal für eine Stunde gilt: Die Person lädt
  NeoDesk Companion, klickt auf **Erlauben**, und installiert wird nichts. Der normale
  RustDesk-Client funktioniert weiter wie bisher; was die Apps von
  NeoDesk brauchen, steht unter [Kompatibilität mit RustDesk](/docs/development/rustdesk-compatibility#what-needs-neodesks-apps).
- **Doku auf der Website.** Die Dokumentation von NeoDesk steht unter
  docs.neode.sk, auf Englisch und Deutsch, mit Screenshots der Konsole.

NeoDesk ist das jüngere Projekt, sein erstes stabiles Release ist 3.6.0. Seit
der Trennung kommen neue Funktionen von BetterDesk nicht von selbst zu NeoDesk,
und umgekehrt genauso wenig.

## Lizenz und Kosten {#license-and-cost}

Beide sind kostenlos und stehen unter der AGPL-3.0: Du darfst sie nutzen,
ändern und betreiben, auch gewerblich. Änderst du sie und bietest sie als
Netzwerkdienst an, gibst du deine Änderungen an die Leute weiter, die den
Dienst nutzen. BetterDesk finanziert sich über GitHub Sponsors und Buy Me a
Coffee. Sponsoren ab 50 US-Dollar im Monat und Honorary Supporters können den
Commercial Grant bekommen: Er erlaubt private Patches für den eigenen Betrieb
und geänderte Builds für interne Zwecke oder für Kunden, aber nicht den
Weiterverkauf von BetterDesk als eigenständiges Produkt. NeoDesk sponsert
BetterDesk und steht in dessen README als Bronze Sponsor.

NeoDesk hat keine bezahlte Version und keinen eigenen Grant. Hilfe gibt es
kostenlos auf dem [NeoDesk-Discord](https://discord.gg/nwERSawufr) und in den
[Diskussionen auf GitHub](https://github.com/neodeskapp/neodesk/discussions);
bezahlten Support und Hilfe bei der Einrichtung gibt es auf Anfrage über
[support@neode.sk](mailto:support@neode.sk). Die Lizenzgeschichte, die beide
teilen, steht unter [Lizenz](/docs/project/license).

## Von BetterDesk zu NeoDesk umziehen {#move-from-betterdesk-to-neodesk}

Die Doku von NeoDesk hat keine Anleitung für den Umzug einer
BetterDesk-Installation, und NeoDesk hat kein Werkzeug, das Datenbank oder
Einstellungen von BetterDesk übernimmt. Als aus BetterDesk NeoDesk wurde, hat
das Projekt einen klaren Schnitt gemacht, ohne Migration alter Installationen.
Rechne mit einer frischen Installation und beachte Folgendes:

- **Der Schlüssel.** BetterDesk hält sein Schlüsselpaar in `id_ed25519` und
  `id_ed25519.pub`, denselben Dateien wie der Server von RustDesk. NeoDesk
  liest die Schlüsseldateien von RustDesk so, wie sie sind, und die
  [Umzugsanleitung für einen RustDesk-Server](/docs/getting-started/migrate-from-rustdesk)
  zeigt, wohin sie gehören. Einen Schlüssel von BetterDesk deckt die Doku nicht
  ab, probier ihn deshalb erst mit einem Test-Client aus, bevor du alle
  umziehst. Ohne den alten Schlüssel braucht jeder Client den neuen; siehe
  [warum die Schlüsseldatei zählt](/docs/operations/backup#why-the-key-file-matters).
- **Adresse und Ports.** NeoDesk braucht für die Clients dieselben Ports,
  halte BetterDesk also vorher an. Die Konsole zieht von Port 5000 auf 3375
  um, unter Linux und Windows dazu 5443 für HTTPS. Vergleich die vier Werte auf
  der Startseite der Konsole (ID-Server, Relay-Server, API-Server und Schlüssel)
  mit dem, was deine Clients eingetragen haben.
- **Alles andere fängt leer an.** Benutzer, Rollen, Organisationen,
  Adressbücher, Richtlinien und die Anmeldung richtest du in der Konsole neu
  ein. Audit-Protokoll und Verlauf von BetterDesk bleiben bei BetterDesk.
- **Geräte treten neu bei.** Jeder Client meldet sich als neues Gerät. Im
  Modus **Verwaltet** wartet er auf die Freigabe, oder du schaltest auf
  **Offen**, solange die Clients zurückkommen; siehe
  [Die Clients wieder hereinlassen](/docs/getting-started/migrate-from-rustdesk#let-the-clients-back-in).
- **Die eigenen Apps von BetterDesk.** Die Doku von NeoDesk beschreibt den
  normalen RustDesk-Client und die Apps von NeoDesk, nicht den Client oder den
  Support Agent von BetterDesk. Gib diesen Computern NeoDesk Companion über
  [Computer hinzufügen](/docs/console/add-a-computer) oder den normalen
  RustDesk-Client.

BetterDesk ist ein Projekt von UNITRONIX. NeoDesk ist ein eigenes Projekt
und wird von UNITRONIX weder betrieben noch unterstützt.

## Quellen {#sources}

Alle Seiten wurden am 29. November 2026 gelesen.

- [README von BetterDesk](https://github.com/UNITRONIX/BetterDesk): ein
  Go-Server und eine Web-Konsole in Node.js, die Konsole auf Port 5000 über
  unverschlüsseltes HTTP, die Installationsbefehle, der All-in-one-Container
  als empfohlener Weg unter Docker, die Tauri-Apps als Alpha, AGPL-3.0 mit dem
  optionalen Commercial Grant, GitHub Sponsors und Buy Me a Coffee, NeoDesk
  als Bronze Sponsor und die Support-Kanäle.
- [Release v3.6.0 von BetterDesk](https://github.com/UNITRONIX/BetterDesk/releases/tag/v3.6.0):
  das Datum, der optionale Anmeldecode per E-Mail, Let's Encrypt unter Docker
  und die Server-Programme für Linux und Windows.
- [LICENSE von BetterDesk](https://github.com/UNITRONIX/BetterDesk/blob/main/LICENSE):
  der Inhaber des Urheberrechts, AGPL-3.0 ab v3.4.0 und Apache 2.0 für v3.3.x
  und älter.
- [Wiki-Quelle von BetterDesk, Licensing](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Licensing.md):
  wer den Commercial Grant bekommt und was er erlaubt.
- [Wiki-Quelle von BetterDesk, Home](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Home.md):
  der normale RustDesk-Client und der Support Agent für den produktiven
  Einsatz, die Tauri-Apps als Alpha und die Ports.
- [Wiki-Quelle von BetterDesk, Installation](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Installation.md):
  die Plattformen, Node.js 22, FreeBSD als experimentell, PostgreSQL und der
  Hinweis, Port 5000 nicht ins Internet zu stellen.
- [Wiki-Quelle von BetterDesk, Docker](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Docker.md):
  die Container-Varianten sowie `id_ed25519` und `id_ed25519.pub` als
  Schlüsseldateien des Servers.
- [Wiki-Quelle von BetterDesk, Web Console](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Web-Console.md):
  26 Sprachen und die Seiten der Konsole.
- [Wiki-Quelle von BetterDesk, Web Remote](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Web-Remote.md):
  Aufnahme als WebM im Viewer im Browser.
- [Changelog von BetterDesk](https://github.com/UNITRONIX/BetterDesk/blob/main/CHANGELOG.md):
  Dateiübertragung im Viewer im Browser.
- [Wiki-Quelle von BetterDesk, OIDC SSO](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/OIDC-SSO.md)
  und [LDAP / Active Directory](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/LDAP-AD.md):
  die Anmeldung in der Konsole und im normalen RustDesk-Client.
- [Wiki-Quelle von BetterDesk, BetterDesk Agents](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/Client-Generator.md):
  der Support Agent nur für eingehende Verbindungen und die Kopplung mit einem
  Einmalcode.
- [Wiki-Quelle von BetterDesk, MeshAgent](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/MeshAgent.md),
  [RDP- und VNC-Ziele](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/features/RDP_VNC_REMOTE_TARGETS.md)
  und [CDAP](https://github.com/UNITRONIX/BetterDesk/blob/main/docs/wiki/CDAP.md):
  die anderen Gerätearten.
- [Routen für Server Management in BetterDesk](https://github.com/UNITRONIX/BetterDesk/blob/main/web-nodejs/routes/server-management.routes.js)
  und [Terminal-Proxy](https://github.com/UNITRONIX/BetterDesk/blob/main/web-nodejs/services/serverTerminalProxy.js):
  der Reiter Terminal, wer ihn öffnen darf, und die Aktionen zum Schreiben,
  Umbenennen und Löschen von Dateien.
- [Signaturprüfung für Updates in BetterDesk](https://github.com/UNITRONIX/BetterDesk/blob/main/web-nodejs/lib/updateManifestSignature.js):
  wann die Update-Funktion der Konsole ein signiertes Manifest verlangt.
- [Releases von BetterDesk-Client](https://github.com/UNITRONIX/BetterDesk-Client/releases):
  BetterDesk Client 1.5.0 vom 8. November 2026 für Windows, macOS und Linux,
  ein Fork des RustDesk-Clients unter der AGPL-3.0.
