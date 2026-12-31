---
title: Installation unter Linux
description: Installiere Server und Web-Konsole mit dem Skript neodesk.sh als einen systemd-Dienst.
order: 3
seoTitle: NeoDesk unter Linux installieren, RustDesk-kompatibel
---

Das Skript `neodesk.sh` installiert NeoDesk auf einem Linux-Server als einen
systemd-Dienst, `neodesk-server`. Es lädt das neueste Release von
`neodesk-server` von GitHub herunter und prüft es vor der Installation.
Außerdem bleibt es als Befehl `neodesk-setup` auf dem Rechner. Damit
aktualisierst und reparierst du die Installation später, legst Backups an und
deinstallierst sie. Die Kommandozeile [`neodesk`](/docs/command-line/neodesk)
legt es nach `/usr/local/bin`. Diese Seite beschreibt die erste Installation.

## Voraussetzungen {#requirements}

- Root-Zugriff, über `sudo` oder direkt als root. Als root lässt du `sudo` in den Befehlen auf dieser Seite weg.
- systemd.
- Einer der Paketmanager, die das Skript kennt: apt-get, dnf, yum oder pacman.
  Damit installiert es `sqlite3`, `curl`, `wget`, `openssl`,
  `ca-certificates`, `iproute2` und `lsof`. Auf anderen Systemen installiere
  curl, openssl und SQLite selbst, bevor du anfängst.
- Ein 64-Bit-x86-, arm64- oder armv7-Prozessor.
- Zugriff auf github.com, wo die Releases liegen.
- Nur um den Server aus dem Repository zu bauen (`--from-source`): Node.js
  22.17 oder neuer mit npm. Fehlt Go 1.26.12 oder neuer, lädt das Skript es
  nach `/usr/local/go` herunter. Der Build braucht HTTPS-Zugriff auf die
  npm-Registry und auf proxy.golang.org, sum.golang.org und go.dev.

## Installieren {#install}

```bash
curl -fsSL https://neode.sk/neodesk.sh | sudo bash
```

Per Pipe an `bash` übergeben, hat das Skript kein Terminal für seine Fragen.
Es installiert deshalb mit den Standardwerten, wie bei `--auto`: SQLite,
die öffentliche IP-Adresse des Servers für das Relay und „P2P first“.

Willst du die Fragen beantworten, lade das Skript herunter und führe es aus:

```bash
curl -fsSL https://neode.sk/neodesk.sh -o neodesk.sh
sudo bash neodesk.sh
```

Das Skript öffnet sein Menü. Bewege dich mit den Pfeiltasten und wähle
**Fresh installation**, oder tippe `1`.

### Woher der Server kommt {#where-the-server-comes-from}

Standardmäßig installiert das Skript das neueste stabile Release von
neo-stk/neodesk für diesen Prozessor.

Bevor es einen Download installiert, prüft das Skript dessen SHA-256 gegen die
`SHA256SUMS` des Releases und das signierte Manifest des Releases gegen den
Release-Schlüssel. Ein Release ohne gültige Signatur lehnt es ab. Kann dieser
Rechner die Signatur nicht prüfen (das braucht OpenSSL 3, das Debian 11, Ubuntu
20.04 und Version 8 von RHEL, AlmaLinux und Rocky Linux nicht haben), hält eine
erste Installation an, bevor sie NeoDesk installiert. Führe sie mit `--skip-verify`
erneut aus, um das Release allein nach seinem SHA-256 zu nehmen:

```bash
curl -fsSL https://neode.sk/neodesk.sh | sudo bash -s -- --skip-verify
```

Updates brauchen die Option nicht: Wo OpenSSL die Signatur nicht prüfen kann, macht
das der installierte Befehl `neodesk`. Der Installer führt das Programm des Servers
unter dem Konto `neodesk` aus, nicht als root.

