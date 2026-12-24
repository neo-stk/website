---
title: USB und Laufwerke
description: USB- und Disc-Laufwerke sperren oder protokollieren, Bildschirme, Festplatten und Nutzung begrenzen und sehen, welches System was einhält.
order: 14.5
---

**USB und Laufwerke** unter **Verwalten**, **Richtlinien und Sicherheit** hält die
Regeln dafür, was ein Gerät nutzen darf: USB-Laufwerke, optische Laufwerke,
Monitore, Festplatten und Nutzungsgrenzen. NeoDesk auf dem Gerät holt seine
Regeln alle fünf Minuten ab, setzt um, was sein System kann, und meldet für
jede Art von Regel, ob es sie einhält. Die Liste zeigt diese Meldungen in der
Spalte **Regeln**, und **Eingehaltene Regeln** zählt die Geräte, die alle
ihre Regeln einhalten.

Nicht jedes System kann jede Regel einhalten. Die Tabelle unten sagt, welche
wo eingehalten werden, und der Regeleditor sagt dasselbe neben jeder Art von
Regel. Eine Regel, die ein Gerät nicht einhalten kann, meldet es als **auf
diesem System nicht unterstützt**, sie zählt also nie als eingehalten.

## Standardregeln und eigene Regeln eines Geräts {#default-rules-and-a-devices-own}

**Standardregeln** öffnet die Regeln, die jedes Gerät für jede Art einhält,
für die es keine eigene Regel hat. **Regeln bearbeiten** in der Zeile eines
Geräts öffnet dessen Regeln: Eine Art, die aus den Standardregeln kommt, sagt
das, und eine Änderung dort gibt dem Gerät eine eigene Regel dieser Art.
**Standardregeln verwenden** gibt eine Art an die Standardregeln zurück.

Ein Gerät bekommt geänderte Regeln, wenn es sie das nächste Mal abholt.
Solange es den Server nicht erreicht, bleiben seine bisherigen Regeln in
Kraft; antwortet der Server ohne Regeln, stellt das Gerät alles wieder her.

## Was jedes System einhält {#what-each-system-follows}

| Regel | Windows | Linux | macOS |
|---|---|---|---|
| **USB-Speicher**: **Gesperrt** | Eingehalten | Eingehalten | Eingehalten |
| **USB-Speicher**: **Nur aufgeführte Geräte** | Eingehalten ab Windows 10 21H2 | Eingehalten | Eingehalten |
| **USB-Speicher protokollieren**, **Nutzung von Disc-Laufwerken protokollieren** | Gemeldet | Gemeldet | Gemeldet |
| **Optische Laufwerke**: **Gesperrt** | Eingehalten | Eingehalten | Eingehalten |
| **Monitore** | Eingehalten | Unter X11 eingehalten; unter Wayland nur **Höchste Helligkeit** | **Höchste Auflösung** und **Zeitplan für die Bildschirme** |
| **Festplatten schreibgeschützt machen** | Wechseldatenträger | Wechseldatenträger | Wechseldatenträger und externe Festplatten |
| **Ausgeblendete Partitionen** | Laufwerksbuchstaben im Datei-Explorer, ab der nächsten Anmeldung | Einhängepunkte in Dateimanagern | Volumes unter `/Volumes`, nicht im Finder |
| **Festplattenverschlüsselung verlangen** | Geprüft (BitLocker) | Geprüft (LUKS) | Geprüft (FileVault) |
| **Festplattenzustand überwachen (S.M.A.R.T.)** | Geprüft | Geprüft, mit smartmontools | Geprüft |
| **CPU-Grenze**, **Speichergrenze** | Für jeden angemeldeten Benutzer eingehalten | Für jeden angemeldeten Benutzer eingehalten | Nicht unterstützt: macOS kann CPU und Speicher eines Benutzers nicht begrenzen |
| **Bandbreitengrenze (Mbit/s)** | Nicht unterstützt: Die QoS-Richtlinien von Windows begrenzen nur, was der ganze Computer sendet | Für jeden angemeldeten Benutzer eingehalten | Nicht unterstützt: Der Paketfilter von macOS unterscheidet beim Bremsen keine Benutzer |
| **Speicherplatz pro Benutzer (GB)** | Eingehalten | Eingehalten, wo das Dateisystem Benutzerkontingente zählt | Nicht unterstützt: APFS hat keine Grenzen pro Benutzer |
| **Erlaubte Programme** | Eingehalten | Für Programme eingehalten, die vom Desktop gestartet werden | Eingehalten |

