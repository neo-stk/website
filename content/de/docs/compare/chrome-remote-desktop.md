---
title: NeoDesk und Chrome Remote Desktop im Vergleich
description: Chrome Remote Desktop ist Googles kostenloser Fernzugriff in Chrome. Was es von NeoDesk bei Servern, Konten und Support unterscheidet, und wie du umziehst.
order: 9
seoTitle: NeoDesk und Chrome Remote Desktop im Vergleich
og: comparison
product: Chrome Remote Desktop
logo: chrome-remote-desktop.svg
---

Chrome Remote Desktop ist ein kostenloser Dienst von Google: Auf jedem
Computer läuft ein Host-Programm, du verbindest dich aus Chrome oder mit den
Apps von Google für Android und iOS, und die Server von Google bauen die
Verbindung auf. NeoDesk ist ein Server, den du selbst betreibst, Open Source
unter der AGPL-3.0, mit dem sich der RustDesk-Client und die eigenen Apps von
NeoDesk verbinden. Alles, was hier über Chrome Remote Desktop steht, stammt
von den Seiten von Google selbst, gelesen am 29. November 2026 und aufgeführt
unter [Quellen](#sources).

## Für wen sich was eignet {#who-each-one-suits}

**Chrome Remote Desktop** passt, wenn du ein paar eigene Computer erreichst
oder ab und zu jemandem hilfst, wenn alle Beteiligten ein Google-Konto und
Chrome haben und wenn du keinen Server betreiben willst. Es passt auch, wenn
deine Organisation Chrome und ChromeOS-Geräte schon in der Google
Admin-Konsole verwaltet.

**NeoDesk** passt, wenn sich ein Team den Zugriff auf viele Computer teilt,
wenn der Server und die Sitzungsdaten auf deiner eigenen Maschine bleiben
sollen oder wenn du Konten, Rollen und ein Audit-Protokoll für alle Geräte an
einer Stelle willst.

## Die Fakten nebeneinander {#the-facts-side-by-side}

| | NeoDesk | Chrome Remote Desktop |
|---|---|---|
| Was es ist | Ein Server, den du betreibst, und der RustDesk-Client oder NeoDesk Desktop auf jedem Computer | Ein Dienst von Google: ein Host-Programm auf jedem Computer und Chrome oder die Apps von Google zum Verbinden |
| Wer die Server betreibt | Du | Google. Verbindungen laufen über WebRTC und die Infrastruktur von Google, und über die Relay-Server von Google, wenn keine direkte Verbindung möglich ist. Die Seiten von Google beschreiben keinen Weg, die Server selbst zu betreiben |
| Konten | Konten in der Konsole, mit Zwei-Faktor-Anmeldung, LDAP und Active Directory sowie OIDC | Ein Google-Konto. Jeder Computer für den Remotezugriff ist auf das Google-Konto registriert, das ihn eingerichtet hat |
| Erreichbare Computer | Geräte mit dem RustDesk-Client, NeoDesk Desktop unter Windows, macOS und Linux, der MeshAgent sowie RDP- und VNC-Hosts | Windows, Mac und Linux, unter Linux als 64-Bit-Debian-Paket. ChromeOS-Geräte über die Remote-Unterstützung und für Admins aus der Google Admin-Konsole |
| Von wo du dich verbindest | Der RustDesk-Client, NeoDesk Desktop und NeoDesk Viewer, der im Browser läuft. Handys steuern über die RustDesk-App. Der Viewer läuft auf Tablets | Chrome auf einem Computer und die Apps für Android und iOS, die Computer steuern |
| Zugriff, wenn niemand da ist | Ein permanentes Passwort auf dem Gerät, das der Server an dein Team weitergeben kann, ohne es zu zeigen | Remotezugriff mit einer PIN oder mit einem gekoppelten Client, der die PIN überspringt. Standardmäßig verbindet sich nur der Eigentümer des Computers |
| Hilfe für die Person am Bildschirm | Ein Schnellhilfe-Link und eine kleine App, die nichts installiert | Remote-Unterstützung: Die Person installiert Chrome Remote Desktop und schickt einen Code, der einmal funktioniert. Alle 30 Minuten bestätigt sie, dass die Freigabe weiterläuft |
| Teams | Eine Geräteliste, Benutzer und Rollen sowie gemeinsame Adressbücher für alle auf dem Server | Jede Person sieht die Computer, die unter ihrem Konto eingerichtet sind. Eine gemeinsame Geräteliste für ein Team beschreiben die Seiten von Google nicht |
| Dateien und Zwischenablage | Dateiübertragung, Zwischenablage und Ton, die die Client-Funktionen je Benutzer und Gruppe ein- oder ausschalten | Dateiübertragung in Sitzungen mit Remotezugriff, nicht in der Remote-Unterstützung. Abgleich der Zwischenablage in beiden. Admins können beides per Richtlinie abschalten |
| Bildschirm verbergen | Der Datenschutzmodus, den die Client-Funktionen abschalten können | Der Vorhangmodus (Curtain Mode), per Richtlinie, unter Windows Professional, Ultimate, Enterprise und Server. Nicht unter macOS Big Sur oder neuer |
| Protokoll | Das Audit-Protokoll der Konsole und die Ereignisse des Servers, mit Aufzeichnungen über Verbindungen und Dateiübertragungen | Admin-Sitzungen zu ChromeOS-Geräten erscheinen im Admin-Audit-Log. Ein Audit-Protokoll für Hosts unter Windows, Mac oder Linux beschreiben die Seiten von Google nicht |
| Daten, die anderswo hingehen | Keine: Der Code sendet keine Analysedaten, Absturzberichte oder Nutzungsdaten | Google sammelt anonymisierte Daten über Netzwerkverzögerungen und die Dauer der Sitzungen |

## Was Chrome Remote Desktop besser kann {#what-chrome-remote-desktop-does-better}

- **Kostenlos und nichts zu betreiben.** Google betreibt die Server und die
  Relays. Du installierst den Host, wählst eine PIN und verbindest dich. Mit
  NeoDesk installierst, aktualisierst und sicherst du den Server, und
  weitergeleitete Sitzungen nutzen deine Bandbreite.
- **Funktioniert aus jedem Chrome.** Auf einem Computer verbindest du dich im
  Browser unter remotedesktop.google.com, ohne einen Client zu installieren.
  NeoDesk Viewer läuft in der Konsole auf deinem Server.
- **Google hält es aktuell.** Google betreibt und aktualisiert den Dienst und
  seine Server. Bei NeoDesk hält derjenige den Server aktuell, der ihn
  betreibt; siehe [Aktualisieren](/docs/operations/updating).
- **Handys steuern mit den eigenen Apps von Google.** Chrome Remote Desktop hat
  Apps für Android und iOS. Bei NeoDesk nutzen Handys die RustDesk-App.
- **ChromeOS-Flotten.** Admins starten aus der Google Admin-Konsole geteilte
  oder private Sitzungen zu verwalteten ChromeOS-Geräten, Kiosks
  eingeschlossen, und diese Sitzungen landen im Admin-Audit-Log. Die Doku von
  NeoDesk behandelt ChromeOS-Geräte nicht als Hosts.

## Was NeoDesk anders macht {#what-neodesk-does-differently}

- **Dein Server.** ID-Server, Relay und Konsole laufen dort, wo du sie
  hinstellst, und der Verkehr der Sitzungen läuft nicht über einen Anbieter.
  [Datenschutz](/docs/project/privacy) listet jeden Host auf, den der Server
  kontaktiert.
- **Die Computer gehören dem Team.** [Geräteliste](/docs/console/devices),
  [Benutzer und Rollen](/docs/people/users-and-roles) und
  [Organisationen](/docs/people/organizations) legen fest, wer welchen Computer
  sieht und erreicht. Bei Chrome Remote Desktop gehört ein Computer für den
  Remotezugriff zu einem Google-Konto, und standardmäßig verbindet sich nur
  dieses Konto.
- **Anmeldung aus deinem Verzeichnis.** [LDAP und Active Directory](/docs/people/ldap)
  und [OIDC](/docs/people/oidc) melden Leute an der Konsole und im
  RustDesk-Client an, niemand braucht also ein Google-Konto.
- **Hilfe ohne Installation.** Ein [Schnellhilfe-Link](/docs/console/quick-support)
  funktioniert einmal für eine Stunde, und die Person startet eine kleine App,
  die nichts installiert. Bei Chrome Remote Desktop installiert die Person,
  der geholfen wird, zuerst den Host.
- **Ein Audit-Protokoll für alle Geräte.** Das
  [Audit-Protokoll](/docs/console/activity) gilt für alle Computer, mit
  Aufzeichnungen über Verbindungen und Dateiübertragungen.
- **RDP und VNC.** [RDP- und VNC-Hosts](/docs/console/remote-targets) öffnen
  sich im Viewer, ohne Agent auf ihnen.

## Lizenz und Kosten {#license-and-cost}

Chrome Remote Desktop ist kostenlos. Der Eintrag von Google im Chrome Web
Store beschreibt es als „Free Remote Support and Remote Access from your
Chrome browser“, und die Hilfe- und Admin-Seiten von Google nennen keinen
bezahlten Tarif. In der Doku von Google für verwaltete ChromeOS-Geräte ist
Chrome Remote Desktop ein optionaler Dienst (Optional Service): Für ihn gelten
die Nutzungsbedingungen und die Datenschutzerklärung von Google, nicht der
Modus als Auftragsverarbeiter (data processor mode). Organisationen mit
Google-Konten schalten es in der Google Admin-Konsole für ihre Benutzer ein
oder aus.

NeoDesk kostet nichts. Du darfst es nutzen, ändern und betreiben, auch
gewerblich. Änderst du es und bietest es als Netzwerkdienst an, gibst du deine
Änderungen an die Leute weiter, die den Dienst nutzen. Eine bezahlte Version gibt es nicht. Hilfe gibt es kostenlos auf dem
[NeoDesk-Discord](https://discord.gg/nwERSawufr) und in den
[Diskussionen auf GitHub](https://github.com/neodeskapp/neodesk/discussions);
bezahlten Support und Hilfe bei der Einrichtung gibt es auf Anfrage über
[support@neode.sk](mailto:support@neode.sk). Siehe
[Preis und Support](/docs/project/license#price-and-support).

## Von Chrome Remote Desktop zu NeoDesk umziehen {#move-from-chrome-remote-desktop-to-neodesk}

NeoDesk importiert nichts aus Chrome Remote Desktop, du richtest die Computer
also neu ein:

1. Installiere den Server mit [Docker](/docs/getting-started/docker), unter
   [Linux](/docs/getting-started/linux) oder unter [Windows](/docs/getting-started/windows),
   und stelle die Konsole hinter [TLS](/docs/operations/reverse-proxy-tls).
2. Rolle einen Client aus.
   [Viele Computer auf einmal einrichten](/docs/getting-started/connect-a-client/many-computers)
   beschreibt einen Einladungslink, der NeoDesk Companion auf vielen Computern
   installiert, und ein Windows-Skript, das den normalen RustDesk-Client
   einrichtet.
3. Für den Zugriff, wenn niemand am Computer sitzt, setzt du dort ein
   permanentes Passwort; siehe
   [Unbeaufsichtigter Zugriff](/docs/console/unattended-access).
4. Für schnelle Hilfe zwischendurch schickst du einen
   [Schnellhilfe-Link](/docs/console/quick-support).
5. Schalte Chrome Remote Desktop auf jedem Computer ab: Wähle unter
   remotedesktop.google.com/access neben dem Computer **Remote-Verbindungen
   deaktivieren** und entferne Chrome Remote Desktop dann unter Windows in der
   Systemsteuerung unter Programme, auf einem Mac mit dem Chrome Remote Desktop
   Host Uninstaller.

Google, Chrome und Chrome Remote Desktop sind Marken von Google LLC. NeoDesk
ist nicht mit Google verbunden.

## Quellen {#sources}

Alle Seiten wurden am 29. November 2026 gelesen.

- [remotedesktop.google.com](https://remotedesktop.google.com/): WebRTC und
  die Infrastruktur von Google, „Access my computer“ und „Share my screen“
  sowie das Verbinden von einem Computer, Android oder iOS.
- [support.google.com, mit Chrome Remote Desktop auf einen anderen Computer zugreifen](https://support.google.com/chrome/answer/1649523):
  die Host-Plattformen und das Linux-Paket, Remotezugriff mit PIN,
  Remote-Unterstützung mit einem Einmal-Code und der Bestätigung alle 30
  Minuten, die E-Mail-Adresse, die die freigebende Person sieht, die Ports für
  die Firewall, die anonymisierten Daten, die Google sammelt, und wie man den
  Zugriff entfernt.
- [support.google.com, dieselbe Seite für Android](https://support.google.com/chrome/answer/1649523?co=GENIE.Platform%3DAndroid):
  die App für Handys und Tablets, die Computer steuert.
- [support.google.com, Nutzung von Chrome Remote Desktop steuern](https://support.google.com/chrome/a/answer/2799701):
  Ein- und Ausschalten in der Google Admin-Konsole, Beschränken auf das lokale
  Netz oder ein VPN, Sperren und der Vorhangmodus mit seinen
  Windows-Editionen und dem Ende unter macOS Big Sur.
- [support.google.com, Remoteverbindung zu ChromeOS-Geräten](https://support.google.com/chrome/a/answer/9547497):
  geteilte und private Sitzungen aus der Admin-Konsole, Dateiübertragung auf
  Kiosks und das Admin-Audit-Log.
- [support.google.com, Datenverarbeitung von Chrome Remote Desktop](https://support.google.com/chrome/a/answer/13851771):
  Remote-Unterstützung für ChromeOS-Geräte, Chrome Remote Desktop als
  optionaler Dienst und die Daten, die es verarbeitet.
- [chromeenterprise.google, Liste der Richtlinien](https://chromeenterprise.google/policies/):
  die RemoteAccessHost-Richtlinien, darunter RemoteAccessHostClientDomainList
  (beim Remotezugriff verbindet sich standardmäßig nur der Eigentümer des Hosts),
  RemoteAccessHostAllowFileTransfer (keine Dateiübertragung in der
  Remote-Unterstützung), RemoteAccessHostClipboardSizeBytes,
  RemoteAccessHostAllowRelayedConnection, RemoteAccessHostAllowClientPairing,
  RemoteAccessHostMatchUsername (das Google-Konto, das als Eigentümer des Hosts
  registriert ist) und RemoteAccessHostRequireCurtain.
- [chromewebstore.google.com, Chrome Remote Desktop](https://chromewebstore.google.com/detail/chrome-remote-desktop/inomeogfingihgjfjlpeplalcfajhgai):
  „Free Remote Support and Remote Access from your Chrome browser“.
