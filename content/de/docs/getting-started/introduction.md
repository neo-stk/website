---
title: Einführung
description: Was NeoDesk ist, woraus es besteht und was du brauchst, um es zu betreiben.
order: 1
seoTitle: Was NeoDesk ist: ein RustDesk-kompatibler Server - NeoDesk
---

NeoDesk ist ein selbst gehosteter Server für den Remote-Desktop-Client
RustDesk, mit einer Web-Konsole für deine Geräte und die Menschen, die sie
nutzen. Diese Seite erklärt, woraus NeoDesk besteht und was du vor der
Installation brauchst. Sie beschreibt NeoDesk {{VERSION}}.

## Was es macht {#what-it-does}

Ein RustDesk-Client braucht einen Server: um sich dort zu registrieren, um
andere Clients zu finden und um eine Sitzung weiterzuleiten, wenn zwei Computer
sich nicht direkt erreichen. Der Open-Source-Server von RustDesk erledigt das
mit zwei Programmen, hbbs und hbbr. NeoDesk macht dieselbe Arbeit und bringt
dazu:

- die API, über die sich der RustDesk-Client anmeldet und sein Adressbuch
  abgleicht
- eine Web-Konsole mit der Geräteliste, den Beitrittsanfragen, Benutzern
  und Rollen, einem Aktivitätsprotokoll und Remote Desktop im Browser
- die Anmeldung an der Konsole mit Zwei-Faktor-Codes, LDAP oder Active
  Directory oder OIDC