Regeln hält nur ein installiertes NeoDesk ein: unter Windows der
NeoDesk-Dienst (NeoDesk Desktop oder NeoDesk Companion), unter Linux der
Root-Dienst von NeoDesk Desktop oder NeoDesk Headless und unter macOS der
NeoDesk-Dienst. Eine Kopie, die ohne Installation läuft, meldet jede Regel,
die etwas begrenzt, als nicht unterstützt.

NeoDesk Desktop und NeoDesk Companion unter macOS und Linux halten die Regeln
nur von einem Server ein, den sie über HTTPS erreichen. NeoDesk Companion
unter Windows und NeoDesk Headless halten sie auch über HTTP ein.

NeoDesk Desktop ab 1.6.0-rc.3 und NeoDesk Companion ab 0.0.16 prüfen die
Festplattenverschlüsselung, begrenzen unter Linux
CPU und Speicher, nehmen unter Windows schon eingesteckte USB-Laufwerke vom
Netz und lehnen die Regeln unten ab, die jemanden aussperren würden. Ältere
melden die Festplattenverschlüsselung und die Nutzungsgrenzen als nicht
unterstützt.

NeoDesk Desktop ab 1.6.0-rc.4 und NeoDesk Companion ab 0.0.18 halten die
Regeln für Monitore ein und melden die Laufwerke, die die Protokoll-Schalter
verlangen. Die Meldungen der Laufwerke brauchen außerdem den Server ab
4.0.0-rc.3. Ältere Apps melden
die Regeln für Monitore als nicht unterstützt und melden keine Laufwerke.

Dieselben Apps halten **Festplatten schreibgeschützt machen**,
**Ausgeblendete Partitionen**, **Festplattenzustand überwachen (S.M.A.R.T.)**,
die CPU- und Speichergrenze unter Windows, die Bandbreitengrenze unter Linux,
**Speicherplatz pro Benutzer (GB)** und **Erlaubte Programme** ein. Ältere
melden sie als nicht unterstützt.

"Geprüft" heißt: NeoDesk schaltet die Verschlüsselung nicht ein. Das Gerät
meldet die Regel als eingehalten, wenn die Festplatten, von denen es läuft,
verschlüsselt sind, und als nicht eingehalten, wenn nicht. Eine Regel mit
einem Teil, den das System einhält, und einem, den es nicht kann, meldet es
als **teilweise eingehalten**.

## Protokollierte Laufwerke {#logged-drives}

Mit **USB-Speicher protokollieren** meldet ein Gerät jedes USB-Laufwerk, das
eingesteckt wird, mit **Nutzung von Disc-Laufwerken protokollieren** jede
Disc, die in ein Disc-Laufwerk kommt. Jede Meldung sagt, ob die Regel das
Laufwerk nutzen lässt. Die Meldungen stehen unter **Verwalten**, **Berichte und Protokoll**, **Server-Ereignisse** als **USB-Laufwerk
angeschlossen** und **Disc-Laufwerk genutzt**, mit dem Namen des Laufwerks
und seiner Hersteller- und Produkt-ID in den Details.

Ein Laufwerk, das stecken bleibt, wird einmal gemeldet, nicht bei jedem Start
des Geräts. Eines, das herausgenommen und wieder eingesteckt wird, wird
wieder gemeldet. Solange der Server nicht erreichbar ist, behält das Gerät bis
zu 200 Meldungen und schickt sie später.

## Wie die Regeln umgesetzt werden {#how-the-rules-are-applied}

### Windows {#windows}

- **Gesperrt** stellt die Treiber für USB-Speicher (USBSTOR und UASPStor) ab,
  sodass später eingesteckte Laufwerke nicht starten, und deaktiviert die
  schon eingesteckten USB-Laufwerke. Windows fragt ein Laufwerk vorher: Eines
  mit offenen Dateien bleibt, bis es abgezogen wird, und das Gerät meldet die
  Regel bis dahin als teilweise eingehalten.
