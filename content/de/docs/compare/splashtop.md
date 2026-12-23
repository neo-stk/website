---
title: NeoDesk und Splashtop im Vergleich
description: Eine selbst gehostete Alternative zu Splashtop. Wie sich NeoDesk und Splashtop bei Hosting, Tarifen, Anmeldung und Plattformen unterscheiden.
order: 8
seoTitle: Kostenlose Splashtop-Alternative zum Selbsthosten
og: comparison
product: Splashtop
icon: desktop_windows
---

Splashtop ist ein Dienst für Fernzugriff und Fernwartung: Splashtop betreibt
die Server, und du kaufst ein Jahresabo. Ein eigenes Produkt, Splashtop
On-Prem, stellt ein Gateway in dein eigenes Netz. NeoDesk ist ein Server, den
du selbst betreibst, Open Source unter der AGPL-3.0, mit dem sich der
RustDesk-Client und die eigenen Apps von NeoDesk verbinden. Alles, was hier
über Splashtop steht, stammt von den Seiten von Splashtop selbst, gelesen am
29. November 2026 und aufgeführt unter [Quellen](#sources).

## Für wen sich was eignet {#who-each-one-suits}

**Splashtop** passt, wenn du keinen Server betreiben willst und für wenige
Benutzer wenig zahlen möchtest, wenn du für Design- oder Videoarbeit hohe
Bildraten und volle Farbe brauchst, wenn du Computer von Chromebooks, iPads
oder Android-Geräten aus steuerst oder wenn dein Anbieter nach ISO 27001 und
SOC 2 geprüft sein muss.

**NeoDesk** passt, wenn der Server auf deiner eigenen Maschine oder in deinem
eigenen Rechenzentrum laufen soll, ohne dass du erst den teuersten Tarif
kaufst, wenn du die Anmeldung aus deinem Verzeichnis in jeder Installation
willst oder wenn du keine Lizenzen pro Benutzer, Techniker oder Computer
zahlen willst.

## Die Fakten nebeneinander {#the-facts-side-by-side}

| | NeoDesk | Splashtop |
|---|---|---|
| Wer die Server betreibt | Du | Splashtop, bei AWS, Google Cloud und Oracle Cloud. Getrennte Infrastrukturen für die USA, die EU (in Deutschland) und ausgewählte Kunden in Ozeanien. Sitzungen laufen über die Relay-Server von Splashtop, Ende-zu-Ende verschlüsselt zwischen den beiden Geräten |
| Eigene Server | Der ganze Server gehört dir | Splashtop On-Prem: ein Gateway, das du in deiner DMZ oder hinter deiner Firewall installierst. Preis auf Anfrage |
| Lizenz | AGPL-3.0 | Bezahlte Abos und eine kostenlose Testversion |
| Preis | Kostenlos | Remote Access ab 6 $ im Monat (Solo, jährlich 72 $), wie die Preisseite von Splashtop am 29. November 2026 zeigt |
| Abrechnung | Keine | Nur jährlich, im Voraus und ohne Erstattung. Abos verlängern sich automatisch. Bei Bestellungen über den Vertrieb von Splashtop musst du spätestens 30 Tage vor der Verlängerung schriftlich kündigen |
| Benutzer und Computer | Keine Grenze durch eine Lizenz | Je Lizenz. Solo: 1 Benutzer und 2 Computer. Pro und Performance: 10 Computer pro Benutzerlizenz. Remote Support SOS: 10 Benutzer pro Lizenz, davon einer gleichzeitig in einer Sitzung |
| Zwei-Faktor-Anmeldung | Ja | Ja, mit einer Authenticator-App. Der Team-Inhaber kann sie für alle vorschreiben |
| Verzeichnis und Single Sign-on | LDAP und Active Directory sowie OIDC, in jeder Installation | Nur bei Enterprise: SAML 2.0 und OpenID Connect, mit Bereitstellung über SCIM oder Just-in-Time. On-Prem: SAML 2.0 mit Entra ID, Okta, Ping oder einem lokalen Active Directory, dazu SCIM |
| Protokoll | Das Audit-Protokoll der Konsole und die Ereignisse des Servers, 90 Tage oder so lange aufbewahrt, wie du einstellst, und über syslog an ein SIEM gesendet | Sitzungs- und Dateiübertragungsprotokolle 90 Tage, Verlauf der Teamverwaltung drei Jahre, CSV-Export von 12 Monaten. SIEM-Export und eine API bei Enterprise |
| Hilfe ohne Einrichtung | Ein Schnellhilfe-Link und eine kleine App, die nichts installiert | SOS: die Person lädt eine App herunter und startet sie, vorher muss nichts installiert sein. Bildschirmfreigabe per Weblink |
| Sitzungen aufzeichnen | In NeoDesk Viewer, der im Browser läuft, als WebM-Datei | Ab Pro, gespeichert auf dem Computer des Technikers. Enterprise zeichnet zusätzlich in der Cloud auf, 90 Tage aufbewahrt |
| Fernsteuerung im Browser | Der Viewer, in Browsern auf Desktop und Tablet | Nicht aufgeführt. Du verbindest dich mit der Splashtop Business App |
| Handys und Tablets | Handys steuern über die RustDesk-App. Der Viewer läuft auf Tablets | Die Business App für iOS und Android, in jedem Tarif. Beaufsichtigte Sitzungen zu iOS- und Android-Geräten bei Remote Support. Unbeaufsichtigter Zugriff auf Android bei Enterprise |
| Erreichbare Computer | Geräte mit dem RustDesk-Client, NeoDesk Desktop unter Windows, macOS und Linux, der MeshAgent sowie RDP- und VNC-Hosts | Der Streamer läuft unter Windows, macOS, Linux, Chromebook und Android. RDP, VNC und SSH ohne Agent über Splashtop Connector, bei Enterprise und On-Prem |

## Was Splashtop besser kann {#what-splashtop-does-better}

- **Kein Server zu betreiben.** Splashtop betreibt die Infrastruktur, mit
  Relay-Servern auf allen Kontinenten. Mit NeoDesk installierst,
  aktualisierst und sicherst du den Server selbst, und Sitzungen über das
  Relay laufen über deine Bandbreite.
- **Bildqualität.** Splashtop nennt 4K mit bis zu 60 Bildern pro Sekunde in
  jedem Tarif, und bei Performance 4:4:4-Farbe, bis zu 240 Bilder pro
  Sekunde, Audio in hoher Qualität, USB-Umleitung und Unterstützung für
  Wacom-Stifte. Die Doku von NeoDesk macht keine solchen Angaben.
- **Apps für jedes Gerät, von dem du steuerst.** Die Business App läuft unter
  Windows, macOS, Linux, Chromebook, iOS und Android. NeoDesk hat keine App
  fürs Handy; dort nimmst du die RustDesk-App, und laut Doku von RustDesk lässt
  sich ein iPhone oder iPad nicht fernsteuern.
- **Benutzerbereitstellung.** Enterprise und On-Prem legen Benutzer über SCIM
  an. NeoDesk meldet Leute über OIDC oder LDAP an und legt ihr Konto bei der
  ersten Anmeldung an, kennt aber kein SCIM.
- **Prüfungen und Compliance.** Laut Splashtop wird das Unternehmen jedes
  Jahr nach ISO/IEC 27001 und SOC 2 geprüft und hat SOC 2 Typ 2 und SOC 3.
  Bei NeoDesk liegen diese Prüfungen bei dem, der den Server betreibt.

## Was NeoDesk anders macht {#what-neodesk-does-differently}

- **Dein Server.** ID-Server, Relay und Konsole laufen dort, wo du sie
  hinstellst. NeoDesk schickt keine Analysedaten, Absturzberichte oder
  Nutzungsdaten; [Datenschutz](/docs/project/privacy) listet jeden Host, den
  der Server kontaktiert.
- **Keine Plätze, Techniker oder Computer zu zählen.** Lege so viele Konten
  und Geräte an, wie du brauchst. [Benutzer und Rollen](/docs/people/users-and-roles)
  legen fest, was jemand darf und welche Geräte die Person sieht.
- **Anmeldung aus deinem Verzeichnis in jeder Installation.**
  [LDAP und Active Directory](/docs/people/ldap) und [OIDC](/docs/people/oidc)
  melden Leute an der Konsole und im RustDesk-Client an. Bei Splashtop
  braucht Single Sign-on Enterprise oder On-Prem.
- **Fernsteuerung im Browser.** Der
  [Viewer](/docs/console/remote-in-browser) öffnet eine Sitzung aus der
  Konsole, ohne App auf dem Computer dessen, der steuert.
- **RDP und VNC in jeder Installation.** [RDP- und VNC-Hosts](/docs/console/remote-targets)
  öffnest du im Viewer, ohne Agent auf dem Host.
- **Das Audit-Protokoll in deinem SIEM, in jeder Installation.** Jeder
  Audit-Eintrag und jede Anmeldung geht über syslog an ein SIEM, als JSON oder
  CEF, und das Audit-Protokoll bleibt so lange, wie du einstellst, bis zu zehn
  Jahre; siehe [Weiterleitung an ein SIEM](/docs/operations/siem-forwarding).
  Splashtop schickt Protokolle bei Enterprise an ein SIEM.

## Lizenz und Kosten {#license-and-cost}

Splashtop verkauft nur Jahresabos, in US-Dollar. Jeder Kauf wird im Voraus
bezahlt und nicht erstattet, auch wenn du früher kündigst. Abos verlängern
sich automatisch, bis du die automatische Verlängerung in deinem
Splashtop-Konto abschaltest. Hast du über den Vertrieb von Splashtop gekauft,
kündigst du schriftlich an sales@splashtop.com, spätestens 30 Tage vor der
Verlängerung. Die Testversion hat alle Funktionen und braucht keine
Kreditkarte.

Remote Access, wie die Preisseite von Splashtop am 29. November 2026 zeigt:

| Tarif | Preis | Enthalten |
|---|---|---|
| Solo | 6 $ im Monat, jährlich 72 $ | 1 Benutzer, 2 Computer. Unbeaufsichtigter Zugriff und Dateiübertragung |
| Pro | 8,25 $ im Monat pro Benutzer, jährlich 99 $ | 10 Computer pro Benutzerlizenz. Dazu Rollenverwaltung, mehrere Monitore und Aufzeichnung |
| Performance | 13 $ im Monat pro Benutzer, jährlich 149 $ | 10 Computer pro Benutzerlizenz. Dazu 4:4:4-Farbe, bis zu 240 Bilder pro Sekunde, Audio in hoher Qualität und USB-Umleitung |
| Enterprise | Auf Anfrage | Dazu Single Sign-on, SIEM-Protokolle, Aufzeichnung in der Cloud, eine API und unbeaufsichtigter Zugriff auf Android |

Remote Support SOS beginnt bei 22 $ im Monat pro Lizenz für einen
gleichzeitigen Techniker, jährlich 259 $ oder 399 $. Jede Lizenz umfasst
10 Benutzer, beliebig viele beaufsichtigte Geräte und entweder 10 oder 300
unbeaufsichtigte Computer; welcher Preis zu welcher Variante gehört, sagt die
Seite nicht. Remote Support Enterprise und Splashtop On-Prem gibt es nur auf
Anfrage.

NeoDesk kostet nichts. Du darfst es nutzen, ändern und betreiben, auch
gewerblich. Änderst du es und bietest es als Netzwerkdienst an, gibst du deine
Änderungen an die Leute weiter, die den Dienst nutzen. Eine bezahlte Version gibt es nicht. Hilfe gibt es kostenlos auf dem
[NeoDesk-Discord](https://discord.gg/nwERSawufr) und in den
[Diskussionen auf GitHub](https://github.com/neodeskapp/neodesk/discussions);
bezahlten Support und Hilfe bei der Einrichtung gibt es auf Anfrage über
[support@neode.sk](mailto:support@neode.sk). Siehe
[Preis und Support](/docs/project/license#price-and-support).

## Von Splashtop zu NeoDesk umziehen {#move-from-splashtop-to-neodesk}

NeoDesk übernimmt nichts aus Splashtop, du richtest die Geräte also neu ein:

1. Installiere den Server mit [Docker](/docs/getting-started/docker), unter
   [Linux](/docs/getting-started/linux) oder unter [Windows](/docs/getting-started/windows),
   und stelle die Konsole hinter [TLS](/docs/operations/reverse-proxy-tls).
2. Rolle einen Client aus. [Viele Computer auf einmal einrichten](/docs/getting-started/connect-a-client/many-computers)
   beschreibt einen Einladungslink, der NeoDesk Companion auf vielen Computern
   installiert, und ein Windows-Skript, das den normalen RustDesk-Client
   einrichtet.
3. Für den Zugriff, wenn niemand am Computer sitzt, setzt du dort ein
   permanentes Passwort; siehe
   [Unbeaufsichtigter Zugriff](/docs/console/unattended-access).
4. Für schnelle Hilfe zwischendurch schickst du einen
   [Schnellhilfe-Link](/docs/console/quick-support).
5. Schalte vor Ende der Laufzeit die automatische Verlängerung unter
   Subscriptions in deinem Splashtop-Konto ab. Hast du über den Vertrieb
   gekauft, kündige spätestens 30 Tage vor der Verlängerung schriftlich.

Splashtop ist eine Marke ihres Inhabers. NeoDesk ist nicht mit Splashtop
verbunden.

## Quellen {#sources}

Alle Seiten wurden am 29. November 2026 gelesen.

- [splashtop.com, Preise Remote Access](https://www.splashtop.com/pricing/remote-access):
  Tarife, Preise, Computer pro Lizenz, die Funktionen je Tarif, die mobilen
  Apps, nur jährliche Abrechnung und die Testversion.
- [splashtop.com, Preise Remote Support](https://www.splashtop.com/pricing/remote-support):
  Preise von SOS, Benutzer und Computer pro Lizenz, die Funktionen von SOS
  und Enterprise und die jährliche Abrechnung.
- [splashtop.com, Produktseite Remote Access](https://www.splashtop.com/products/remote-access):
  4K mit 60 Bildern pro Sekunde in jedem Tarif und was Performance dazu
  bringt.
- [splashtop.com, On-Prem](https://www.splashtop.com/products/on-prem): das
  Gateway in deiner DMZ oder deinem privaten Netz, SAML 2.0, SCIM, zentrale
  Aufzeichnungen und Splashtop Connector, Preis auf Anfrage.
- [splashtop.com, Downloads Business](https://www.splashtop.com/downloads/business):
  die Plattformen der Business App und des Streamers.
- [splashtop.com, Sicherheit](https://www.splashtop.com/security): TLS und
  256-Bit-AES, die optionale Zwei-Faktor-Authentifizierung und die
  Identitätsanbieter für Single Sign-on.
- [splashtop.com, Cloud Products Security Overview (PDF, Stand 17. April 2026)](https://www.splashtop.com/api/assets/2WcfKvs6YRyWhNu6mxUVFl/Splashtop%20Cloud%20Security.pdf):
  die drei Infrastrukturen und wo sie stehen, die Relay-Server und der
  Ende-zu-Ende-Tunnel, SSO mit SAML 2.0 und OpenID Connect, SCIM und JIT,
  die Zwei-Schritt-Bestätigung, die Aufbewahrung der Protokolle, die
  Aufzeichnung, SOS ohne vorherige Installation und die Prüfungen nach
  ISO 27001 und SOC.
- [splashtop.com, Verkaufsbedingungen](https://www.splashtop.com/legal/terms-of-sale):
  automatische Verlängerung, Zahlung im Voraus ohne Erstattung und die
  schriftliche Kündigung 30 Tage vorher bei Bestellungen über den Vertrieb.
- [rustdesk.com, Client-Doku](https://rustdesk.com/docs/en/client/): iOS lässt
  sich nicht fernsteuern.
