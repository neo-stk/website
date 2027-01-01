---
title: Aktualisieren
description: Installation mit Docker, Linux, Windows oder VM-Image aktualisieren, den Release-Kanal wählen, die Seite Updates nutzen, Version prüfen und zurückrollen.
order: 5
---

Wie du aktualisierst, hängt davon ab, wie du installiert hast. Eine Docker-Installation zieht ein neueres Image, und Installationen mit `install.sh` oder `neodesk-docker.sh` auf einem systemd-Linux-Host lassen sich im Browser aktualisieren und über **Zurück zu …** auf die vorherige Version zurücksetzen. Die Installer für Linux und Windows ersetzen das Binary des Servers und behalten deine Daten und Einstellungen, das VM-Image aktualisiert NeoDesk zusammen mit seinen Appliance-Skripten und der Konfiguration mit einem Klick in der Konsole (während Debian-Sicherheitsupdates des Betriebssystems getrennt nach Zeitplan laufen), und die Seite **Updates** der Konsole startet Updates für all diese Installationen. Alle beziehen ihre Releases von neo-stk/neodesk auf GitHub. Jedes Release bringt seine Installer und Compose-Dateien mit, und ein Update nimmt den neuen Installer aus dem Release, das es installiert.

## Von 4.3.7 oder älter aktualisieren {#update-from-437-or-older}

Version 27.1 folgt auf 4.3.7: Ab 2027 bestehen Versionen aus Jahr, Release und Fix. Du aktualisierst wie immer.