- **Nur aufgeführte Geräte** nutzt die Einschränkungen für die
  Geräteinstallation von Windows: USB-Massenspeicher wird über seine
  kompatible ID `USB\Class_08` verweigert, und die eingesteckten Geräte, deren
  Hersteller- und Produkt-ID auf der Liste steht, werden über ihre
  Instanz-ID erlaubt. Das braucht die mehrstufige Auswertung ab Windows 10
  21H2. Verwaltet schon eine andere Richtlinie, etwa eine Gruppenrichtlinie,
  die Einschränkungen für die Geräteinstallation, überlässt NeoDesk sie ihr
  und meldet die Regel als nicht unterstützt.
- **Optische Laufwerke**: Die Richtlinie für den Zugriff auf
  Wechselmedien verweigert Lesen und Schreiben für CD- und DVD-Laufwerke. Sie
  gilt für Laufwerke, die nach der Änderung geöffnet werden.
- **Festplattenverschlüsselung verlangen**: der Schutzstatus von BitLocker
  für das Windows-Laufwerk.
- **Festplatten schreibgeschützt machen**: Die Richtlinie für
  Wechseldatenträger „Schreibzugriff verweigern“ gilt für USB-Laufwerke,
  SD-Karten und andere Wechseldatenträger. Interne Festplatten bleiben
  beschreibbar.
- **Ausgeblendete Partitionen**: Die Richtlinie NoDrives des Datei-Explorers
  blendet die aufgeführten Laufwerksbuchstaben ab der nächsten Anmeldung aus.
  Buchstaben, die eine andere Richtlinie ausgeblendet hat, bleiben
  ausgeblendet. Programme können die Laufwerke weiter öffnen.
- **Festplattenzustand überwachen (S.M.A.R.T.)**: der Zustand, den das
  Storage-Modul für jede physische Festplatte meldet.
- **CPU-Grenze** und **Speichergrenze**: ein Auftragsobjekt (Job Object) für
  jeden angemeldeten Benutzer, in das NeoDesk die Programme dieser Person
  steckt.
- **Speicherplatz pro Benutzer (GB)**: NTFS-Kontingente auf dem Volume der
  Benutzerprofile, für Konten von Personen mit einem Profil. NeoDesk schaltet
  die Durchsetzung ein, wo sie aus war, und die Standardgrenze des Volumes
  bleibt, damit Dienste weiter schreiben können.
- **Erlaubte Programme**: Ein Programm, das nicht auf der Liste steht, wird
  wenige Sekunden nach dem Start beendet. Die Programme von Windows, NeoDesk
  und Programme, die schon liefen, laufen weiter.
- **Monitore**: Die Anzeigekonfiguration der angemeldeten Sitzung legt fest,
  wie viele Bildschirme an sind und mit welcher Auflösung, nur für diese
  Sitzung. **Höchste Helligkeit** gilt für Bildschirme, deren Helligkeit
  Windows einstellen kann, meist eingebaute. Im Zeitraum des **Zeitplans für
  die Bildschirme** schalten sich die Bildschirme nach einer Minute ohne
  Nutzung aus.

### Linux {#linux}

- **USB-Speicher**: Eine udev-Regel in
  `/etc/udev/rules.d/72-neodesk-resource-control.rules` entzieht
  USB-Massenspeicher-Schnittstellen die Freigabe, außer für die aufgeführten
  Hersteller- und Produkt-IDs. Tastaturen, Mäuse und andere USB-Geräte bleiben
  unberührt.
- **Optische Laufwerke**: Dieselbe Datei nimmt den Desktop-Benutzern den
  Zugriff auf die Laufwerke, und eine polkit-Regel hält UDisks davon ab,
  Discs für sie einzuhängen.
- **Festplattenverschlüsselung verlangen**: Die Dateisysteme von `/`, `/usr`,
  `/var` und `/home` müssen auf dm-crypt (LUKS) liegen, auch unter LVM.
