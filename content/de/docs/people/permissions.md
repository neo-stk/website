---
title: Berechtigungen
description: Ändern, was eine Rolle darf, eigene Rollen anlegen, Konsolenbereiche mit dem Konsolenzugriff einschränken und Remote-Sitzungen begrenzen.
order: 2
---

Eine Rolle ist eine Reihe von Berechtigungen, die jedes Konto mit dieser Rolle hat. An zwei Stellen änderst du, was Personen dürfen: Die Seite **Rollen** ändert eine Rolle für alle, die sie haben. Der **Konsolenzugriff** auf der Seite Personen schränkt einzelne Teile der Konsole und die Client-Funktionen von Remote-Sitzungen für eine Person oder eine Benutzergruppe ein.

## Rollen {#roles-and-permissions}

Nur Konten mit der Rolle Super-Admin oder Administrator sehen diese Seite. Öffne **Verwalten**, **Personen**, **Rollen**.

![Die Seite Rollen mit der ausgewählten Rolle Serveradministrator](shot:permissions)

Wähle unter **Rolle, die du änderst** eine Rolle aus. Daneben siehst du, was die Rolle darf, und eine Zeile wie „Erlaubt: 10 von 61 Berechtigungen. Vom Standard geändert: 0.“ Die Berechtigungen sind in Gruppen eingeteilt: Geräte, RDP- und VNC-Ziele, Benutzer, Organisationen, Registrierung, Chat, Protokoll und Überwachung, Serververwaltung, Erscheinungsbild, Abrechnung, IoT-Geräte (CDAP), MeshCentral-Agenten und NeoDesk-Agenten. Jede Zeile zeigt den Namen der Berechtigung und darunter ihren Codenamen, etwa `device.view`.

### Berechtigung ändern {#change-a-permission}

1. Wähle die Rolle aus.
2. Schalte die Berechtigungen ein oder aus. Die Leiste unten auf der Seite listet deine Änderungen.
3. Klicke auf **Änderungen speichern**. Eine geänderte Zeile zeigt **Geändert (Standard: erlaubt)** oder **Geändert (Standard: nicht erlaubt)** und hat eine Schaltfläche **Zurücksetzen**, die den Standard wiederherstellt.