- **Der erste Start räumt alte Daten auf.** Frühere Versionen haben Ordner, Gruppen, Freigaben und Anmeldungen unter den IDs von Geräten zurückgelassen, die endgültig gelöscht wurden oder eine andere ID bekommen haben. Der Server entfernt sie einmal, und sein Log sagt, wie viele Zeilen es waren. Audit-Log, Tickets, Chat und Aufzeichnungen bleiben.
- **Releases von NeoDesk Companion:** Der Server behält jetzt die neuesten 3 importierten und einige weitere, siehe [alte Releases](/docs/console/companion). Stell die Zahl vor dem nächsten Import ein, wenn du mehr behalten willst.
- **Docker, wenn `docker-compose.yml.new` neben einer `docker-compose.yml` liegt, die du nie geändert hast:** Setz die neue Datei einmal an ihre Stelle, siehe [Docker](#docker).

## Von 4.3.6 oder älter aktualisieren {#update-from-436-or-older}

Sieh dir vor dem Update die Punkte an, die zu deinem Server passen.

- **Linux:** Starte dieses Update mit:

  ```bash
  curl -fsSL https://neode.sk/neodesk.sh | sudo bash -s -- --update
  ```

- **Alarmregeln für CPU, Arbeitsspeicher und Festplatte lösen jetzt aus.** Bei Computern mit NeoDesk Desktop, Companion oder Headless haben sie das nie getan. Sieh dir deine [Regeln](/docs/console/alerts-and-automation#alert-rules) vor dem Update an, vor allem die, die einen Workflow starten oder einen Computer isolieren. Löst eine Regel bei vielen Computern auf einmal aus, kommen die ersten zehn Warnungen einzeln und die übrigen in einer Mail und einer Nachricht pro Kanal.
- **Benachrichtigungskanäle, die auf eine Organisation oder eine Gerätegruppe beschränkt sind,** bekommen nur, was ihre Geräte betrifft, auch aus Regeln und Workflows, die sie nennen. Sie bekommen keine Zusammenfassung mit Wazuh-Alarmen und keine Nachricht eines Workflow-Schritts ohne Geräte, außer der Workflow gehört zu dieser Organisation. Nimm dafür einen Kanal ohne Beschränkung.
- **Freier Platz unter Linux und Windows:** Das Update prüft jetzt zuerst, ob das neue Programm und das Backup passen, und hält an, bevor es etwas ändert, wenn nicht. Wie viel es will, steht unter [Linux](#linux) und [Windows](#windows).
- **Linux, ein eigenes Serverprogramm:** Ist das installierte Programm nicht die Datei seines Releases, tritt das neueste Release an seine Stelle, und deins bleibt daneben als `neodesk-server.replaced`. Programme, die du ab jetzt mit dem Installer baust, bleiben.
- **Linux mit Let's Encrypt:** Das erste Update sagt, aus welchem Ordner es das Zertifikat erneuert. Prüfe, ob es der dieses Servers ist.
- **Linux, eine Datenbank im Menü des Installers umziehen:** Leg die SQLite-Datei vorher in den Ordner des Servers. Das Konto `neodesk` muss sie lesen können.
- **Linux ohne OpenSSL 3, im Entwicklungskanal oder mit Releases von einer anderen Stelle:** `neodesk-setup` bleibt vielleicht, wie es ist, mit einer Warnung. Der Server selbst wird aktualisiert.
- **Windows, ein Server, der ohne den Installer gestartet wird:** Such im Log nach „is used, but“ und „is not used“, siehe [Ordner ohne Einstellung](/docs/getting-started/windows#folders-without-a-setting).
- **Windows mit dem Client-Builder:** Werkzeuge in `C:\tools` oder `C:\vcpkg` brauchen `NEODESK_CLIENT_TOOLCHAIN_ROOT`, `NEODESK_CLIENT_LLVM_ROOT` oder `VCPKG_ROOT`, wenn andere Konten diese Ordner ändern dürfen, siehe [Konfiguration](/docs/operations/configuration#windows).
- **Reverse Proxy vor den Ports der Apps (21114 oder 21121):** Seine Adresse muss in `TRUSTED_PROXIES` stehen, und er muss `X-Forwarded-For` und `X-Forwarded-Proto` senden. Das zählt jetzt auch für Chat, Tickets, Aufzeichnungen und die Frage nach einem Anrufer, siehe [Dem Proxy vertrauen](/docs/operations/reverse-proxy-tls#trusting-the-proxy).
- **Backups:** Ein Backup, das eine Tabelle oder Datei nicht lesen kann, behält den Rest und endet auf `-incomplete.tar.gz`. Es zählt nicht zur Zahl der Backups, die bleiben, und hält ein Update an. Vor dem Wiederherstellen nennt die Konsole, was dem Backup fehlt, und behält dort, was der Server hat. Siehe [Backup und Wiederherstellung](/docs/operations/backup#the-backup-page-in-the-console).
- **Enddatum:** Offene Sitzungen im Browser enden jetzt mit dem Enddatum des Kontos.
- **Skripte:** Schalter in der API (Verbindungsmodus, Client-Sitzungen, Konsolensitzungen, Beitritt) nehmen nur `true` oder `false`. Alles andere, etwa `"true"` oder `0`, bekommt 400 mit `invalid_value`. `PUT /api/config/<key>` schreibt nur die Einstellungen, die die Konsole darüber speichert, und antwortet bei jedem anderen Schlüssel mit 400. Ein Feld, das du beim Speichern des Verbindungsmodus, der Client-Sitzungen oder des Beitritts weglässt, bleibt, wie es ist. `neodesk-server backup` endet mit 1, wenn dem Backup etwas fehlt. `neodesk backups check` prüft ein Backup vor dem Wiederherstellen, und `neodesk backups restore` braucht `--allow-missing-accounts` für eines ohne Konten.
- **Cluster:** Aktualisiere alle Knoten zusammen.

## Von 4.3.5 oder älter aktualisieren {#update-from-435-or-older}

Sieh dir vor dem Update die Punkte an, die zu deinem Server passen.

**Reverse Proxys**

- **Ein Proxy vor den Ports der Apps (21114 oder 21121):** Trag zuerst seine Adresse in `TRUSTED_PROXIES` ein, bei einem Proxy auf demselben Rechner `127.0.0.1/32,::1/128`. Ohne sie zählen alle Apps hinter dem Proxy als ein Client, und ein paar falsche Passwörter sperren die Anmeldung für alle einige Minuten lang. Sagt das Log des Servers beim Start „without TRUSTED_PROXIES“ und steht so ein Proxy davor, betrifft dich das. Siehe [Dem Proxy vertrauen](/docs/operations/reverse-proxy-tls#trusting-the-proxy).
- **`TRUSTED_PROXIES` ist schon gesetzt:** Es muss auch den Proxy vor der Konsole nennen. Sonst funktionieren Passkeys und die Netzwerkbeschränkung der Konsole nicht mehr, bis du ihn einträgst. Unter Docker nennst du das Netz des Proxys.
- Ein Proxy nur vor der Konsole, ohne `TRUSTED_PROXIES`, funktioniert wie bisher.

**Konten und Anmeldung**

- **Serveradministratoren** lesen die Einstellungen für LDAP, Single Sign-on, den Mailserver und die Umgebung. Speichern kann sie nur ein Super-Admin, und nur er geht auf eine frühere Version zurück. Hat dein Server keinen Super-Admin, leg [auf dem Server](/docs/people/users-and-roles#password-rules) mit `reset-password` und einem neuen Namen einen an.
- **Single Sign-on:** Such nach Konten, die zwei Personen nutzen, und leg vor dem Update für jede Person ein eigenes an. Bei der nächsten Anmeldung wird jedes Konto mit der Person verknüpft, die sich daran anmeldet, und jemand anderes wird ab dann abgelehnt. Ein geteiltes Konto bleibt also bei der Person, die sich zuerst anmeldet; ein Admin kann es mit [**Single-Sign-on-Verknüpfung lösen…**](/docs/people/oidc#clear-a-link) jemand anderem geben. Siehe [Welches Konto eine Person bekommt](/docs/people/oidc#which-account-a-person-gets). Mehrere Server an einer Datenbank brauchen dieselben Einstellungen für Single Sign-on, auch dieselbe Client-ID.
- **SAML:** Eine persistente NameID muss eine sein, die der Anbieter vergibt, kein Feld, das Personen selbst ändern können.

**Je nach Installation**

- **Docker,** mit dem Skript installiert: Aktualisiere einmal auf dem Host, nicht im Browser. Danach bringen Updates aus dem Browser das neue Skript mit.

  ```bash
  sudo bash /opt/neodesk/docker/neodesk-docker.sh update
  ```

- **Windows:** Lade den Installer neu herunter und starte ihn einmal auf jedem Server, in PowerShell als Administrator. Nimm dieses Mal nicht die Kopie in `C:\NeoDesk` und nicht die Seite **Updates** der Konsole, denn die ändert die Ordner nicht.

  ```powershell
  Invoke-WebRequest https://neode.sk/neodesk.ps1 -OutFile $env:TEMP\neodesk.ps1 -UseBasicParsing
  powershell -NoProfile -ExecutionPolicy Bypass -File $env:TEMP\neodesk.ps1 -Update
  ```

  Die Ordner des Servers und seine Backups gehören dann den Administratoren, und Rechte, die du dort anderen Konten gegeben hast, werden entzogen. Ein Backup-Programm braucht ein Konto in Administratoren oder Sicherungs-Operatoren. Hält das Update an und nennt ein Konto, siehe [Wenn der Installer ein Konto nennt](/docs/getting-started/windows#when-the-installer-names-an-account).
- **VM-Image:** Ein neuer SSH-Schlüssel funktioniert erst nach einem Ja am Bildschirm der VM. Gibt dir dein Anbieter keinen Bildschirm, hinterlege deine Schlüssel vor dem Update. Schlüssel, die heute funktionieren, bleiben.
- **Cluster:** Aktualisiere alle Server in einem Zug, unter Kubernetes wie sonst einen Pod nach dem anderen. Die Abrechnung und die Obergrenzen automatischer Aktionen folgen den neuen Regeln, sobald alle mit 4.3.6 laufen.
- **Ein Server ohne seine Konsole** braucht `CONSOLE_PORT=0`. Sonst bekommen die Apps keine Antwort von der API, bis eine Konsole gestartet ist.

**Aufzeichnungen und Abrechnung**

- **Aufzeichnungen** halten an, wenn auf ihrem Datenträger weniger als 500 MB frei sind (5 % bei einem Datenträger unter 10 GB). Sitzungen, die aufgezeichnet werden müssen, werden dann abgelehnt. Prüfe vorher den freien Platz. Siehe [Einstellungen für Aufzeichnungen](/docs/console/settings/recordings).
- **Abrechnung:** Laufen Sitzungen eines Vertrags gleichzeitig, zählt jede enthaltene Minute einmal. Helfen zwei Techniker gleichzeitig je 60 Minuten, sind das 120 Minuten. Bei 60 enthaltenen Minuten sind die anderen 60 also Mehrzeit. Soll so ein Kunde zahlen wie bisher, gib ihm ein Paket mit mehr Minuten. Vergleiche die ersten Abrechnungen mit dem Vormonat.

**Skripte und eigene Programme**

- `/api/config/<key>` und das Speichern der Einstellungen für LDAP oder OpenID Connect brauchen einen Schlüssel mit der Rolle Super-Admin oder Administrator.
- Das Genehmigen eines neuen Geräteschlüssels braucht seinen `key_hash`: `key` in `POST /api/onboard/devices/<id>/approve-key`, `--key` bei `neodesk invites approve-key`.
- `PUT /api/remote-targets/<id>` mit einem anderen Host, Port oder Protokoll löscht das gespeicherte Passwort. Schick es danach mit `PUT /api/remote-targets/<id>/credentials` erneut.
- `POST /api/mesh/devices/<id>/share` braucht zusätzlich `guest.create`.
- `POST /api/device-group`, `/api/user-groups` und das Schreiben unter `/api/strategies` brauchen einen Super-Admin oder Globalen Administrator.
- `neodesk mcp` braucht `--allow-exec` für Flottenaufgaben, Workflows und Wazuh-Agents. `neodesk chat team-delete` und `neodesk chat canned-remove` fragen vorher nach, Skripte geben ihnen also `--yes` mit.
- `neodesk generator install` nimmt kein Repository, keinen Ref und kein Tag. Die Quelle des Client-Builders steht in der env-Datei auf dem Host.
- **Wazuh-Dashboards:** Importiere sie erneut mit der Option `--link-format` des Import-Skripts, um die Adresse jedes Links zur Konsole zu sehen.
- Das SCIM-Token eines Globalen Administrators kann keine Administratoren in Gruppen aufnehmen oder daraus entfernen.
- Eine CDAP-Bridge, die sich mit einem Passwort anmeldet, folgt den Anmelderegeln des Servers. Nutzt ihr Konto Single Sign-on oder einen Passkey, oder muss es noch ein neues Passwort setzen, gib der Bridge einen API-Schlüssel.
- Eigene Agents bekommen ihr Gerätetoken von `register-status` nur mit einem Nachweis des Geräteschlüssels.
- `POST /api/nd/connect`, `/api/nd/session/<id>`, `/api/nd/peers`, `/api/nd/peer/<id>` und `/ws/nd-relay` gibt es nicht mehr. Keine App von NeoDesk nutzt sie.

## Von 4.3.4 oder älter aktualisieren {#update-from-434-or-older}

4.3.5 behebt Sicherungen, die Erfolg meldeten, ohne die ganze Datenbank zu enthalten.

- **Prüfe deine Sicherungen:** siehe [Eine Sicherung aus 4.3.4 oder älter prüfen](/docs/operations/backup#check-a-backup-from-434-or-older). Erstelle nach dem Update eine neue.
- **Die Sicherung vor einem Update muss jetzt gelingen.** Schlägt sie fehl, hält das Update an und nennt den Grund. Auf der Seite **Updates** der Konsole kannst du dich entscheiden, ohne Sicherung zu aktualisieren.
- **Bandbreitenlimit des Relays:** Das Gesamtlimit zählte bei Sitzungen zwischen installierten Apps jedes Byte doppelt. Ein Server an seinem Limit lässt nach dem Update etwa doppelt so viel durch, also das, was du eingestellt hast. Senke das Limit, wenn deine Leitung das nicht schafft.

## Von 4.3.3 oder älter aktualisieren {#update-from-433-or-older}

4.3.4 schließt Sicherheitslücken. Sieh dir vor dem Update die Punkte an, die zu deinem Server passen:

- **Windows:** Nimm dieses Mal den [Update-Befehl](#windows), nicht die Seite **Updates** der Konsole. Versionen bis 4.3.3 geben der neuen Version nur 10 Sekunden zum Starten, und das reicht auf vielen Servern mit Microsoft Defender nicht.
- **Single Sign-on mit OpenID Connect:** Achte darauf, dass ein Administrator ein lokales Konto mit Passwort hat. Wenn dein Anbieter keinen Benutzernamen mitschickt, wie Google, braucht jedes Konto eine E-Mail-Adresse, siehe [Single Sign-on](/docs/people/oidc).
- **Eigene Agents** an der Geräte-API der Konsole: Auf einem Server im Modus Verwaltet oder Gesperrt brauchen sie eine Genehmigung oder das Enrollment-Token einer Agent-Vorlage. Tokens, die sie ohne beides bekommen haben, enden mit dem Update.
- **RDP-Ziele:** **TLS-Verschlüsselung** und **Fingerabdruck des vertrauenswürdigen Zertifikats** wirken jetzt, siehe [Remote-Ziele](/docs/console/remote-targets).
- **PostgreSQL:** Nimm `pool_max_conns=20` nach dem Update wieder aus `DATABASE_URL`, falls du es für 4.3.3 eingetragen hast.
- **Cluster:** Aktualisiere alle Server zusammen.
- **Computer mit der RustDesk-App**, die du genehmigt hast, während sie ausgeschaltet waren, und die seitdem nicht verbunden waren, zeigen auf ihrer Seite **Neuer Schlüssel**, wenn sie zurückkommen. Vergleiche Adresse, Zeit und Fingerabdruck mit dem Computer und wähle dann **Neuen Schlüssel genehmigen**. Diese Abfrage nennt die, die es betreffen kann:

  ```sql
  SELECT id, hostname, ip, last_online FROM peers
  WHERE soft_deleted = 0 AND (pk IS NULL OR length(pk) = 0)
    AND (COALESCE(device_type, '') IN ('', 'rustdesk') OR device_type LIKE 'neodesk%')
    AND NOT EXISTS (SELECT 1 FROM server_config WHERE key = 'device_public_key_' || peers.id);
  ```

  Für PostgreSQL schreibst du `soft_deleted = FALSE`. Apps, die sich nur zu anderen verbinden, stehen auch in der Liste und brauchen nichts.

## Von 4.2.0 oder älter aktualisieren {#update-from-420-or-older}

Diese Versionen finden Updates nicht von selbst, weil NeoDesk auf GitHub von `neodeskapp` zu `neo-stk` umgezogen ist. Aktualisiere einmal so; danach klappen Updates wieder wie gewohnt, auch aus der Konsole.

- **Linux:**

  ```bash
  sudo UPDATE_GITHUB_OWNER=neo-stk neodesk-setup --update
  ```

- **Windows**, in der PowerShell als Administrator:

  ```powershell
  $env:UPDATE_GITHUB_OWNER = 'neo-stk'
  powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1 -Update
  ```

- **Docker**, mit dem Skript installiert. Für den Entwicklungs-Build schreibst du `dev` statt `latest`:

  ```bash
  sudo curl -fsSL https://neode.sk/neodesk-docker.sh -o /opt/neodesk/docker/neodesk-docker.sh &&
  sudo bash /opt/neodesk/docker/neodesk-docker.sh update --tag latest
  ```

- **Eigene Compose-Datei, Kubernetes oder Unraid:** Ändere im Namen des Images `ghcr.io/neodeskapp/` zu `ghcr.io/neo-stk/` und aktualisiere dann wie gewohnt. Eine festgelegte Version braucht auch den neuen Tag.
- **VM-Image:** Lade `neodesk-appliance-{{VERSION}}-linux-amd64.tar` aus dem [neuesten Release](https://github.com/neo-stk/neodesk/releases/latest) herunter. Wähle dann **Update-Datei hochladen…** in der Konsole unter **Einstellungen**, **Sicherungen und Updates**, **Updates**.

3.6.0-rc.4 und älter brauchen [einen anderen Schritt](#update-a-360-rc4-install).

## Die Releases bisher {#releases-so-far}

Das erste stabile Release von NeoDesk ist 3.6.0 vom 29. November 2026. Die Release Candidates davor, 3.6.0-rc.1 bis 3.6.0-rc.7, waren Pre-Releases. 4.0.0 ist das erste stabile Release von NeoDesk 4; seine Release Candidates 4.0.0-rc.1 bis 4.0.0-rc.3 waren ebenfalls Pre-Releases. Das neueste Release ist {{VERSION}}. Der Kanal Stabil installiert das neueste stabile Release, und das Image `latest` unter Docker ebenso.

## Von 3.6.0 oder 3.7.0-rc.1 aktualisieren {#update-from-360-or-370-rc1}

4.0 ändert Schnittstellen, auf die sich Skripte und Apps verlassen.
Aktualisiere wie unten beschrieben und prüfe dann diese Punkte; die Release
Notes von [4.0.0](https://github.com/neo-stk/neodesk/releases/tag/v4.0.0)
und seinen Kandidaten
[4.0.0-rc.1](https://github.com/neo-stk/neodesk/releases/tag/v4.0.0-rc.1),
[4.0.0-rc.2](https://github.com/neo-stk/neodesk/releases/tag/v4.0.0-rc.2)
und [4.0.0-rc.3](https://github.com/neo-stk/neodesk/releases/tag/v4.0.0-rc.3)
haben die vollständige Liste. Zu 4.0.0 gehören NeoDesk Desktop 1.6.0,
NeoDesk Companion 1.0.0 und NeoDesk Headless 1.6.0.

- **Aktualisiere die Apps.** Chat, Netzwerkverkehr, Dateigrößen und
  Downloads, Verbindungsmodi und Zeitlimits von Skripten brauchen NeoDesk
  Desktop 1.6.0-rc.2 oder NeoDesk Companion 0.0.15. Ältere Apps verbinden
  sich weiter für Fernsitzungen; was ihnen fehlt, steht unter
  [Apps und Serverversionen](#apps-and-server-versions). Ein Companion 0.0.14
  oder älter muss einmal von Hand installiert werden, um
  [Updates vom Server](/docs/console/companion#updates) zu bekommen.
- **Prüf die Zeitzone.** `BILLING_TIMEZONE` wird nicht mehr gelesen. Das
  Update übernimmt sie, oder die unter **Einstellungen**, **Server**, **Zeit** gespeicherte
  Zeitzone der Abrechnung, einmal in `SERVER_TIMEZONE`; ohne beide nimmt der
  Server UTC. Siehe [Zeiteinstellungen](/docs/console/settings/time).
- **Die Abrechnung führt Geld in kleinsten Einheiten.** Gespeicherte Beträge
  werden umgerechnet. API-Felder wie `overage_rate` heißen jetzt
  `overage_rate_minor`, und die Währungsliste und ihre Befehle gibt es nicht
  mehr. Siehe [Abrechnung](/docs/console/billing).
- **Zeiten in der API sind RFC 3339** in UTC mit Millisekunden, und eine
  nicht gesetzte Zeit ist `null`. Felder, die Unix-Zahlen waren, haben neue
  Namen, die auf `_at` enden. Pass Skripte an, die sie lesen; siehe
  [Die HTTP-API](/docs/development/api).
- **Zahlen in der API nennen ihre Einheit**, etwa `uptime_seconds`,
  `memory_bytes` oder `max_bandwidth_bps` in Bit pro Sekunde, und manche haben
  mit dem Namen ihre Einheit gewechselt. Eine Anfrage, die noch einen alten
  Namen schickt, wird mit 400 abgelehnt; siehe
  [Formate in der API](/docs/development/api#formats-in-the-api).
- **CSV-Exporte haben eine Form**: UTF-8 mit Byte Order Mark, durch Kommas
  getrennt, Zeiten in RFC 3339 und neue Dateinamen wie
  `billing-reports-2026-12-02.csv`.
- **Logzeilen** beginnen mit einer UTC-Zeit mit Millisekunden, auch im
  Textmodus.
- **Ein Kubernetes-Cluster** braucht für dieses Update einmal einen
  vollständigen Neustart statt eines rollierenden; siehe
  [Kubernetes](/docs/getting-started/kubernetes#updating-from-400-rc1-or-older).
- **Gebrandete Companions** kommen nur noch aus eingebetteten Builds; den
  Download-Modus des Generators gibt es nicht mehr.
- **Die Netzwerk-Tools** erreichen private Adressen nur für Konten mit
  **Servereinstellungen ändern**; siehe
  [Netzwerk-Tools](/docs/console/network-tools).
- **`neodesk mcp`** bietet einem Client, der dich nicht fragen kann, keine
  Tools an, die löschen, etwas ausführen oder Berechtigungen ändern, außer
  mit `--allow-agent-confirm`; siehe [MCP](/docs/command-line/mcp).
- **Sicherungen außerhalb** brauchen restic 0.18 oder neuer; siehe
  [Wiederherstellung von außerhalb](/docs/operations/backup/offsite-recovery).

## Apps und Serverversionen {#apps-and-server-versions}

Server 4.0 und die mit ihm erschienenen Apps nennen in den Feldern des
Geräteprotokolls die Einheit, etwa `received_bps`, `size_bytes` und
`timeout_seconds`, und schicken Zeiten als Text in RFC 3339 statt als
Unix-Zahlen. Keine Seite liest die alten Namen.
Eine App und ein Server von verschiedenen Seiten dieser Änderung verlieren
deshalb einige Angaben. Fernsitzungen funktionieren in jeder Kombination.

| App | Server 3.6.0 oder 3.7.0-rc.1 | Server 4.0.0-rc.1 oder neuer |
|-----|------------------------------|------------------------------|
| NeoDesk Desktop 1.6.0-rc.1 oder älter, NeoDesk Companion 0.0.14 oder älter | Alles | Fernsitzungen, mit den Lücken unten |
| NeoDesk Desktop 1.6.0-rc.2 oder neuer, NeoDesk Companion 0.0.15 oder neuer | Fernsitzungen, mit den Lücken unten | Alles |

Eine ältere App an einem Server 4.0:

- Das Gerätepanel zeigt keinen Netzwerkverkehr: keine Zeile **Netzwerk** und
  kein Netzwerkdiagramm.
- **Dateien** im Gerätepanel zeigt jede Datei mit 0 B, und ein Download hört
  nach den ersten 65 kB der Datei auf.
- Eine Änderung des **Verbindungsmodus** lehnt die App ab, sie steht dann auf
  **Abgelehnt**.
- Skripte in Flottenläufen bekommen das Zeitlimit der App von 5 Minuten statt
  des eingestellten.
- Der Chat öffnet sich nicht: Der Server lehnt die Chat-Protokollversion 2
  der App ab. Siehe [Chat](/docs/console/chat).
- Der Companion zeigt die Größe von Ticketdateien als 0 B.

USB- und Laufwerksregeln brauchen ohnehin NeoDesk Desktop 1.6.0-rc.2 oder
NeoDesk Companion 0.0.15; ältere Apps befolgen sie nicht.

Eine neuere App an einem Server 3.6.0 oder 3.7.0-rc.1:

- Das Gerätepanel zeigt keinen Netzwerkverkehr.
- **Prozesse** zeigt jeden Prozess mit 0 % CPU und ohne Arbeitsspeicher.
- **Dateien** zeigt jede Datei mit 0 B, und ein Download hört nach den ersten
  65 kB auf.
- Eine Änderung des **Verbindungsmodus** lehnt die App ab.
- Skripte in Flottenläufen bekommen das Zeitlimit der App von 5 Minuten.
- Der Chat öffnet sich nicht: Die App fragt nach Chat-Protokollversion 3, die
  diese Server nicht haben.
- Der Companion zeigt die Größe von Ticketdateien als 0 B.

Diese Server haben keine USB- und Laufwerksregeln für Apps, dort fehlt also
nichts. Aktualisiere Server und Apps zusammen, den Server zuerst.

## Eine Installation von 3.6.0-rc.4 aktualisieren {#update-a-360-rc4-install}

Eine Installation von 3.6.0-rc.4 oder älter braucht einen Schritt von Hand. Ihr Update-Befehl holt den Installer aus dem Branch main des Repositorys, wo er nicht mehr liegt. Unter Linux und Windows aktualisiert er den Server trotzdem, behält aber den alten Installer. Unter Docker bricht er mit einem Downloadfehler ab, bevor er etwas ändert. Führe den neuen Installer einmal so aus wie unten. Danach funktionieren die Update-Befehle weiter unten wieder. Die Seite **Updates** der Konsole ersetzt nur das Binary des Servers, deshalb ist der Schritt in jedem Fall einmal nötig.

Unter Linux:

```bash
curl -fsSL https://neode.sk/neodesk.sh | sudo bash -s -- --update
```

Er aktualisiert den Server, speichert den Installer als `neodesk-setup`, legt die Befehlszeile `neodesk` nach `/usr/local/bin` und verschiebt die Backups von `/opt/rustdesk-backups` nach `/opt/neodesk-backups`.

Unter Docker:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash
```

Eine Installation, die auf eine Version festgelegt ist, bleibt mit diesem Befehl auf ihr, zum Beispiel eine, die mit `--version 3.6.0-rc.4` installiert wurde; die Zusammenfassung am Ende sagt dann „pinned“. So bringst du sie auf das neueste Release und lässt sie wieder neuen Releases folgen:

```bash
curl -fsSL https://neode.sk/install.sh | sudo bash -s -- --version latest
```

Unter Windows öffnest du PowerShell als Administrator, lädst den Installer herunter und startest sein Update:

```powershell
Invoke-WebRequest https://neode.sk/neodesk.ps1 -OutFile $env:TEMP\neodesk.ps1 -UseBasicParsing
powershell -NoProfile -ExecutionPolicy Bypass -File $env:TEMP\neodesk.ps1 -Update
```

`-ExecutionPolicy Bypass` lässt das Skript auch laufen, wo die Ausführungsrichtlinie Skripte sperrt, wie unter Windows 10 und 11 standardmäßig.

Er speichert sich als `C:\NeoDesk\neodesk.ps1` und legt `neodesk` in den `Path` des Rechners.

## Der Port der Konsole nach dem Update {#the-consoles-port-after-the-update}

Der Standardport der Konsole ist seit 3.6.0-rc.5 3375; vorher war es 5000. HTTPS bleibt auf 5443.

- Installationen unter Linux und Windows behalten ihren Port. Die Installer haben den Port in die env-Datei jeder Installation geschrieben, und eine Installation, deren Einstellungen einen Port nennen, behält ihn.
- Docker-Installationen mit der mitgelieferten Compose-Datei wechseln beim nächsten Update mit dem Skript auf 3375, und das Update endet mit „The console now answers on port 3375; it was 5000“. Um bei 5000 zu bleiben, füge diese Zeile vor dem Update in `/opt/neodesk/docker/.env` ein, oder danach und aktualisiere noch einmal:

  ```ini
  NEODESK_CONSOLE_PORT=5000
  ```

- Ein eigener Reverse Proxy vor einer Docker-Installation muss nach dem Update an 3375 weiterleiten, außer du bleibst bei 5000. Mit `--domain` (Traefik) ändert sich für dich nichts: Die Konsole bleibt auf 443.

## Vor dem Update {#before-you-update}

Mach ein Backup, siehe [Backup und Wiederherstellung](/docs/operations/backup), und notiere die Version, die gerade läuft (siehe [Die Version prüfen](#check-the-version)), damit du zu ihr zurückkehren kannst.

## Release-Kanäle {#release-channels}

| Kanal | Was er installiert |
|---------|------------------|
| Stabil | Das neueste stabile Release. |
| Entwicklung | Den Entwicklungs-Build: das Pre-Release mit dem Tag `dev`, das neu aus `main` gebaut wird, wenn sich dort der Server oder die Web-App ändert. Dabei kann etwas kaputtgehen. |

Stabil ist der Standard. Eine Installation unter Linux oder Windows speichert ihren Kanal als `UPDATE_GITHUB_BRANCH` in der env-Datei: `main` für Stabil, `dev` für Entwicklung. Die Werte benennen den Kanal, keinen Git-Branch. Ändern kannst du ihn mit `--channel` (`-Channel` unter Windows), im Menü des Installers mit **Update**, dann **Switch update channel**, oder mit **Update-Kanal** auf der Seite **Updates** der Konsole.

Hat das Repository noch gar kein Release, nimmt eine neue Installation unter Linux oder Windows ohne angegebenen Kanal den Entwicklungs-Build und bleibt auf diesem Kanal. Wechsle zu Stabil, sobald ein Release erschienen ist, zum Beispiel unter Linux:

```bash
sudo neodesk-setup --update --channel stable
```

Unter Docker ist der Image-Tag der Kanal: `latest` ist das neueste stabile Release, wie bei Stabil oben, `dev` der Entwicklungs-Build, und die Versionsnummer eines Releases legt dich auf genau dieses Release fest.

## Docker {#docker}

Im Ordner mit `docker-compose.yml` (`/opt/neodesk/docker` bei einer Installation mit dem Skript):

```bash
sudo bash neodesk-docker.sh update
```

Ohne das Skript, bei einer eigenen Compose-Datei:

```bash
docker compose pull &&
docker compose up -d
```

Compose ersetzt den Container durch einen aus dem neuen Image, und die Datenbank, die Schlüssel und die Dateien der Konsole bleiben in ihren Volumes. Der Server aktualisiert seine Datenbanktabellen beim Start. Verfolge den Start und prüfe, ob der Container „healthy“ wird:

```bash
docker compose logs -f neodesk
docker compose ps
```

Das Skript nimmt das Image eines Releases über den Digest aus der signierten Liste des Releases. `docker compose pull` nimmt es über seinen Tag, ohne diese Prüfung. Danach stoppt das Skript den Container, sichert die Datenvolumes in einer `.tar.gz` und startet das neue Image. Die importierten Versionen von NeoDesk Companion sind nicht in diesem Archiv, und beim Zurückkehren bleiben die auf dem Server erhalten. Die Kopien von `.env` und den Compose-Dateien liegen neben dem Archiv unter `backups` im Installationsordner. Bewahre [alle Dateien mit demselben Zeitstempel](/docs/operations/backup#a-docker-cold-backup) zusammen auf. Ist der neue Container nicht innerhalb von drei Minuten „healthy“, legt das Skript die alten Einstellungen zurück und kehrt zum vorherigen Image zurück. Startet auch das vorherige Image nicht, versucht das Skript, das Backup einzuspielen. Fehlt der vollständige PostgreSQL-Dump, überspringt es die Wiederherstellung von Dateien und Datenbank. Stelle eine externe Datenbank und die zugehörigen Dateien selbst wieder her. Haben sich Image und Einstellungen nicht geändert, ändert es nichts. Bei geänderten Einstellungen, etwa mit `--domain` oder `--no-traefik`, kann Compose Container ohne Sicherung neu erstellen.

Das Skript ersetzt außerdem `docker-compose.yml` durch die Fassung des Releases, das der Image-Tag nennt, und sich selbst durch das `neodesk-docker.sh` dieses Releases, beide gegen die signierten `SHA256SUMS` des Releases geprüft. Auf einem Rechner ohne OpenSSL 3 prüft das installierte Image die Signatur. Eine Compose-Datei, die du von Hand geändert hast, bleibt, und die neue wird daneben als `docker-compose.yml.new` gespeichert. Halte deine eigenen Änderungen in `docker-compose.override.yml` im selben Ordner, das Docker Compose ebenfalls liest.

Bis 4.3.7 meldete das Skript das auch bei einer unveränderten `docker-compose.yml`, sobald du einmal zu einer älteren Version zurückgegangen warst, und behielt von da an die alte Datei. Wenn du die Meldung siehst, ohne die Datei geändert zu haben, setze die neue einmal an ihre Stelle und starte das Update noch einmal. Spätere Updates ersetzen sie wieder von selbst.

```bash
cd /opt/neodesk/docker
sudo mv docker-compose.yml.new docker-compose.yml
sudo bash neodesk-docker.sh update
```

Seit 3.6.0-rc.5 ist das Daten-Volume im Container unter `/opt/neodesk/data` eingebunden statt unter `/opt/rustdesk`. Das Update des Skripts ändert `/opt/rustdesk` in `.env`, in einer Compose-Datei, die du geändert hast, und in `docker-compose.override.yml` zu `/opt/neodesk/data`, und die alten Dateien bleiben in seinem Backup. Eine eigene Compose-Datei, die das Volume noch unter `/opt/rustdesk` einbindet, funktioniert weiter, und das Log des Containers sagt, dass du sie auf `/opt/neodesk/data` ändern sollst.

`NEODESK_IMAGE_TAG` in `.env` entscheidet, welches Image du bekommst, `latest`, solange du keinen Tag setzt. Ist dort eine Version festgelegt, holt `docker compose pull` nichts Neueres. Ändere dann zuerst den Tag, oder gib dem Skript `--tag latest` mit.

### Browser-Updates auf systemd-Hosts {#browser-updates-on-systemd-hosts}

Docker-Compose-Installationen, die mit `install.sh` oder `neodesk-docker.sh` auf einem Linux-Host mit systemd eingerichtet wurden, unterstützen Ein-Klick-Updates und **Zurück zu …** direkt über die Seite **Updates** der Web-Konsole. Der Container bindet einen Updater-Ordner vom Host ein (`${NEODESK_UPDATER_DIR:-./updater}:/app/data/host-updater`) und mountet kein `/var/run/docker.sock`. Wenn du ein Update oder **Zurück zu …** im Browser startest, schreibt der Container die Anfrage in diesen Ordner, und die systemd-Path-Unit `neodesk-docker-update.path` startet `neodesk-docker-update.service` auf dem Host. Der Dienst sichert die Daten, zieht das neue Image, erstellt den Container neu und rollt automatisch zurück, falls der neue Container nicht gesund wird. Das Update bringt auch das `neodesk-docker.sh` des Releases mit. Auf der Kommandozeile einer per Skript installierten Umgebung führt `sudo bash neodesk-docker.sh rollback --yes` dasselbe Rollback aus.

Eigene Compose-Setups, Synology-NAS-Installationen und Kubernetes-Cluster nutzen den Host-systemd-Updater nicht und aktualisieren weiter über Host-Befehle (`docker compose pull` und `docker compose up -d` oder Helm und Manifeste unter Kubernetes).

### Aus dem Repository gebaut {#built-from-the-repository}

Ein mit `install/docker-compose.single.yml` gebautes Image wird nicht gezogen. Hol den aktuellen Stand des Repositorys und baue im geklonten Ordner neu:

```bash
git pull &&
git submodule update --init web-ui/kit &&
NEODESK_COMMIT_SHA=$(git rev-parse HEAD) docker compose -f install/docker-compose.single.yml up -d --build
```

## Linux {#linux}

```bash
sudo neodesk-setup --update
```

`neodesk-setup` ist der Installer, den die Installation als Befehl hinterlassen hat. `sudo neodesk --update` erreicht ihn ebenfalls. `--update` läuft ohne Rückfragen. Im Menü (`sudo neodesk-setup`) heißt dasselbe **Update**, dann **Update now**.

Hat das Release, das es installiert, einen neueren Installer als das installierte `neodesk-setup`, läuft das Update zuerst in diesem Installer weiter, damit die Prüfungen des neuen Releases gelten: `neodesk-setup` holt das `neodesk.sh` des Releases, prüft es gegen die signierte `SHA256SUMS` des Releases und startet es mit denselben Optionen, bevor es etwas anhält oder ändert. Das Release ist das einer `--binary`-Datei, sonst das neueste aus dem Kanal der Installation. Passen die Datei oder ihre Signatur nicht, bricht das Update ab, und nichts ändert sich. Das Update:

1. erstellt das Backup des Installers in `/opt/neodesk-backups/neodesk_backup_<time>.tar.gz` und behält die neuesten fünf, siehe [Backup und Wiederherstellung](/docs/operations/backup#cold-backup-of-a-linux-install). Ist das Release schon installiert, macht es kein Backup, ändert nichts und lässt den Dienst laufen,
2. holt das neue Binary und behält das alte als `neodesk-server.prev`, oder als `neodesk-server.replaced`, wenn es nicht die Datei seines Releases war,
3. ergänzt die env-Datei um Einstellungen, die in dieser Version neu sind, und behält deine Werte,
4. schreibt die systemd-Unit neu, startet den Dienst neu und prüft, ob API, Konsole, ID-Server und Relay antworten,
5. legt das alte Binary zurück, wenn das neue nicht hochkommt,
6. ersetzt `neodesk-setup` durch den Installer des Releases, das es installiert hat, geprüft gegen die signierten `SHA256SUMS` des Releases, und die Befehlszeile `neodesk` durch eine Kopie des neuen Binarys.

Vor dem Backup prüft das Update den freien Platz. Liegt alles auf einer Platte, will es etwa 600 MB. Belegen die Datenbank und die hochgeladenen Dateien mehr als etwa 35 MB, will es etwa 520 MB plus das Dreifache davon: 820 MB bei 100 MB, 3,5 GB bei 1 GB. Ist weniger frei, sagt es, wie viel fehlt, und ändert nichts. Die meisten Datenbanken brauchen viel weniger, weil das Backup gepackt wird. So zählt das Backup nicht mit; die 600 MB müssen trotzdem frei sein, und ein Backup, das nicht passt, hält das Update weiterhin an:

```bash
sudo SKIP_ROOM_CHECK=1 neodesk-setup --update
```

Hat ein älterer Installer die Platte gefüllt und läuft der Server seitdem nicht mehr, lösch die halb geschriebene Kopie und starte den Server neu:

```bash
sudo rm /opt/neodesk/neodesk-server.prev
sudo systemctl restart neodesk-server
```

Ohne Optionen ist das neue Binary das neueste Release aus dem Kanal der Installation. Bevor es das alte ersetzt, wird es über seinen SHA-256-Hash und die Release-Signatur geprüft. Diese Optionen ändern, woher es kommt:

- `--channel dev` oder `--channel stable` wechselt zuerst den Kanal.
- `--from-source` baut es aus einem Checkout. Dafür brauchst du Go, und Node.js, außer `web-ui/build` existiert schon. Im Checkout:

  ```bash
  git pull
  sudo ./install/neodesk.sh --update --from-source
  ```

- `--binary <file>` installiert ein Binary, das du schon hast. Bevor es läuft, wird es über seinen SHA-256 in den signierten `SHA256SUMS` der Releases gesucht, siehe die [Tabelle auf der Linux-Seite](/docs/getting-started/linux#where-the-server-comes-from); `--release <version>` nennt sein Release. Ein selbst gebautes Binary mit der Version eines Releases braucht `--skip-verify`.

  Kommst du von 3.6.0, 3.7.0-rc.1, 4.0.0-rc.1 oder 4.0.0-rc.2, ist das `neodesk-setup` deiner Installation das Skript dieser Version: Bis 4.0.0-rc.1 prüft es eine `--binary`-Datei gar nicht, und das von 4.0.0-rc.2 startet die Datei, um ihre Version zu lesen, bevor es sie prüft. Prüfe die Datei für dieses Update deshalb vorher selbst, siehe [Einen Download selbst prüfen](/docs/getting-started/linux#check-a-download), oder führe statt `neodesk-setup` das `neodesk.sh` des neuen Releases aus, genauso geprüft:

  ```bash
  sudo bash neodesk.sh --update --binary ./neodesk-server-linux-amd64
  ```

## Windows {#windows}

In PowerShell als Administrator:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NeoDesk\neodesk.ps1 -Update
```

Es läuft wie das Update unter Linux ab: ein Backup nach `C:\NeoDesk-Backups`, das neue Binary, wobei das alte als `.prev` bleibt, die env-Datei zusammengeführt, der Windows-Dienst `NeoDeskServer` neu geschrieben und neu gestartet, das alte Binary zurück, wenn das neue scheitert, und die Kopie des Skripts durch das `neodesk.ps1` des Releases ersetzt, das es installiert hat. Bevor es dort etwas ausführt oder liest, stellt es sicher, dass die Ordner des Servers den Administratoren gehören, siehe [Dateien und der Dienst](/docs/getting-started/windows#files-and-the-service). Wie unter Linux übergibt ein Update zuerst an das `neodesk.ps1` des Releases, wenn es neuer ist, sobald der installierte Server es gegen die signierte `SHA256SUMS` des Releases geprüft hat. `-Channel`, `-FromSource` und `-Binary <path>` funktionieren wie unter Linux. Kommst du von 3.6.0, 3.7.0-rc.1, 4.0.0-rc.1 oder 4.0.0-rc.2, prüfe eine `-Binary`-Datei vorher selbst, siehe [Einen Download selbst prüfen](/docs/getting-started/windows#check-a-download), oder führe statt `C:\NeoDesk\neodesk.ps1` das `neodesk.ps1` des neuen Releases mit `-Update -Binary <path>` aus, aus demselben Grund wie unter Linux.

Auch hier prüft das Update zuerst den freien Platz. Liegt alles auf einem Laufwerk, will es etwa 800 MB plus das Doppelte der Datenbank und der hochgeladenen Dateien; belegen diese mehr als etwa 140 MB, etwa 530 MB plus das Vierfache davon. Eine PostgreSQL-Datenbank zählt es nicht mit. Ist weniger frei, ändert es nichts. So zählt das Backup nicht mit:

```powershell
$env:SKIP_ROOM_CHECK = '1'; powershell -NoProfile -ExecutionPolicy Bypass -File "C:\NeoDesk\neodesk.ps1" -Update
```

Eine Installation von einem älteren Skript hat den Server über NSSM oder als geplante Aufgabe betrieben. Dieses Update macht daraus den Windows-Dienst `NeoDeskServer`, behält ihre Einstellungen und entfernt die Aufgabe. Die Seite **Updates** der Konsole ersetzt nur das Binary, eine solche Installation bleibt also, wie sie ist, bis das Update des Skripts einmal gelaufen ist.

## VM-Image {#vm-image}

Öffne **Einstellungen**, **Sicherungen und Updates**, **Updates** in der Web-Konsole, um das VM-Image mit einem Klick zu aktualisieren. Das Update spielt NeoDesk zusammen mit den Appliance-Skripten und der Konfiguration aus dem signierten Update-Paket (`neodesk-appliance-{{VERSION}}-linux-amd64.tar`) ein, ohne Shell-Zugriff auf den Host. Debian-Sicherheitsupdates des Betriebssystems laufen getrennt davon unter **Systemupdates** (`unattended-upgrades`).

- **Prüfungen und automatisches Backup.** Bevor etwas geändert wird, prüft die VM, ob genug freier Speicherplatz vorhanden ist, verifiziert Signatur und Prüfsummen des Pakets und erstellt automatisch ein Backup.
- **Wenn die Sicherung nicht alles lesen kann.** Ist eine Tabelle der Datenbank beschädigt, hält das Update an, bevor es etwas ändert, und die Seite nennt die Tabelle. Mit **Einmal ohne vollständige Sicherung aktualisieren** läuft dann ein Update ohne sie weiter. Scheitert dieses Update, kommt die alte Version mit der Datenbank zurück, wie sie war. Musst du danach die Sicherung einspielen, ist der Inhalt der Tabelle verloren. Mach deshalb vorher einen Snapshot der VM, wenn du kannst. Der Schalter gilt für ein Update, fragt wie jedes Update nach deinem Passwort und hinterlässt einen Eintrag im Audit-Protokoll. Fehlt der Sicherung bis dahin noch etwas anderes, hält das Update wieder an. Wie du die Tabelle reparierst, steht unter [Eine Datenbanktabelle ist beschädigt](/docs/operations/troubleshooting#a-database-table-is-damaged).
- **Automatisches Rollback und Zurückholen.** Kommt der aktualisierte Server nach dem Neustart nicht gesund hoch, rollt die VM automatisch auf die vorherige Version zurück. Willst du ein abgeschlossenes Update von Hand rückgängig machen, klickt ein Super-Admin auf der Seite **Updates** auf **Zurück zu …**.
- **Offline-Update-Pakete.** In Netzwerken ohne direkten Zugriff auf GitHub lädst du auf derselben Seite das signierte Offline-Update-Paket (`neodesk-appliance-{{VERSION}}-linux-amd64.tar`) hoch. Die VM prüft die Signatur des Pakets vor der Installation.
- **Systemupdates.** Öffne auf der Seite **Updates** den Abschnitt **Systemupdates**. Unter **Update-Fenster** legst du die nächtliche Startstunde (`0` bis `23`) und die Dauer (`1` bis `8` Stunden) fest. Du kannst automatische Neustarts im Fenster erlauben oder **Jetzt neu starten** wählen.

Siehe [VM-Image](/docs/getting-started/vm-image) für den ersten Import und den Betrieb der VM.

## Die Seite „Updates“ in der Konsole {#the-updates-page-in-the-console}

**Einstellungen**, **Sicherungen und Updates**, **Updates** fragt GitHub nach einem neueren Release und kann es installieren.

![Die Seite Updates mit Jetzt prüfen, dem Update-Kanal und der installierten Version](shot:updates)

Was die Seite tut:

- **Jetzt prüfen** sucht das neueste Release des Update-Kanals in neo-stk/neodesk oder in dem Repository, das `UPDATE_GITHUB_OWNER` und `UPDATE_GITHUB_REPO` nennen. Die Seitenspalte zeigt den Kanal und das Repository, das die Seite fragt.
- **Install Update** lädt bei einer Installation unter Linux oder Windows das Binary dieses Releases für diesen Rechner in den Datenordner und prüft seine Größe, seinen SHA-256-Hash und die Release-Signatur. Dann startet es das Binary, um seine Version und seinen Commit mit dem Release zu vergleichen. Ist **Vor dem Update eine Sicherung erstellen** angehakt, speichert es das laufende Binary und ein vollständiges Backup der Daten. Danach setzt es das neue Binary ein und behält das alte als `neodesk-server.prev`, und der Dienst startet das neue. Wird das neue Binary innerhalb von drei Starts nicht bereit, legt der vierte Start das alte zurück, und die Seite zeigt das gescheiterte Update.
- **Ein-Klick-Updates und Zurückholen auf dem VM-Image und auf systemd-Docker-Hosts.** Auf dem VM-Image aktualisiert die Seite NeoDesk zusammen mit seinen Appliance-Skripten und der Konfiguration aus dem signierten Update-Paket (`neodesk-appliance-{{VERSION}}-linux-amd64.tar`), prüft den Speicherplatz, sichert automatisch, nimmt dasselbe `.tar`-Paket auch offline an und lässt dich unter **Systemupdates** das **Update-Fenster** festlegen. Bei Docker-Compose-Installationen über `install.sh` oder `neodesk-docker.sh` auf einem systemd-Linux-Host übergibt sie Anfragen für Updates und **Zurück zu …** über `${NEODESK_UPDATER_DIR:-./updater}:/app/data/host-updater` an `neodesk-docker-update.path` und `neodesk-docker-update.service` auf dem Host, ohne `/var/run/docker.sock` im Container.
- **Der freie Platz wird zuerst geprüft.** Das neue Programm und eine Kopie des laufenden müssen immer passen, und mindestens 512 MB müssen frei sein. Ist **Vor dem Update eine Sicherung erstellen** angehakt, zählt die Seite auch das Doppelte der Datenbank und der hochgeladenen Dateien. Passt das vielleicht nicht, sagt sie, wie viel die Sicherung braucht und wie viel frei ist, und **Installieren** wartet, bis du **Trotzdem versuchen** anhakst. Die meisten Datenbanken brauchen viel weniger, weil die Sicherung gepackt wird. Passt eine Sicherung nicht, bricht das Update ab. In der API ist das `skip_room_check`.
- **Update-Kanal** wählt **Stabil** oder **Entwicklung**. Die Wahl wird als `UPDATE_GITHUB_BRANCH` in der env-Datei gespeichert.
- **Vor Updates** unter **Einstellungen**, **Sicherungen und Updates**, **Sicherungen** listet die Backups auf, die jede Installation angelegt hat, mit **Diese Dateien wiederherstellen**, womit ein Super-Admin das jeweilige Binary zurücklegt (siehe [Sicherungen vor Updates](/docs/operations/backup#backups-before-updates)). **Update-Sicherungen behalten** auf derselben Seite legt fest, wie viele es behält.

Der Updater liest diese Umgebungsvariablen:

- `UPDATE_MIN_FREE_MB` legt fest, wie viel Speicherplatz in dezimalen MB mindestens frei sein muss; braucht ein Update mehr, verlangt es mehr. Der Standard ist 512, auch bei 0. Das Minimum ist 64.
- `UPDATE_GITHUB_CACHE_MS` legt fest, wie lange der Updater GitHub-Antworten zwischenspeichert, in Millisekunden. Bei 0 gilt der Standardwert 120000. Ein negativer Wert schaltet den Cache aus.
- Unter Docker wählt `NEODESK_UPDATE_MODE` zwischen `image` und `source`. Sonst erkennt der Updater die Installationsart selbst.

Release-Signaturen: Der Release-Schlüssel ist in den Server eingebaut. Ein Release ohne gültige Signatur wird abgelehnt. `UPDATE_MANIFEST_PUBLIC_KEY` fügt weitere Schlüssel hinzu, etwa für die eigenen Releases eines Forks.

Was die Seite nicht kann:

- Eine eigene Docker-Compose-, Synology-NAS- oder Kubernetes-Installation aktualisieren. Ohne den Host-systemd-Updater (`neodesk-docker-update.path`) schaltet sie **Install Update** aus und zeigt `docker compose pull` und `docker compose up -d` mit dem Namen des Images, zum Beispiel `ghcr.io/neo-stk/neodesk:latest`. Führe diese Befehle auf dem Host aus, wie oben gezeigt. Ein aus dem Repository gebautes Image zeigt dieselben Befehle, aber sie aktualisieren es nicht: Baue es stattdessen neu.
- Ein Update für ein Binary anbieten, das ohne seinen Commit gebaut wurde. Die Prüfung meldet dann, dass der Commit unbekannt ist.
- Ein Release installieren, das älter ist als die laufende Version.
- Bei einer Installation unter Linux oder Windows den Dienst oder die Installer-Skripte neu schreiben, oder unter Windows die Rechte der Ordner ändern. Nur das Binary wird ersetzt. Beim ersten Start ergänzt das neue Binary die env-Datei um die Einstellungen, die in diesem Release neu sind, wie es auch das Update des Installers tut. Sagen die Release Notes, dass sich der Dienst geändert hat, führe zusätzlich das Update des Installers aus.
- Die Befehlszeile einer Linux-Installation aktualisieren. `/usr/local/bin/neodesk` ist eine Kopie des Binarys, die nur root ersetzen darf, deshalb bleibt sie auf der älteren Version. Die Seite zeigt dann **Auch die Befehlszeile aktualisieren** mit `sudo neodesk-setup --update`, und `neodesk` meldet auf seiner Fehlerausgabe, dass es älter ist als der Server.

## Die Version prüfen {#check-the-version}

- In der Konsole: **Einstellungen**, **Sicherungen und Updates**, **Updates** zeigt **Installierte Version**, und **Einstellungen**, **Server**, **Allgemein** zeigt **Serverversion** unter **Serverinformationen**.
- Das Binary gibt sie aus. Unter Docker:

  ```bash
  docker compose exec neodesk neodesk-server -version
  ```

  Unter Linux:

  ```bash
  sudo -u neodesk /opt/neodesk/neodesk-server -version
  ```

  Unter Windows:

  ```powershell
  C:\NeoDesk\neodesk-server.exe -version
  ```

  Die Ausgabe sieht so aus:

  ```text
  neodesk-server {{VERSION}} (built <date>, commit <commit>)
  ```

  Ein mit `--from-source` gebautes Binary zeigt `built unknown`, und eines, das ohne seinen Commit gebaut wurde, lässt den Commit weg.

- Der Health-Check der API nennt sie ebenfalls:

  ```bash
  curl http://localhost:21121/api/health
  ```

- Mit dem Docker-Skript zeigt `sudo bash neodesk-docker.sh status` sie an.

## Zurückrollen {#roll-back}

Unter Linux und Windows behält das Update das vorherige Binary als `neodesk-server.prev` (unter Windows `neodesk-server.exe.prev`). Der Befehl `rollback` legt es zurück und behält das ersetzte als `.prev`, sodass ein zweiter Rollback den ersten rückgängig macht. Prüfe, dass die `.prev`-Datei vorhanden ist, und starte den Dienst danach neu:

```bash
sudo -u neodesk /opt/neodesk/neodesk-server rollback &&
sudo systemctl restart neodesk-server &&
sudo systemctl status neodesk-server --no-pager
```

Der Dienst zeigt `active (running)`. Schlägt `rollback` fehl (etwa weil `.prev` fehlt), wird der laufende Dienst nicht neu gestartet.

Unter Windows, in PowerShell als Administrator:

```powershell
if (-not (Test-Path 'C:\NeoDesk\neodesk-server.exe.prev')) { throw 'Vorheriges Binary nicht gefunden' }
Stop-Service NeoDeskServer
& 'C:\NeoDesk\neodesk-server.exe' rollback
if ($LASTEXITCODE -ne 0) { Start-Service NeoDeskServer; throw 'Rollback fehlgeschlagen; bisherige Version wieder gestartet' }
Start-Service NeoDeskServer
Get-Service NeoDeskServer
```

Der Dienst zeigt `Running`. Schlägt `rollback` fehl, startet das Skript die bisherige Version wieder.

Unter Docker bieten Skript-Installationen auf systemd-Linux-Hosts **Zurück zu …** direkt auf der Seite **Updates** der Konsole an, oder du rollst auf dem Host mit dem Befehl unten zurück (lass `--yes` weg, wenn du vorher gefragt werden willst).

In der Konsole braucht das Zurückgehen einen Super-Admin.

**Beides setzt auch die Daten auf den Stand vor dem Update zurück.** Was sich seitdem geändert hat, geht verloren, zum Beispiel neue Konten, Geräte, Einstellungen und Aufzeichnungen. Mit `--postgres` gilt das auch für die Datenbank. Hat das Update keine vollständige Sicherung davon hinterlassen, oder nutzt du einen eigenen PostgreSQL-Server, geht nur die Version zurück: Datenbank und Dateien bleiben, wie sie sind, und das Skript sagt es.

```bash
sudo bash /opt/neodesk/docker/neodesk-docker.sh rollback --yes
```

Bei eigenen Compose-Installationen legst du in `.env` die Version fest, die vorher lief. Setze sie für `<previous-version>` ein und erstelle den Container danach neu:

```ini
NEODESK_IMAGE_TAG=<previous-version>
```

```bash
docker compose up -d
```

Auf dem VM-Image rollen fehlgeschlagene Updates automatisch zurück; um ein abgeschlossenes Update von Hand rückgängig zu machen, klickt ein Super-Admin unter **Einstellungen**, **Sicherungen und Updates**, **Updates** auf **Zurück zu …**.

Bei einem aus dem Repository gebauten Image checkst du den Commit aus, der vorher lief, und baust neu. Check vor dem nächsten Update wieder deinen Branch aus.

Eine neuere Version kann die Datenbanktabellen geändert haben, und ein älteres Binary funktioniert damit vielleicht nicht. Verhält sich die alte Version nach einem Rollback seltsam, spiele das Backup zurück, das du vor dem Update gemacht hast.

**Die Prüfung des Audit-Protokolls nach dem Zurückrollen.** Seit 4.3.2 enthält ein Eintrag zu einem einzelnen Gerät dieses Gerät, und sein Hash schließt es ein. 4.3.1 und ältere Versionen kennen diese Form nicht. Rollst du auf eine davon zurück und behältst die Daten, meldet die Prüfung den ersten solchen Eintrag als nach dem Versiegeln geändert. Geändert wurde nichts, und in der neueren Version besteht dieselbe Prüfung wieder.