- **CPU-Grenze** und **Speichergrenze**: Ein Drop-in für die systemd-Slice
  jedes Benutzers in
  `/etc/systemd/system/user-.slice.d/72-neodesk-usage-limits.conf` setzt
  `CPUQuota` (den Prozentsatz aller Prozessoren) und `MemoryMax`. Es gilt auch
  für Sitzungen, die schon laufen, und braucht systemd mit cgroup v2, das
  aktuelle Versionen von Ubuntu, Debian und Fedora haben.
- **Festplatten schreibgeschützt machen**: Eine udev-Regel in
  `/etc/udev/rules.d/72-neodesk-readonly-disks.rules` macht
  Wechseldatenträger schreibgeschützt, sobald sie kommen, und schon
  eingehängte Dateisysteme werden schreibgeschützt neu eingehängt. Interne
  Festplatten bleiben beschreibbar.
- **Ausgeblendete Partitionen**: Eine udev-Regel in
  `/etc/udev/rules.d/72-neodesk-hidden-partitions.rules` markiert das
  Dateisystem an jedem aufgeführten Einhängepunkt so, dass Dateimanager, die
  UDisks nutzen, etwa GNOME Dateien und Dolphin, es weglassen. Programme und
  das Terminal können den Pfad weiter öffnen.
- **Festplattenzustand überwachen (S.M.A.R.T.)**: `smartctl`, es braucht also
  das Paket smartmontools. Ohne es wird die Regel als nicht unterstützt
  gemeldet.
- **Bandbreitengrenze (Mbit/s)**: Eine eigene nftables-Tabelle von NeoDesk
  begrenzt den Verkehr jedes Benutzers in beide Richtungen; sie braucht
  `nft`. Die Verbindung von NeoDesk zum Server wird nie begrenzt.
- **Speicherplatz pro Benutzer (GB)**: die eigenen Benutzerkontingente des
  Dateisystems. NeoDesk setzt die Grenzen auf einem Dateisystem durch, das die
  Nutzung jedes Benutzers zählt (die Quota-Funktion von ext4 oder die
  Einhängeoption `usrquota`), schaltet das Zählen aber nicht ein, denn das
  braucht ein neues Einhängen. Ein Home auf einem Dateisystem ohne Zählen
  bekommt keine Grenze, und die Meldung sagt das.
- **Erlaubte Programme**: Ein vom Desktop gestartetes Programm, das nicht auf
  der Liste steht, wird wenige Sekunden später beendet. Befehle im Terminal,
  der Desktop selbst, NeoDesk und Programme, die schon liefen, laufen weiter.
- **Monitore**: Auf einem X11-Desktop legt `xrandr` fest, wie viele
  Bildschirme an sind und mit welcher Auflösung, und `xset` schaltet sie im
  Zeitraum des **Zeitplans für die Bildschirme** nach einer Minute ohne
  Nutzung aus. **Höchste Helligkeit** nutzt die Hintergrundbeleuchtung des
  Kernels und gilt deshalb für Bildschirme, die eine haben, meist eingebaute.
  Wayland hat keinen gemeinsamen Weg, Bildschirme zu ändern, deshalb wird dort
  nur **Höchste Helligkeit** eingehalten.

### macOS {#macos}

- **USB-Speicher** und **Optische Laufwerke**: Der NeoDesk-Dienst verweigert
  über Disk Arbitration das Einhängen von USB-Volumes (außer den aufgeführten
  Geräten) und Discs und hängt schon eingehängte aus; Discs werden
  ausgeworfen. Ein Konfigurationsprofil oder MDM ist nicht nötig. Die Regeln
  gelten, solange der Dienst läuft.
- **Festplattenverschlüsselung verlangen**: ob FileVault an ist.
- **Festplatten schreibgeschützt machen**: Der NeoDesk-Dienst hängt die
  Volumes von Wechseldatenträgern und externen Festplatten (USB-Laufwerke,
  SD-Karten, wechselbare oder auswerfbare Medien) schreibgeschützt ein,
  sobald sie kommen, und hängt schon eingehängte so neu ein. Die Festplatte,
  von der das System läuft, interne Festplatten und Disk-Images bleiben
  beschreibbar. Ein Volume, das gerade benutzt wird, bleibt, wie es ist, bis
  es neu eingesteckt wird, und das Gerät meldet die Regel bis dahin als
  teilweise eingehalten.