Deine Geräte können weiter den normalen RustDesk-Client nutzen, auf Computern
wie auf Handys: Du trägst deinen Server ein, sonst ändert sich auf der
Client-Seite nichts. NeoDesk hat außerdem eigene Apps für Windows,
macOS und Linux: NeoDesk Companion für die Computer, die du betreust, der
sich über einen Einladungslink mit deinem Server verbindet, und NeoDesk Desktop
für alle, die sich mit ihnen verbinden.
Ihre Releases liegen auf
[github.com/neo-stk/neodesk-client](https://github.com/neo-stk/neodesk-client/releases):
`.exe` und `.msi` für Windows, `.dmg` für macOS sowie `.deb`, `.rpm` und ein
portables Archiv für Linux. Die [Download-Seite](/de/download/) empfiehlt die
Datei für deinen Computer und nennt jede Datei mit ihrer Prüfsumme.

## Woraus es besteht {#what-it-is-made-of}

Ein einziges Programm, `neodesk-server`, erledigt alles. Alle vier
Installationswege starten es im selben Modus, in dem ein Prozess Folgendes
betreibt:

- den ID-Server, der die Aufgabe von hbbs übernimmt: Hier registrieren sich die
  Clients und finden einander
- den Relay-Server, der die Aufgabe von hbbr übernimmt: Er trägt eine Sitzung,
  wenn sich die beiden Computer nicht direkt erreichen
- die API für RustDesk-Clients
- die Web-Konsole

Jeder Teil lauscht auf seinem eigenen Port. ID-Server und Relay nutzen 21115
bis 21117, dazu 21118 und 21119 für Clients, die sich über WebSocket
verbinden. Die API für Clients nutzt 21121. Die Konsole nutzt 3375; die
Installer für Linux und Windows geben ihr HTTPS auf 5443, und 3375 leitet
Browser dorthin weiter, während das VM-Image die Konsole ausschließlich über
HTTPS ausliefert. Die eigene API des Servers lauscht auf 21114, das auch
RustDesk-Clients antwortet, die den API-Server leer lassen; andere
Hosts bekommen dort nur die Client-API, die ganze API antwortet
diesem Rechner und den Adressen in `API_ALLOW_FROM`. CDAP-Geräte-Agents
verbinden sich auf 21122, Relay-Knoten an deinen Standorten auf 21123. [Ports](/docs/operations/ports) listet alle auf und sagt, welche davon
die Clients brauchen.

Die Web-Konsole ist eine Svelte-App. Sie wird beim Bauen in das Binary
eingebaut, deshalb braucht der laufende Server kein Node.js. Nur ein Build aus
dem Quellcode braucht Node.js, und der Docker-Build bringt sein eigenes mit.

Die meisten Daten hält der Server an zwei Stellen:

- **Eine Datenbank.** Standardmäßig ist das eine SQLite-Datei,
  `db_v2.sqlite3`. PostgreSQL geht auch, siehe
  [PostgreSQL](/docs/operations/postgresql). Geräte, Konten und die
  Einstellungen der Konsole liegen alle darin.
- **Ein Schlüsselpaar.** Beim ersten Start erzeugt der Server `id_ed25519` und
  `id_ed25519.pub`. Die Clients bekommen den öffentlichen Schlüssel und prüfen
  damit, dass sie mit deinem Server sprechen. Geht der private Schlüssel
  verloren, erzeugt der Server ein neues Paar, und jeder Client braucht den
  neuen Schlüssel.

Die Konsole legt außerdem Dateien in ihrem Datenordner ab, etwa hochgeladene
Bilder und Schriften, Dateien aus dem Chat und ihre eigenen Backups. Nichts
davon verlässt den Server von selbst; [Datenschutz](/docs/project/privacy)
listet jeden Host, den NeoDesk kontaktiert.

## NeoDesk und RustDesk {#neodesk-and-rustdesk}

NeoDesk funktioniert mit dem normalen RustDesk-Client von der Release-Seite
von RustDesk. Du baust keinen eigenen Client. Die Startseite der
Konsole zeigt die vier Werte, die ein Client braucht: ID-Server, Relay-Server,
API-Server und Schlüssel.

Bei NeoDesk Companion musst du keinen davon eintippen. **Computer hinzufügen**
auf der Seite **Geräte** erzeugt einen Einladungslink, der die App
installiert und den Computer mit deinem Server verbindet, siehe
[Computer hinzufügen](/docs/console/add-a-computer).

Der Code liegt unter
[github.com/neo-stk/neodesk](https://github.com/neo-stk/neodesk).
NeoDesk steht unter der [AGPL-3.0](/docs/project/license).

## Was du brauchst {#what-you-need}

Es gibt vier Wege, NeoDesk zu installieren. Jeder installiert denselben Server.

| Weg | Was der Rechner braucht |
|-----|-------------------------|
| [Docker](/docs/getting-started/docker) | Docker mit Compose 2.24 oder neuer und Zugriff auf `ghcr.io`, wo das Image veröffentlicht ist. Das Installationsskript installiert Docker, wenn es fehlt. |
| [VM-Image](/docs/getting-started/vm-image) | Ein Hypervisor (Proxmox VE, VMware, Hyper-V, VirtualBox oder KVM/libvirt) mit 2 CPUs, 4 GB Arbeitsspeicher und 32 GB dünn bereitgestellter Festplatte. Fertig zum Importieren auf Debian 13 und über die Web-Konsole verwaltet. |
| [Linux](/docs/getting-started/linux) | Root-Zugriff, systemd und apt-get, dnf, yum oder pacman. Einen 64-Bit-x86-, arm64- oder armv7-Prozessor und Zugriff auf github.com, wo die Releases liegen. |
| [Windows](/docs/getting-started/windows) | 64-Bit-Windows, PowerShell als Administrator und Zugriff auf github.com. Der Server läuft als Windows-Dienst `NeoDeskServer`. Die Unterstützung für Windows ist experimentell. |

Keiner davon braucht Go oder Node.js auf dem Rechner: Docker startet das
veröffentlichte Image, das VM-Image bringt den Server vorinstalliert mit, und
die Skripte für Linux und Windows laden ein Release herunter. Nur wer mit dem
Linux- oder Windows-Skript aus dem Repository baut, braucht sie; wie das geht,
steht auf den Installationsseiten.

### Welcher Weg passt {#which-one-to-pick}

- **Docker**, auf jedem Linux-Server oder einem NAS mit Docker. Das ist der
  kürzeste Weg: Ein Befehl installiert alles, siehe
  [Mit dem Skript installieren](/docs/getting-started/docker#install-with-the-script).
  Die Konsole spricht auf Port 3375 einfaches HTTP. Mit `--domain` richtet das
  Skript HTTPS mit einem Zertifikat von Let's Encrypt ein. Auf einem
  Synology-NAS folgst du [Docker auf einem Synology-NAS](/docs/getting-started/docker/synology).
- **VM-Image**, wenn du einen Hypervisor wie Proxmox VE, VMware, Hyper-V oder
  VirtualBox betreibst und eine fertige Appliance möchtest. Du importierst das
  Image, öffnest die HTTPS-Adresse von der VM-Konsole und verwaltest Updates,
  Betriebssystem-Sicherheitsupdates, Backups und SSH über die Web-Konsole.
- **Linux**, auf einem Linux-Server oder einer VM, auf der du kein Docker
  willst. Der Server läuft als systemd-Dienst. Die Konsole bekommt HTTPS auf
  Port 5443 mit einem selbstsignierten Zertifikat, vor dem der Browser warnt,
  bis du es ersetzt.
- **Windows**, auf einem Windows-Server, wenn du keinen Linux-Rechner hast. Es
  funktioniert wie die Installation unter Linux, HTTPS auf 5443 eingeschlossen,
  aber die Unterstützung für Windows ist experimentell: Das Skript sagt das beim
  Start, und Linux ist die Hauptplattform.

Alle vier installieren denselben Server mit derselben Konsole. Remote Desktop im
Browser zeigt jedes Gerät nur über HTTPS, siehe
[Remote Desktop im Browser](/docs/console/remote-in-browser#https-for-every-device).

Egal welchen Weg du nimmst, die Clients müssen den Server auf 21115 bis 21117
und 21121 über TCP und auf 21116 über UDP erreichen. Erlaube für RustDesk-Clients mit leerem Feld **API-Server** auch TCP 21114. Verbinden sich deine
Geräte über das Internet, braucht der Server eine Adresse, die sie von dort
erreichen, etwa eine öffentliche IP-Adresse oder einen Domainnamen.

## Wie es weitergeht {#where-to-go-next}

1. Installiere NeoDesk mit [Docker](/docs/getting-started/docker), als
   [VM-Image](/docs/getting-started/vm-image), unter
   [Linux](/docs/getting-started/linux) oder unter
   [Windows](/docs/getting-started/windows).
2. [Melde dich zum ersten Mal an](/docs/getting-started/first-sign-in), ändere
   das Admin-Passwort und trage die Adresse ein, die die Clients nutzen.
3. Füge deine Computer hinzu: mit NeoDesk Companion über
   [Computer hinzufügen](/docs/console/add-a-computer) oder
   [indem du einen RustDesk-Client verbindest](/docs/getting-started/connect-a-client).
4. Lerne die Konsole kennen, am besten mit der
   [Startseite](/docs/console/overview) und der
   [Geräteliste](/docs/console/devices).

Bevor du die Konsole ins Internet stellst, setze einen Reverse Proxy mit TLS
davor: siehe [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls).

## Hilfe bekommen {#getting-help}

Fragen stellst du auf dem [NeoDesk-Discord](https://discord.gg/nwERSawufr) oder in den [Diskussionen auf GitHub](https://github.com/neo-stk/neodesk/discussions), dort bekommst du auch Hilfe. Ein Sicherheitsproblem meldest du so, wie es [SECURITY.md](https://github.com/neo-stk/.github/blob/main/SECURITY.md) beschreibt, nicht öffentlich.
