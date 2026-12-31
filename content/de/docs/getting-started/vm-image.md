---
title: VM-Image
description: Importiere NeoDesk als fertige virtuelle Maschine in Proxmox VE, VMware, Hyper-V oder VirtualBox und verwalte es über die Web-Konsole.
order: 4.5
seoTitle: NeoDesk VM-Image für Proxmox, VMware, Hyper-V, VirtualBox
---

Das VM-Image ist eine fertige virtuelle Maschine mit `neodesk-server` auf
Debian 13. Es startet den ID-Server, das Relay, die Client-API und die
Web-Konsole in einer Appliance. Du importierst das Image, öffnest die
HTTPS-Adresse von der VM-Konsole und verwaltest Updates,
Betriebssystem-Sicherheitsupdates, Backups und SSH über die Web-Konsole.

## Das Image herunterladen {#download-the-image}

Jedes Server-Release veröffentlicht das VM-Image in vier Formaten aus derselben
Festplatte sowie eine Liste der installierten Debian-Pakete. Lade auf der
[Download-Seite](/de/download/) oder unter
[Releases auf GitHub](https://github.com/neo-stk/neodesk/releases) das
Format herunter, das dein Hypervisor liest.

| Datei | Für |
|-------|-----|
| `neodesk-{{VERSION}}-amd64.qcow2` | Proxmox VE, KVM, libvirt, OpenStack |
| `neodesk-{{VERSION}}-amd64.ova` | VMware ESXi und Workstation, VirtualBox |
| `neodesk-{{VERSION}}-amd64.vhdx.zip` | Hyper-V, Generation 2; entpacke zuerst die VHDX-Datei |
| `neodesk-{{VERSION}}-amd64.raw.xz` | Andere Hypervisoren und Clouds für rohe Festplatten; mit `xz -d` entpacken |
| `neodesk-{{VERSION}}-amd64.packages.txt` | Debian-Pakete, die im Image enthalten sind |

### Den Download prüfen {#check-the-download}

Prüfe das Image vor dem Importieren. Lade `SHA256SUMS` und `SHA256SUMS.sig` aus
demselben Release in den Ordner mit der Image-Datei. Die Signatur umfasst die
Zeile `neodesk-release-files-v1` gefolgt von der Prüfsummenliste. Führe diesen
Befehl in Bash mit OpenSSL 3 aus:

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

Importiere das Image nur, wenn OpenSSL `Signature Verified Successfully` meldet
und `sha256sum` neben dem Dateinamen `OK` ausgibt.

- Das `openssl` von macOS ist LibreSSL und kann Ed25519-Signaturen nicht
  prüfen. Nutze stattdessen OpenSSL 3, zum Beispiel über Homebrew als
  `openssl@3`.
- Unter Windows führst du dieselben Befehle in Git Bash oder WSL aus; siehe
  [Einen Download unter Windows prüfen](/docs/getting-started/windows#check-a-download).

## Voraussetzungen {#requirements}

Gib der virtuellen Maschine mindestens 2 CPUs, 4 GB Arbeitsspeicher und eine
Netzwerkkarte. Die virtuelle Festplatte hat 32 GB und ist dünn bereitgestellt:
Auf dem Host belegt sie anfangs etwa 2 GB und wächst, wenn NeoDesk Daten,
Backups und Aufzeichnungen speichert. Vergrößerst du die virtuelle Festplatte
im Hypervisor, erweitert die VM ihr Root-Dateisystem beim Start automatisch.
Das Image startet mit UEFI oder BIOS, je nachdem, was dein Hypervisor anbietet.

RustDesk-Clients mit leerem Feld **API-Server** brauchen zusätzlich TCP 21114.
Clients brauchen die TCP-Ports 21115 bis 21117 und 21121 sowie UDP-Port 21116,
dazu HTTPS für die Web-Konsole. Die vollständige Liste mit WebSocket-,
Geräte-Agent- und Relay-Knoten-Ports steht unter
[Ports](/docs/operations/ports).

## Importieren {#import}

Importiere das Format, das zu deinem Hypervisor passt, und verbinde die VM mit
einem Netzwerk, das deine Computer und dein Browser erreichen.

### Proxmox VE {#proxmox-ve}

Lege eine VM ohne Festplatte an: kein Installationsmedium, Maschinentyp `q35`,
CPU-Typ `host` oder `x86-64-v2-AES`, 2 CPUs, 4096 MB Arbeitsspeicher und eine
VirtIO-Netzwerkkarte. Importiere dann die `qcow2`-Festplatte auf dem
Proxmox-Host, hänge sie als Startfestplatte ein und starte die VM. Setze für
`<vm-id>` die ID deiner VM und für `<storage>` den Namen deines Speichers ein
(etwa `local-lvm`):

```bash
qm disk import <vm-id> neodesk-{{VERSION}}-amd64.qcow2 <storage>
qm set <vm-id> --scsihw virtio-scsi-single --scsi0 <storage>:vm-<vm-id>-disk-0,discard=on --boot order=scsi0
qm start <vm-id>
```

### VMware ESXi und Workstation {#vmware-esxi-and-workstation}

Wähle in ESXi **Deploy a virtual machine from an OVF or OVA file**, nimm
`neodesk-{{VERSION}}-amd64.ova` und wähle das Zielnetzwerk. In VMware
Workstation wählst du **File**, **Open**, nimmst die `.ova`-Datei und wählst
das Netzwerk.

### VirtualBox {#virtualbox}

Wähle **File**, **Import Appliance** und nimm `neodesk-{{VERSION}}-amd64.ova`.
Stelle den Netzwerkadapter auf **Bridged Adapter** ("Netzwerkbrücke"), damit
andere Computer im Netzwerk die VM erreichen.

### Hyper-V {#hyper-v}

Entpacke die `.vhdx`-Datei aus `neodesk-{{VERSION}}-amd64.vhdx.zip`. Lege eine
VM der Generation 2 mit 2 virtuellen Prozessoren, 4096 MB Startspeicher und
einem virtuellen Switch in deinem Netzwerk an und hänge die entpackte VHDX als
Festplatte ein. Öffne vor dem ersten Start die **Einstellungen** der VM unter
**Sicherheit** und stelle die Secure-Boot-Vorlage auf **Microsoft
UEFI-Zertifizierungsstelle** ("Microsoft UEFI Certificate Authority").

### Rohes Image und andere Hypervisoren {#raw-image-and-other-hypervisors}

Entpacke zuerst `neodesk-{{VERSION}}-amd64.raw.xz`:

```bash
xz -d neodesk-{{VERSION}}-amd64.raw.xz
```

Schreibe die entpackte `.raw`-Datei auf die Festplatte der VM oder wandle sie
mit `qemu-img convert` in das Format deines Hypervisors um.

## Der erste Start {#first-start}

Die VM bezieht beim Start ihre IP-Adresse per DHCP. Der erste Start dauert
etwas länger als spätere, weil die VM ihr eigenes Schlüsselpaar (`id_ed25519`
und `id_ed25519.pub`) und ein selbstsigniertes TLS-Zertifikat erzeugt. Sobald
alles bereit ist, zeigt die VM-Konsole die HTTPS-Adresse der Web-Konsole und
einen einmaligen Einrichtungscode.

Mit Enter öffnest du auf der VM-Konsole ein Menü (ohne Shell) für **Netzwerk**
(DHCP oder feste IP-Adresse, Gateway und DNS), **Zeitzone**, **Neues Passwort
für ein Konto**, **Datenbank prüfen**, **SSH ausschalten**, **Neu starten** und **Herunterfahren**.
Es gibt kein Standardpasswort und keine lokale Shell-Anmeldung.

Öffne die HTTPS-Adresse von der VM-Konsole im Browser. Die Web-Konsole lauscht
auf HTTPS-Port `443`; Port `80` leitet auf HTTPS weiter, und Port `3375` ist
geschlossen. Dein Browser warnt einmal wegen des selbstsignierten Zertifikats,
bis du einen Hostnamen und ein vertrauenswürdiges Zertifikat einrichtest (siehe
[Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls)). Gib auf der
Einrichtungsseite den Einrichtungscode von der VM-Konsole ein und lege das
Admin-Konto an. Danach geht es mit
[Die erste Anmeldung](/docs/getting-started/first-sign-in) weiter, um die
Adresse für Clients zu prüfen und deine ersten Computer hinzuzufügen.

## Die VM betreiben {#operating-the-vm}

Den laufenden Betrieb erledigst du in der Web-Konsole, ohne dich auf dem
Linux-Host anzumelden.

### Ein-Klick-Updates {#one-click-updates}

Öffne **Einstellungen**, **Sicherungen und Updates**, **Updates** in der
Web-Konsole, um NeoDesk zusammen mit seinen Appliance-Skripten und der
Konfiguration mit einem Klick aus dem signierten Update-Paket
(`neodesk-appliance-{{VERSION}}-linux-amd64.tar`) zu aktualisieren.
Debian-Sicherheitsupdates des Betriebssystems laufen getrennt davon unter
**Systemupdates** weiter unten. Bevor ein Update
startet, prüft die VM den freien Speicherplatz, verifiziert Signatur und
Prüfsummen des Pakets und legt automatisch ein Backup an. Kommt der
aktualisierte Server nach dem Neustart nicht gesund hoch, rollt die VM
automatisch auf die vorherige Version zurück.

Willst du nach einem abgeschlossenen Update von Hand zurückkehren, wählt ein
Super-Admin auf der Seite **Updates** **Zurück zu …**. In Netzwerken ohne direkten
Zugriff auf GitHub lädst du auf derselben Seite das signierte
Offline-Update-Paket (`neodesk-appliance-{{VERSION}}-linux-amd64.tar`) hoch.
Details stehen unter [Aktualisieren](/docs/operations/updating#vm-image).

### Systemupdates {#scheduled-os-security-updates}

Debian-Sicherheitsupdates für das Betriebssystem werden getrennt von
NeoDesk-Appliance-Updates über `unattended-upgrades` eingespielt. Unter
**Einstellungen**, **Sicherungen und Updates**, **Updates** öffnest du **Systemupdates**. Unter **Update-Fenster** legst du Startstunde (`0` bis `23`) und Dauer (`1` bis
`8` Stunden) in der Zeitzone der VM fest. Dort kannst du auch den automatischen
Neustart im Fenster einschalten, wenn ein Sicherheitsupdate einen Neustart
verlangt, oder die VM mit **Jetzt neu starten** sofort neu starten.

### Zustandsprüfungen auf der Startseite {#health-checks-on-home}

Die Admin-**Startseite** (siehe [Die Startseite](/docs/console/overview)) zeigt
neben dem Serverstatus auch Zustandsprüfungen der VM an, etwa knappen
Speicherplatz, ausstehende Updates oder anstehende Neustarts, direkt nach der
Anmeldung.

### SSH-Zugang {#ssh-access}

SSH ist standardmäßig ausgeschaltet, und die Anmeldung per Passwort bleibt
deaktiviert. Brauchst du für Fehlersuche oder Wartung Zugriff per Shell, öffne
**Einstellungen**, **Sicherungen und Updates**, **Updates** in der Web-Konsole,
hinterlege einen oder mehrere öffentliche SSH-Schlüssel und schalte SSH ein.
Ein neuer Schlüssel funktioniert erst nach einem Ja am Bildschirm der VM: Drück
dort Enter, wähle **SSH-Schlüssel erlauben** und vergleiche den Fingerabdruck mit
dem, was `ssh-keygen -lf` für deine Schlüsseldatei zeigt. Der Eintrag steht im
Menü, solange ein Schlüssel wartet. Gibt dir dein Anbieter keinen Bildschirm für
die VM, lässt sich ein neuer Schlüssel nicht bestätigen.
SSH erlaubt ausschließlich die Anmeldung per Schlüssel für das Konto `admin`
mit passwortlosem `sudo`. Bist du fertig, schalte SSH auf derselben Seite
wieder aus oder wähle **SSH ausschalten** im Menü der VM-Konsole, ohne eine
Shell zu öffnen.

### Backup und Wiederherstellung auf der VM {#backups-and-restore-on-the-vm}

Vollständige Backups erstellst, planst und spielst du unter **Einstellungen**,
**Sicherungen und Updates**, **Sicherungen** zurück (siehe
[Backup und Wiederherstellung](/docs/operations/backup)). Für tägliche
verschlüsselte Kopien auf externem Speicher siehe
[Wiederherstellung von außerhalb](/docs/operations/backup/offsite-recovery).
Ein vollständiges Backup enthält Datenbank, Einstellungen und das
Serverschlüsselpaar, sodass bestehende Clients nach einer Wiederherstellung
auf einer neuen VM ohne Neukonfiguration verbunden bleiben.
