---
title: Einstellungen
description: Die Abschnitte und Tabs unter Einstellungen in der Konsole, wer sie öffnen darf, wie Änderungen gespeichert werden und wo jeder beschrieben ist.
order: 30
---

**Einstellungen**, der dritte Bereich des Menüs, enthält die serverweiten
Einstellungen der Konsole in sieben Abschnitten, jeder mit seinen Tabs. Die Tabs
unten sind eigene Seiten, unter `/settings?tab=` und dem Namen des Tabs. Diese
Seite listet sie und sagt, wo jeder beschrieben ist;
die Seiten darunter behandeln Darstellung, Branding, E-Mail, Zeit,
Aufzeichnungen, Benachrichtigungskanäle, Webhooks und
NeoPBX.

## Die Tabs {#the-tabs}

| Abschnitt, Tab | Was er enthält | Beschrieben in |
|---|---|---|
| **Server**, **Allgemein** | Die Adressen, die Clients nutzen, und wie sie sich verbinden | [Die Adressen prüfen, die Clients bekommen](/docs/operations/reverse-proxy-tls#check-the-addresses-clients-get) |
| **Anmeldung**, **Anmeldung** | Wie lange RustDesk-Apps angemeldet bleiben, die Anmelderegeln für jedes Konto der Konsole, Passkeys, die Netzwerke, die sich anmelden dürfen, und die Sicherheits-Mails | [Anmeldung](/docs/operations/security#sign-in), [Erlaubte Netzwerke](/docs/operations/security#allowed-networks), [Zwei-Faktor-Anmeldung](/docs/people/two-factor), [Passkeys](/docs/people/passkeys#settings) |
| **Anmeldung**, **Verzeichnis** | Anmeldung mit einem Verzeichnis wie Active Directory | [LDAP und Active Directory](/docs/people/ldap) |
| **Anmeldung**, **Single Sign-on** | Anmeldung über einen OpenID-Connect- oder SAML-2.0-Anbieter und das Ausschalten der Anmeldung mit Passwort | [Single Sign-on mit OIDC](/docs/people/oidc), [Single Sign-on mit SAML](/docs/people/saml) |
| **Gerätestandards**, **Beitrittsregeln** | Wie ein neues Gerät auf den Server kommt, und was Personen standardmäßig von Geräten sehen | [Warten auf Beitritt](/docs/console/enrollment) |
| **Erscheinungsbild**, **Darstellung** | Das Design und seine Farben, Schriften und der Hintergrund | [Darstellungs-Einstellungen](/docs/console/settings/appearance) |
| **Erscheinungsbild**, **Branding** | Dein Name und Logo, die Anmelde- und die Downloadseite und die Client-App | [Branding-Einstellungen](/docs/console/settings/branding) |
| **Integrationen und E-Mail**, **E-Mail** | Der Mailserver, Absender und Fußzeile der Mails und eine Vorschau jeder Mail | [E-Mail-Einstellungen](/docs/console/settings/email) |
| **Server**, **Zeit** | Die Zeitzone für die Abrechnung und der Uhrzeitabgleich | [Zeiteinstellungen](/docs/console/settings/time) |
| **Integrationen und E-Mail**, **MeshCentral** | MeshAgent-Geräte: der Zustand, die Mesh-Gruppen und die .msh-Datei | [MeshAgent-Geräte](/docs/console/meshagent) |
| **Gerätestandards**, **Schnellhilfe-Formular** | Das Rückmeldeformular nach einer Schnellhilfe-Sitzung | [Rückmeldung nach der Schnellhilfe](/docs/console/quick-support/feedback) |
| **Gerätestandards**, **Aufzeichnung** | Wer aufgezeichnet wird, das Wasserzeichen, und wie lange und wo Aufzeichnungen bleiben | [Aufzeichnungseinstellungen](/docs/console/settings/recordings) |
| **Integrationen und E-Mail**, **Benachrichtigungskanäle** | Webhooks, Benachrichtigungskanäle für Slack, Microsoft Teams, Discord, ntfy, Gotify und Pushover, Ticket-Sync und die Verbindung zu einer NeoPBX-Telefonanlage | [Webhooks](/docs/console/settings/webhooks), [Benachrichtigungskanäle](/docs/console/settings/notification-channels), [Ticket-Sync](/docs/console/ticket-sync), [NeoPBX](/docs/console/settings/neopbx) |
| **Gerätestandards**, **Gerätefelder** | Die Felder, die jedes Gerät hat, etwa der Kunde oder das Vertragsende | [Gerätefelder](/docs/console/device-fields) |

Die übrigen Tabs unter **Einstellungen** sind Seiten mit eigener Adresse:
**Server**, **Status** und **Relay-Server**; **Erscheinungsbild**,
**Übersetzungen**; **Integrationen und E-Mail**, **Wazuh** und
**Protokoll-Weiterleitung**; **Sicherungen und Updates**; **IoT-Geräte**. Siehe zum Beispiel
[Backup und Wiederherstellung](/docs/operations/backup) und
[Aktualisieren](/docs/operations/updating).

## Wer sie öffnen darf {#who-can-open-them}

Die meisten Tabs brauchen **Servereinstellungen ändern**, das Konten mit den
Rollen Super-Admin und Serveradministrator standardmäßig haben. Anders sind:

- **Allgemein** öffnet sich für Konten mit **Servereinstellungen ändern** und
  für die Admin-Rollen (Super-Admin, Administrator, Serveradministrator und
  Globaler Administrator). Ohne die Berechtigung zeigt der Tab nur die
  Angaben zum Server.
- **Darstellung** und **Branding** öffnen sich mit **Servereinstellungen
  ändern** oder **Darstellung und Branding ändern**. Ändern braucht
  **Darstellung und Branding ändern**, das Konten mit den Rollen Super-Admin
  und Globaler Administrator standardmäßig haben. Ohne diese Berechtigung
  zeigen beide Tabs ihre Einstellungen, ohne dass du sie ändern kannst.
- **Verzeichnis**, **Single Sign-on** und **E-Mail** können
  Serveradministratoren lesen; das Speichern ihrer Einstellungen (LDAP, OIDC,
  SAML und SMTP) braucht einen Super-Admin oder Administrator.
- **Gerätefelder** braucht **Gerätefelder bearbeiten** zusammen mit einer
  Admin-Rolle oder **Servereinstellungen ändern**.

Ein Konto, das keinen der Tabs unter **Einstellungen** öffnen darf, bekommt
im Menü keinen Bereich **Einstellungen**.

## Änderungen speichern {#saving-changes}

Auf den meisten Tabs wartet eine Änderung, bis du sie speicherst. Die geänderte
Zeile sagt "Geändert, nicht gespeichert" mit **Änderung zurücknehmen**, und
eine Leiste unten zählt die nicht gespeicherten Änderungen und listet sie auf,
mit **Verwerfen** und **Änderungen speichern**. Wer die Seite mit nicht
gespeicherten Änderungen verlässt, wird vorher gefragt. Aktionen, die keine
Einstellungen sind, etwa **Verbindung testen** unter **E-Mail** oder ein
integriertes Theme unter **Darstellung** übernehmen, laufen sofort und sagen das.

Wo es darauf ankommt, sagt eine Zeile, woher ihr Wert kommt:

- "Eingebauter Standard": niemand hat ihn gesetzt.
- "Hier gesetzt": in der Konsole gespeichert. **Auf Standard zurücksetzen**
  entfernt ihn.
- "In der Umgebungsdatei gesetzt (`NAME`). Speichern hier ersetzt den Wert.":
  Der Wert kommt aus der env-Datei des Servers, bis du hier einen speicherst.
- "In der Umgebungsdatei gesetzt (`NAME`), dort ändern": Die env-Datei legt den
  Wert fest, und die Zeile lässt sich nicht ändern.

Die env-Datei beschreibt [Konfiguration](/docs/operations/configuration).

## Eine Einstellung finden {#finding-a-setting}

**Einstellungen durchsuchen…** oben auf jedem Tab findet eine Einstellung auf
jedem Tab, und auch die Suche in der oberen Leiste findet Einstellungen, mit
dem Ort, an dem das Menü sie hat.
Darstellung und Branding haben außerdem einen Filter für die eigenen Zeilen und
Links zu jedem ihrer Abschnitte.