Um jede Berechtigung der Rolle auf ihren Standard zurückzusetzen, klicke unter **Zurücksetzen** auf **Alle Änderungen zurücksetzen…** und bestätige. Die Tabelle der Standardwerte steht unter [Benutzer und Rollen](/docs/people/users-and-roles#what-each-role-can-do).

Änderungen an einer eingebauten Rolle gelten ab der nächsten Seite, die Personen mit dieser Rolle öffnen. Niemand wird dadurch abgemeldet. Änderungen an einer [eigenen Rolle](#custom-roles) melden ihre Konten ab.

### Was du nicht ändern kannst {#what-you-cannot-change}

- Super-Admin und Administrator haben immer jede Berechtigung. Wählst du eine der beiden aus, steht dort „Diese Rolle hat immer alle Berechtigungen. Das lässt sich nicht ändern.“
- Die Rolle Pro-Lizenz bekommt nie eine Berechtigung für Geräte oder für RDP- und VNC-Ziele und nie **Organisationsgeräte verwalten**. Bei Pro-Lizenz sind diese Zeilen aus und gesperrt, mit dem Hinweis „Ohne Wirkung: Ein Pro-Lizenzkonto erhält nie Geräteberechtigungen.“
- Wer welche Rolle vergeben darf, legt die Rolle selbst fest (siehe [wer welche Rolle vergeben darf](/docs/people/users-and-roles#who-can-give-which-role)). Eine Berechtigung, die du einer Rolle gibst, zählt dabei mit: Eine Rolle, die mehr hat als die Rolle Globaler Administrator, kann ein Globaler Administrator nicht mehr vergeben. Eine Rolle, die keine Rolle vergeben darf, kann keine Konten anlegen oder löschen. Deshalb sind bei Serveradministrator, Remote-Operator, Betrachter, Gastlink-Aussteller und Pro-Lizenz **Benutzer erstellen** und **Benutzer löschen** aus und gesperrt, mit dem Hinweis „Ohne Wirkung: Diese Rolle kann keine Rolle vergeben und daher keine Konten anlegen oder löschen.“

Wurde für eine Zeile eine Änderung gespeichert, bevor sie gesperrt war, wird sie weiter als geändert angezeigt und lässt sich mit **Zurücksetzen** zurücknehmen.

## Eigene Rollen {#custom-roles}

Neben den acht eingebauten Rollen kannst du eigene anlegen, etwa eine Rolle Helpdesk, die sich mit Geräten verbindet und im Chat antwortet, aber nichts ändert. Nur Konten mit der Rolle Super-Admin oder Administrator können Rollen anlegen, ändern und löschen. Ein Server hat höchstens 50 eigene Rollen.

### Rolle anlegen {#make-a-role}

1. Klicke auf **Rollen** unter der Liste der Rollen auf **Neue Rolle…**.
2. Gib einen **Namen** und bei Bedarf eine **Beschreibung** ein. Die Beschreibung steht hier und auf der Seite Personen neben der Rolle.
3. Wähle unter **Ausgangspunkt** entweder **Keine Berechtigungen** oder **Kopie einer Rolle** und unter **Zu kopierende Rolle** die Rolle. Die neue Rolle bekommt die Berechtigungen, die diese Rolle jetzt hat. Spätere Änderungen an einer der beiden lassen die andere, wie sie ist.
4. Klicke auf **Rolle erstellen**. Die Seite wählt die neue Rolle aus, und du schaltest ihre Berechtigungen ein wie bei jeder Rolle.

![Das Fenster Neue Rolle: der Name Helpdesk, eine Beschreibung und eine Kopie von Remote-Operator als Ausgangspunkt](shot:permissions-new-role)

Eine Rolle darf nur Berechtigungen enthalten, die dein eigenes Konto hat. Ein Super-Admin hat alle. In der Praxis zählt das, wenn ein Globaler Administrator die Rolle vergibt (siehe [wer welche Rolle vergeben darf](/docs/people/users-and-roles#who-can-give-which-role)).

### Rolle ändern, kopieren und löschen {#change-copy-and-delete-a-role}

Wähle die eigene Rolle unter **Rolle, die du änderst** aus. Daneben siehst du ihre Beschreibung, ihren Namen in Rollenzuordnungen und der API (etwa `custom_helpdesk`) sowie **Umbenennen…** und **Kopieren…**.

![Die Seite Rollen mit der ausgewählten eigenen Rolle Helpdesk](shot:permissions-custom-role)

- **Umbenennen…** ändert den Namen und die Beschreibung. Der Name in Rollenzuordnungen und der API bleibt, damit Rollenzuordnungen, API-Schlüssel und Skripte weiter funktionieren.
- Berechtigungen schaltest du wie bei den eingebauten Rollen ein und aus. Eine eigene Rolle hat aber keinen Standard, daher gibt es kein **Zurücksetzen**. Beim Speichern werden alle Konten mit dieser Rolle abgemeldet, so wie wenn ein Konto eine neue Rolle bekommt. Bei der nächsten Anmeldung haben sie die neuen Berechtigungen.
- **Kopieren…** legt eine neue Rolle mit denselben Berechtigungen an. Das geht auch bei den eingebauten Rollen, als Ausgangspunkt für eine eigene.
- **Rolle löschen…** am Ende der Seite löscht die Rolle. Eine Rolle, die noch Konten, API-Schlüssel oder die Einstellungen für LDAP, Single Sign-on, SAML und SCIM oder Passkeys verwenden, lässt sich nicht löschen. Die Konsole nennt, was sie noch verwendet, etwa „2 Konten, 1 API-Schlüssel und den LDAP-Einstellungen“. Gib diesen Konten zuerst eine andere Rolle und ändere die Einstellungen.

Die eingebauten Rollen lassen sich weder umbenennen noch löschen.

### Was eine eigene Rolle nicht kann {#what-a-custom-role-cant-do}

- Eine eigene Rolle vergibt keine Rolle. Konten mit ihr können keine Konten anlegen oder löschen, daher sind **Benutzer erstellen** und **Benutzer löschen** bei ihr aus und gesperrt.
- Konten mit einer eigenen Rolle sehen die Geräte, die man ihnen gibt, wie Remote-Operator und Betrachter (siehe [welche Geräte ein Benutzer sieht](/docs/people/users-and-roles#which-devices-a-user-sees)). Nur die Administratorrollen sehen jedes Gerät.
- In einer Zuordnung von Gruppen zu Rollen zählt eine eigene Rolle wie Betrachter: Führen die Gruppen einer Person zu einer eigenen Rolle und zu Remote-Operator, bekommt sie Remote-Operator. Zwischen einer eigenen Rolle und Betrachter gewinnt die Zeile, die in der Zuordnung zuerst steht.

Anlegen, Ändern und Löschen einer Rolle schreiben je einen Eintrag ins [Protokoll](/docs/console/activity). Auf der Kommandozeile tun `neodesk roles create`, `update`, `delete` und `uses` dasselbe (siehe [neodesk roles](/docs/command-line/reference/roles)).

## Konsolenzugriff {#console-access alias=panel-access}

Der Konsolenzugriff schränkt ein, was eine Person oder eine Benutzergruppe in jedem Teil der Konsole tun darf. Er gibt nie mehr, als die Rolle der Person erlaubt.

Öffne **Verwalten**, **Personen**. Wähle im Menü der Zeile einer Person, oder einer Gruppe unter **Benutzergruppen**, den Eintrag **Konsolenzugriff…**. Das Fenster listet die Bereiche der Konsole in Gruppen (Kern, Verwaltung, Betrieb, Kommerzialisierung, Sicherheit und System), mit einer Stufe für jeden Bereich:

| Stufe | Wirkung |
| --- | --- |
| **Keiner** | Der Bereich zeigt, dass die Person keinen Zugriff hat, und der Server lehnt seine Anfragen ab. |
| **Lesen** | Die Person kann den Bereich öffnen und lesen, aber nichts darin ändern. |
| **Voll** | Lesen und Ändern, soweit die Rolle es erlaubt. |
| **Standard** | Keine Einstellung für diese Person. Die Auswahl nennt, was dann gilt, etwa „Standard: Lesen, aus der Rolle“. Bei einer Gruppe heißt sie **Nicht festgelegt**. |

Die Zeile **Alle Bereiche dieser Gruppe** setzt alle Bereiche einer Gruppe auf einmal. Klicke auf **Speichern**, um die Einstellungen im Fenster zu speichern. Zum Ansehen brauchst du die Berechtigung **Benutzer anzeigen**. Zum Speichern brauchst du **Benutzer bearbeiten** und eine Rolle, die die Person oder jedes Mitglied der Gruppe ändern darf (siehe [wer welche Rolle vergeben darf](/docs/people/users-and-roles#who-can-give-which-role)). Für dein eigenes Konto oder eine Gruppe, in der du bist, darf das Speichern deinen Zugriff behalten oder verringern, aber nie erweitern; sonst antwortet der Server „You cannot widen your own panel access“.

Wird eine Benutzergruppe gelöscht, behält jedes Mitglied die Bereichsstufen und Client-Funktionen, die die Gruppe für es heruntergesetzt hat, als eigene Einstellungen. Eine Grenze, die an der Gruppe hing, bleibt also eine Grenze.

### Welche Einstellung gilt {#which-setting-wins}

Für jeden Bereich entscheidet die erste dieser Einstellungen, die es gibt. Das Ergebnis wird dann auf das begrenzt, was die Rolle erlaubt:

1. Die eigene Einstellung der Person für den Bereich.
2. Die eigene Einstellung der Person für die Gruppe, zu der der Bereich gehört.
3. Die höchste Einstellung unter den Benutzergruppen der Person.
4. Die Rolle.

Unter jeder Zeile zeigt das Fenster, was gerade gilt und woher es kommt, zum Beispiel „Jetzt: Lesen, aus der Rolle“. Ist eine Einstellung höher, als die Rolle erlaubt, steht dort „Die Rolle erlaubt hier Lesen; diese Grenze gilt weiterhin.“

Bereichseinstellungen gelten nicht für Konten mit den Rollen Super-Admin und Administrator: Sie haben überall immer vollen Zugriff und können so den Zugriff jeder Person reparieren.

Der Server lehnt das Speichern ab, wenn es dir selbst den Schreibzugriff auf **Benutzer** nehmen würde, für dein Konto oder über eine deiner Benutzergruppen. Die Meldung lautet „Du kannst dir nicht selbst den Schreibzugriff auf Personen nehmen: Du könntest den Konsolenzugriff dann nicht mehr ändern.“

## Client-Funktionen {#client-features}

Der Teil **Client-Funktionen** im selben Fenster begrenzt, was eine Person in Remote-Sitzungen tun darf. Jede Funktion steht auf **Standard**, **Ein** oder **Aus**:

| Funktion | Wenn sie aus ist |
| --- | --- |
| **Fernsteuerung** | Die Sitzung zeigt den Bildschirm, ohne Maus und Tastatur. Bei einem NeoDesk-Agenten sind im Seitenbereich des Geräts Bildschirm, Tastatur und Maus, das Starten und Beenden von Diensten und das Beenden von Prozessen aus. |
| **Dateiübertragung** | Keine Dateiübertragung. Von einem Gerät mit der eigenen Windows-App von RustDesk auch kein Drucken auf den Drucker der Person, die sich verbindet. Bei einem NeoDesk-Agenten sind die Dateien im Seitenbereich des Geräts aus. |
| **Zwischenablage** | Keine gemeinsame Zwischenablage, auch nicht mit einem NeoDesk-Agenten. |
| **Audio** | Kein Ton vom Gerät. |
| **Tunnel und Portweiterleitung** | Keine TCP-Tunnel, und damit auch kein RDP über RustDesk. |
| **Terminal** | Keine Terminal-Sitzung und kein Terminal auf einem NeoDesk-Agenten. |
| **Fernneustart** | Das Gerät lässt sich aus der Sitzung nicht neu starten. |
| **Datenschutzmodus** | Kein Datenschutzmodus. |

Die eigene Einstellung der Person entscheidet. Hat sie keine, entscheiden ihre Benutzergruppen: Die Funktion ist an, wenn irgendeine Gruppe sie einschaltet, und aus, wenn jede Gruppe, die sie festlegt, sie ausschaltet. Gibt es nirgends eine Einstellung, ist sie an. Anders als die Bereichseinstellungen gelten die Client-Funktionen auch für Konten mit den Rollen Super-Admin und Administrator.

Sie gelten für Sitzungen, die die Person im angemeldeten Zustand startet: aus der RustDesk-App, die mit ihrem Konto angemeldet ist, und aus [NeoDesk Viewer](/docs/console/remote-in-browser), der im Browser läuft. Im Viewer gelten sie auch für CDAP-, MeshCentral- und RDP- oder VNC-Sitzungen, und im Seitenbereich des Geräts für die Werkzeuge des NeoDesk-Agenten: Ein Werkzeug, dessen Funktion aus ist, antwortet zum Beispiel mit „The terminal is turned off for your account“, bevor etwas beim Gerät ankommt. Ein RustDesk-Gerät hält sich daran, wenn es NeoDesk Desktop oder RustDesk 1.4.5 oder neuer nutzt, nicht unter Android; **Datenschutzmodus** braucht NeoDesk Desktop oder RustDesk 1.4.7 oder neuer. Eine Dateiübertragungs-, Terminal- oder Tunnelsitzung, die die Person nicht öffnen darf, wird beim Start abgelehnt. Sitzungen über einen [Gastzugangslink](/docs/console/device-details#guest-access-links) folgen den Client-Funktionen des Kontos, das den Link erstellt hat.

Eine RustDesk-App, die nicht angemeldet ist, startet Sitzungen ohne diese Grenzen. Um diese Lücke zu schließen, schalte **Nur angemeldete RustDesk-Apps können Sitzungen starten** unter **Einstellungen**, **Server**, **Allgemein** ein.