| Option | Woher der Server kommt |
|--------|------------------------|
| `--channel dev` | Der Entwicklungs-Build. Die Installation behält diesen Kanal für spätere Updates. |
| `--release <version>` | Mit `--binary`: das Release, aus dem die Datei stammt, etwa `4.0.0`. Nur dieses Release wird angesehen, und eine Datei, die es nicht aufführt, wird abgelehnt, bevor sie läuft. |
| `--from-source` | Ein Build des Checkouts, in dem das Skript läuft, siehe [Aus dem Repository bauen](#build-from-the-repository). |
| `--binary <file>` | Ein `neodesk-server`-Binary, das du schon hast. Bevor es läuft, sucht das Skript seinen SHA-256 in den signierten `SHA256SUMS` der neuesten Releases und prüft die Signatur der Liste. Eine Datei, die kein Release aufführt, läuft erst nach einer Warnung, um ihre Version zu lesen: Ist diese Version ein Release, wird die Datei abgelehnt; jedes andere Binary (ein eigener Build) wird mit dem Hinweis installiert, dass es nicht geprüft wurde. `--skip-verify` prüft nichts. Wie du die Datei vorher selbst prüfst, steht unter [Einen Download selbst prüfen](#check-a-download). |

### Einen Download selbst prüfen {#check-a-download}

Das Skript prüft seine Downloads. Wenn du eine Datei selbst herunterlädst,
lege sie mit den unten genannten Dateien aus demselben Release in einen
Ordner. Führe dort den passenden Befehl in Bash mit OpenSSL 3 aus.

**[Server](https://github.com/neo-stk/neodesk/releases):** Lade `SHA256SUMS`
und `SHA256SUMS.sig` herunter. Die Signatur umfasst die Zeile
`neodesk-release-files-v1` und danach die Prüfsummenliste.

```bash
cat > neodesk-release.pem <<'EOF'
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAiwissiXvSjeFFsG8SdKEZq11uAtRLWCrD7Ky1vfY2n4=
-----END PUBLIC KEY-----
EOF
printf 'neodesk-release-files-v1\n' | cat - SHA256SUMS > SHA256SUMS.signed &&
base64 -d SHA256SUMS.sig > SHA256SUMS.sig.bin &&
openssl pkeyutl -verify -pubin -inkey neodesk-release.pem -rawin \
  -in SHA256SUMS.signed -sigfile SHA256SUMS.sig.bin &&
sha256sum -c --ignore-missing SHA256SUMS
```

**[Desktop und Headless](https://github.com/neo-stk/neodesk-client/releases):**
Lade `SHA256SUMS` und `SHA256SUMS.sig` aus dem Desktop-Release herunter.
Derselbe Schlüssel signiert hier nur die Liste, ohne die zusätzliche Zeile.

```bash
cat > neodesk-release.pem <<'EOF'
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAiwissiXvSjeFFsG8SdKEZq11uAtRLWCrD7Ky1vfY2n4=
-----END PUBLIC KEY-----
EOF
base64 -d SHA256SUMS.sig > SHA256SUMS.sig.bin &&
openssl pkeyutl -verify -pubin -inkey neodesk-release.pem -rawin \
  -in SHA256SUMS -sigfile SHA256SUMS.sig.bin &&
sha256sum -c --ignore-missing SHA256SUMS
```

**[Companion](https://github.com/neo-stk/neodesk-client/releases):** Lade
`manifest.json` und `manifest.sig` herunter. Companion signiert das Manifest
mit einem eigenen Schlüssel. Mit `jq` liest du die Prüfsummen direkt aus dem
signierten Manifest. `SHA256SUMS` brauchst du dafür nicht.

```bash
cat > companion-release.pem <<'EOF'
-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAq/rt2VD4w5uQuSMp4C02Q+dHKfICxbEvsDPHYFPqV34=
-----END PUBLIC KEY-----
EOF
base64 -d manifest.sig > manifest.sig.bin &&
openssl pkeyutl -verify -pubin -inkey companion-release.pem -rawin \
  -in manifest.json -sigfile manifest.sig.bin &&
jq -r '.assets[] | "\(.sha256)  \(.name)"' manifest.json | sha256sum -c --ignore-missing
```

Installiere die Datei nur, wenn OpenSSL `Signature Verified Successfully`
meldet und `sha256sum` neben ihrem Dateinamen `OK` ausgibt.

- Das `openssl` von macOS ist LibreSSL und kann sie nicht prüfen. Nimm
  OpenSSL 3, zum Beispiel aus `brew install openssl@3`.
- Unter Windows führst du dasselbe in Git Bash oder WSL aus, siehe
  [Einen Download unter Windows prüfen](/docs/getting-started/windows#check-a-download).

### Was das Skript fragt {#what-the-script-asks}

Das Skript fragt alles, bevor es etwas installiert:

1. **Datenbank.** SQLite, der Standard, oder PostgreSQL. Für PostgreSQL fragt
   es, wo die Datenbank ist: **On this machine** installiert PostgreSQL hier
   und legt die Datenbank und ihren Benutzer an, mit dem Namen, dem Benutzer
   und dem Passwort, die du angibst (ein leeres Passwort erzeugt eines).
   **An existing database**, auf diesem oder einem anderen Rechner, nimmt eine
   Verbindungs-URI wie `postgres://user:password@host:5432/database`. Siehe
   [PostgreSQL](/docs/operations/postgresql).
2. **Relay-Adresse.** Die Adresse, die Clients für das Relay bekommen: die
   öffentliche IP-Adresse des Servers (der Standard), seine LAN-Adresse für
   einen Server, der nur dein lokales Netzwerk bedient, oder eine IP-Adresse
   oder ein Hostname, den du eintippst.
3. **Verbindungsstrategie.** „P2P first“, der empfohlene Standard, versucht
   eine direkte Verbindung zwischen den beiden Computern, bevor es das Relay
   nutzt. „Relay only“ schickt jede Sitzung über das Relay.
4. **HTTPS.** „Will a reverse proxy (Caddy, nginx) handle HTTPS for the
   console instead?“ und, wenn nicht, „Replace the self-signed certificate with
   Let's Encrypt or your own after the install?“. Antworte bei beiden mit `n`,
   um die unten beschriebenen Standardwerte zu behalten. Siehe
   [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls).

Dann installiert es, führt den HTTPS-Schritt aus, den du gewählt hast, und
endet mit dem Admin-Passwort und der Zusammenfassung.

### Was das Skript macht {#what-the-script-does}

- Installiert die Pakete von oben und legt den Systembenutzer `neodesk` an.
- Lädt oder baut `neodesk-server` und installiert ihn in `/opt/neodesk`.
- Schreibt die Einstellungen nach `/opt/NeoDeskConsole/.env`, mit einem
  zufälligen Admin-Passwort und Session-Secret. Außerdem setzt es die Adresse,
  an die der HTTP-Port der Konsole Browser weiterleitet
  (`PANEL_PUBLIC_HOST`): die Relay-Adresse, die du gewählt hast.
- Erzeugt in `/opt/neodesk/ssl` ein selbstsigniertes Zertifikat, das zehn
  Jahre gilt. Damit schaltet es HTTPS für die Konsole ein und TLS für ID- und
  Relay-Server. Die Client-API auf 21121 bleibt bei einfachem HTTP, weil
  RustDesk-Clients ein selbstsigniertes Zertifikat ablehnen. RustDesk-Clients
  ohne TLS können sich weiterhin verbinden.
- Schreibt `neodesk-server.service`, startet den Dienst und wartet, bis die
  API, die Konsole und die Ports 21116 und 21117 antworten.
- Öffnet diese Ports in ufw oder firewalld, wenn eines davon aktiv ist, oder
  legt iptables-Regeln an, wenn keines von beiden installiert ist: TCP 21114
  bis 21117, UDP 21116, TCP 21121, 21122 für CDAP-Geräte-Agents, außer die
  env-Datei setzt `CDAP_ENABLED=N`, 21123 für Relay-Knoten, außer sie setzt
  `NODE_CONTROL_PORT=0`, und die Ports 3375 und 5443 der Konsole.
  Ein ufw oder firewalld, das installiert, aber ausgeschaltet ist, bleibt, wie
  es ist, und der Installer legt dann gar keine Regeln an. Wählst du danach
  bei der TLS-Frage einen Reverse Proxy auf demselben Server, schließt es die
  Ports der Konsole wieder. Ein Proxy auf einem anderen Rechner braucht sie:
  Beschränke ihre Regeln selbst auf die Adresse des Proxys und gib dem Installer
  diese Adresse an, wenn er danach fragt, damit sie in
  [`TRUSTED_PROXIES`](/docs/operations/reverse-proxy-tls#trusting-the-proxy)
  landet. Firewalls
  außerhalb des Servers, etwa die eines Cloud-Anbieters, sind deine Sache; das
  Skript gibt die Liste aus.
- Speichert sich selbst als `/usr/local/sbin/neodesk-setup` und eine Kopie des
  Server-Binarys als `/usr/local/bin/neodesk`, die Kommandozeile, die jeder
  Benutzer auf dem Server ausführen kann. Sie braucht ein API-Token, um etwas zu
  tun; siehe [Die Kommandozeile neodesk](/docs/command-line/neodesk).

## Ohne Rückfragen installieren {#install-without-questions}

```bash
sudo bash neodesk.sh --auto
```

`--auto` überspringt das Menü und alle Fragen. Es wählt SQLite, die
öffentliche IP-Adresse für das Relay und „P2P first“ und fragt nichts zu TLS.
Läuft es erneut auf einem Rechner, auf dem NeoDesk installiert ist,
aktualisiert es die Installation. Diese Flags ändern, was es tut:

| Flag | Was es macht |
|------|--------------|
| `--relay-servers <address>` | Gibt Clients diese Relay-Adresse, eine IP-Adresse oder `host:port`. |
| `--relay-mode local` | Nutzt die LAN-Adresse des Servers für das Relay. |
| `--postgresql` | Installiert PostgreSQL auf diesem Rechner und nutzt es statt SQLite. |
| `--pg-uri <uri>` | Nutzt diese vorhandene PostgreSQL-Datenbank statt SQLite und installiert kein PostgreSQL. |
| `--minimal` | Installiert den Server mit ausgeschalteter Web-Konsole. |
| `--channel dev`, `--from-source`, `--binary <file>` | Woher der Server kommt, siehe oben. |

Die Flags funktionieren auch mit der Ein-Zeilen-Installation, hinter
`bash -s --`:

```bash
curl -fsSL https://neode.sk/neodesk.sh | sudo bash -s -- --relay-mode local
```

Das Skript liest auch Umgebungsvariablen, etwa `ADMIN_PASSWORD` für dein
eigenes Admin-Passwort. `sudo` verwirft Variablen, die du davor setzt, also
schreibe sie hinter `sudo`. Setze für `<admin-password>` dein Passwort ein:

```bash
sudo ADMIN_PASSWORD='<admin-password>' bash neodesk.sh --auto
```

`sudo bash neodesk.sh --help` listet alle Flags und Variablen.

Das selbstsignierte Zertifikat deckt die öffentliche Adresse des Servers, seine
LAN-Adresse, `localhost` und eine Relay-Adresse ab, die du eintippst oder mit
`--relay-servers` angibst. Für einen weiteren Hostnamen im Zertifikat, an den
der HTTP-Port der Konsole Browser auch schickt, setzt du `SSL_DOMAIN`, mit dem
Namen statt `<host-name>`:

```bash
sudo SSL_DOMAIN='<host-name>' bash neodesk.sh
```

Jeder Lauf des Skripts schreibt ein eigenes Log,
`/tmp/neodesk_<date>_<time>.log`, mit der Ausgabe des Paketmanagers darin.
Schlägt eine Installation fehl, steht am Ende dieser Datei, warum.

## Admin-Zugangsdaten {#admin-credentials}

Während der Installation gibt das Skript das Konto aus, mit dem du dich
anmeldest:

```text
PANEL LOGIN CREDENTIALS
Login:    admin
Password: <password>
```

Das Passwort besteht aus 32 zufälligen Zeichen. Kopiere es jetzt. Das Skript
zeigt es nur einmal, direkt über der Zusammenfassung, und entfernt es aus der
env-Datei, sobald der Server gestartet ist. Geht es verloren, setzt dieser
Befehl das Passwort aus `ADMIN_PASSWORD` oder ein zufälliges und zeigt es
einmal an:

```bash
sudo neodesk-setup --reset-password
```

Im Menü kannst du unter **Reset admin password** auch selbst eines eintippen,
mit mindestens 8 Zeichen. Hat der Admin auch Handy und Wiederherstellungscodes
der Zwei-Faktor-Anmeldung verloren, hängst du `--reset-two-factor` an: Das
schaltet auch die Zwei-Faktor-Anmeldung des Kontos aus. Siehe
[Wenn der einzige Admin ausgesperrt ist](/docs/people/two-factor#if-the-only-admin-is-locked-out).

```bash
sudo neodesk-setup --reset-password --reset-two-factor
```

## Adresse für die erste Anmeldung {#first-sign-in-address}

Am Ende gibt das Skript aus, was du als Nächstes brauchst:

```text
NeoDesk is installed

  Web console:   https://203.0.113.10:5443  (http://203.0.113.10:3375 leads there)
                 The certificate is self-signed, so the browser warns once.
  First sign-in: user admin, with the password shown above (it is not shown again;
                 lost it? sudo neodesk-setup --reset-password)
  RustDesk clients (Settings > Network > ID/Relay server):
    ID server:     203.0.113.10
    Relay server:  203.0.113.10:21117
    API server:    http://203.0.113.10:21121
    Key:           <the server's public key>
  Log:           sudo journalctl -u neodesk-server -f
  Settings:      /opt/NeoDeskConsole/.env (then: sudo systemctl restart neodesk-server)
  Update:        sudo neodesk-setup --update
  Uninstall:     sudo neodesk-setup --uninstall
  Command line:  sudo neodesk --help
  Help:          https://discord.gg/nwERSawufr
```

Die Zeile **Web console** ist die Adresse der Konsole. Dein Browser warnt
wegen des Zertifikats, weil keine Stelle, der er vertraut, es signiert hat.
Die RustDesk-Zeilen sind das, was Clients brauchen, siehe
[Einen RustDesk-Client verbinden](/docs/getting-started/connect-a-client).

In deinem eigenen Netzwerk nimmst du die LAN-Adresse des Servers:
`http://<lan-address>:3375` führt zu `https://<lan-address>:5443`, und das
Zertifikat deckt sie ab. Auf dem Server selbst führt `http://localhost:3375` zu
`https://localhost:5443`. Jeder andere Name auf dem einfachen Port führt zur
Adresse in der Zeile **Web console**.

Weiter geht es mit [Die erste Anmeldung](/docs/getting-started/first-sign-in).

## Dateien und der Dienst {#files-and-the-service}

| Pfad | Inhalt |
|------|--------|
| `/opt/neodesk` | Das Binary `neodesk-server`, die Datenbank `db_v2.sqlite3`, das Schlüsselpaar `id_ed25519` und `id_ed25519.pub`, der API-Schlüssel `.api_key`, die Schlüsseldatei der gespeicherten Anmeldung `.device_vault_key` und `ssl/` |
| `/opt/NeoDeskConsole` | Die Einstellungsdatei `.env` und der Ordner `data/` der Konsole |
| `/etc/systemd/system/neodesk-server.service` | Der Dienst. Er läuft als Benutzer `neodesk` und liest `/opt/NeoDeskConsole/.env`. |
| `/opt/neodesk-backups` | Backups, die das Skript vor einem Update auf ein neues Release und bei der Deinstallation anlegt. Nur root kann sie lesen (der Ordner hat `0700`, jedes Archiv `0600`), weil sie die Schlüssel und Einstellungen des Servers enthalten. Die neuesten fünf bleiben; `BACKUP_KEEP=<number>` behält eine andere Zahl, `BACKUP_KEEP=0` alle. Bis 3.6.0-rc.4 lagen sie in `/opt/rustdesk-backups`; der erste Lauf des neuen Skripts verschiebt sie hierher. |
| `/usr/local/sbin/neodesk-setup` | Das Skript, als Befehl für später. Bis 3.6.0-rc.4 war es `/usr/local/sbin/neodesk`. |
| `/usr/local/bin/neodesk` | Die Kommandozeile, eine Kopie des Server-Binarys, die jeder Benutzer ausführen kann |

```bash
sudo systemctl status neodesk-server
sudo journalctl -u neodesk-server -f
sudo systemctl restart neodesk-server
```

Eine neue Installation startet im Beitrittsmodus **Verwaltet**: Ein neuer
RustDesk-Client wartet unter **Warten auf Beitritt**, bis jemand ihn
genehmigt. Die env-Datei setzt das nur als ersten Modus; ein Modus, den du in
der Konsole wählst, bleibt. Siehe
[Warten auf Beitritt](/docs/console/enrollment).

## Später: neodesk-setup {#later-the-neodesk-command}

`sudo neodesk-setup` öffnet dasselbe Menü wie das Skript. Ohne das Menü:

```bash
sudo neodesk-setup --update
sudo neodesk-setup --reset-password
sudo neodesk-setup --uninstall
```

`neodesk` ist die [Kommandozeile](/docs/command-line/neodesk). Sie gibt die
Optionen des Skripts an `neodesk-setup` weiter, `sudo neodesk --update`
funktioniert also auch, und ein bloßes `sudo neodesk` in einem Terminal öffnet
das Menü.

`--uninstall` macht ein Backup, entfernt dann den Dienst und behält die Daten.
Es listet, was auf dem Rechner übrig bleibt. `--uninstall --purge` löscht
außerdem `/opt/neodesk`, `/opt/NeoDeskConsole` und die Befehle `neodesk-setup`
und `neodesk`. In einem Terminal fragt es, ob es auch die Backups in
`/opt/neodesk-backups` löschen soll; ohne Terminal behält es sie. Bei einer
Installation mit PostgreSQL bleiben die Datenbank, ihr Benutzer und PostgreSQL,
und die Liste sagt, wie du die Datenbank und ihren Benutzer löschst
(`neodesk`, außer du hast andere Namen gewählt):

```bash
sudo -u postgres dropdb neodesk
sudo -u postgres dropuser neodesk
```

## Aus dem Repository bauen {#build-from-the-repository}

Willst du eigene Änderungen betreiben, baue den Server aus einem Checkout:

```bash
git clone --recurse-submodules https://github.com/neo-stk/neodesk.git
cd neodesk
sudo ./install/neodesk.sh --from-source
```

Wähle im Menü **Fresh installation** oder ergänze `--auto`. `--from-source`
baut die Web-App mit npm, baut sie in den Server ein und kompiliert den Server
mit Go. Siehe die Voraussetzungen oben.

Der Checkout enthält das gemeinsame UI-Kit, das Submodul `web-ui/kit`. Nach
einem `git pull` holst du es nach, bevor du wieder baust:

```bash
git submodule update --init web-ui/kit
```

## Nächste Schritte {#next-steps}

- [Die erste Anmeldung](/docs/getting-started/first-sign-in)
- [Einen RustDesk-Client verbinden](/docs/getting-started/connect-a-client)
- [Aktualisieren](/docs/operations/updating) und
  [Backup und Wiederherstellung](/docs/operations/backup)