- **Ausgeblendete Partitionen**: Führe die Volumes mit ihrem Einhängepunkt
  unter `/Volumes` auf, etwa `/Volumes/Daten`. Sie werden so eingehängt, dass
  der Finder sie weglässt; Programme können sie weiter öffnen. `/` und die
  eigenen Volumes des Systems bleiben sichtbar.
- **Festplattenzustand überwachen (S.M.A.R.T.)**: der S.M.A.R.T.-Status, den
  `diskutil` für jede Festplatte meldet.
- **Erlaubte Programme**: Eine App, die nicht auf der Liste steht, wird wenige
  Sekunden nach dem Start beendet. Die Apps und Werkzeuge von macOS, NeoDesk
  und Apps, die schon liefen, laufen weiter.
- **CPU-Grenze**, **Speichergrenze**, **Bandbreitengrenze (Mbit/s)** und
  **Speicherplatz pro Benutzer (GB)** werden als nicht unterstützt gemeldet,
  mit den Gründen aus der Tabelle oben.
- **Monitore**: **Höchste Auflösung** setzt die Auflösung der Bildschirme für
  die angemeldete Sitzung, und im Zeitraum des **Zeitplans für die
  Bildschirme** schickt `pmset` die Bildschirme nach einer Minute ohne Nutzung
  in den Ruhezustand. macOS hat keinen öffentlichen Weg, einen einzelnen
  Bildschirm auszuschalten oder seine Helligkeit einzustellen, deshalb kann es
  **Höchstzahl an Monitoren** und **Höchste Helligkeit** nicht einhalten.

Auf jedem System schaltet die Regel für Monitore nie den Hauptbildschirm oder
den letzten aus, der an ist.

## Regeln, die ein Gerät ablehnt {#rules-a-device-refuses}

Ein Gerät lehnt eine Regel ab, die jemanden aussperren würde, und meldet sie
mit dem Grund als nicht unterstützt:

- Auf einem Computer, der von einem USB-Laufwerk läuft, würden **Gesperrt**
  und **Nur aufgeführte Geräte** ihm seine Systemfestplatte nehmen, deshalb
  bleibt USB-Speicher erlaubt.
- Eine **CPU-Grenze** unter 10 Prozent oder eine **Speichergrenze** unter 25
  Prozent ließe zu wenig, um sich anzumelden. Die andere Grenze gilt weiter.
- Eine **Bandbreitengrenze (Mbit/s)** unter 1 Mbit/s würde Fernsitzungen
  abschneiden.
- Auf einem Computer, der von einem USB-Laufwerk oder Wechseldatenträger
  läuft, würde **Festplatten schreibgeschützt machen** ihm seine
  Systemfestplatte nehmen, deshalb bleiben die Festplatten beschreibbar.
- Ein Benutzer, der schon mehr als neun Zehntel von **Speicherplatz pro
  Benutzer (GB)** belegt, bekommt keine Grenze, denn ein volles Home würde ihn
  aussperren.

Den Grund liest du unter **Regeln bearbeiten** am Gerät: Jede Art von Regel
zeigt die letzte Meldung des Geräts dazu.

## Wenn Regeln wegfallen {#when-the-rules-go}

Fällt eine Regel weg oder hält das Gerät keine Regel einer Art mehr ein,
stellt es beim nächsten Abholen wieder her, was es geändert hat: Die Treiber
bekommen ihre frühere Startart zurück, die Richtlinienwerte und die von
NeoDesk angelegten Registrierungsschlüssel verschwinden, die Regeln für udev,
polkit, systemd und nftables werden gelöscht, schreibgeschützte und
ausgeblendete Volumes werden normal neu eingehängt, und die früheren
Kontingente der Benutzer kommen zurück. Das Deinstallieren von NeoDesk tut
dasselbe.

Bildschirme bekommen zurück, was die Regel für Monitore geändert hat, soweit
die Person es seitdem nicht selbst geändert hat. Diese Änderungen gelten nur
für die Sitzung, ein Neustart bringt also auch die eigenen Einstellungen der
Person zurück, bis die Regel wieder umgesetzt wird.
