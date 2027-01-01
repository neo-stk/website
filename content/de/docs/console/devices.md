---
title: Die Geräteliste
description: Geräte finden, filtern, sortieren und ordnen, mehrere auf einmal bearbeiten und RDP- oder VNC-Computer hinzufügen.
order: 2
---

Öffne **Geräte**, dann **Alle Geräte**, um jedes Gerät zu sehen, das dein Konto sehen darf. Ordner und Gruppen stehen links, die Suche und die Filter über der Tabelle. Ein Klick irgendwo auf eine Zeile öffnet das Gerät in einem Seitenbereich, beschrieben in [Gerätedetails und Verbinden](/docs/console/device-details).

![Die Geräteliste mit Ordnern und Gruppen links](shot:devices)

Die Überschrift sagt, wie viele Geräte es gibt und wie viele davon online sind. Statusänderungen kommen live an, und die ganze Liste lädt alle 60 Sekunden neu, solange der Tab sichtbar ist. Der Server prüft unabhängig davon, welche Geräte sich nicht mehr melden. Standardmäßig prüft er alle 15 Sekunden und setzt Geräte auf offline, wenn der letzte Kontakt länger als 90 Sekunden zurückliegt. Siehe [Konfiguration](/docs/operations/configuration#console-sessions-and-logs).

Um einen Client auf einen neuen Computer zu bringen, klicke über der Liste auf **Computer hinzufügen**: Das erzeugt einen Einladungslink, der den Client installiert und den Computer mit diesem Server verbindet. Siehe [Computer hinzufügen](/docs/console/add-a-computer).

Auf einem Server ohne Geräte sagt die Liste „Noch keine Geräte.“ Konten, die Geräte freigeben dürfen, bekommen darunter zwei Wege zum ersten: **Computer hinzufügen** und **Neue Computer unter Geräte, Warten auf Beitritt freigeben**, wo RustDesk-Clients im Beitrittsmodus **Verwaltet** warten. Der Abschnitt **Geräte** auf **Start** zeigt dasselbe.

## Suchen {#searching}

Tippe in **ID, Name, Benutzer oder Tag suchen**. Die Suche durchsucht die ID, den Anzeigenamen, den Hostnamen, den Benutzer, die Plattform, den Typ, die Tags, die Notiz, die IP-Adresse und die Werte der [Gerätefelder](/docs/console/device-fields) vom Typ Text, Langer Text und Link, die du sehen kannst. Jedes Wort, das du eingibst, muss irgendwo vorkommen, in beliebiger Reihenfolge. Groß- und Kleinschreibung spielt keine Rolle.

Du kannst ein Gerät auch über die obere Leiste finden. **Seiten, Einstellungen, Geräte und Personen durchsuchen** (Strg+K) listet passende Geräte auf. Wählst du eines, öffnet sich die Geräteliste, gefiltert auf dieses Gerät und mit geöffnetem Seitenbereich.

## Statusfilter {#status-filters}

Die Schaltflächen neben der Suche grenzen die Liste nach Status ein:

| Filter | Zeigt |
|---|---|
| **Alle** | Jedes Gerät |
| **Online** | Geräte, die gerade online sind |
| **Offline** | Geräte, die offline und nicht gesperrt sind |
| **Mesh-Agenten** | Geräte, die sich über einen MeshAgent verbinden |
| **Gesperrt** | Gesperrte Geräte |

Das Menü **Tags** grenzt die Liste weiter ein: Hake einen oder mehrere Tags an, um nur die Geräte zu zeigen, die alle davon haben. Auf der Schaltfläche steht dann, welche Tags aktiv sind. **Felder** filtert nach [Gerätefeldern](#device-fields-in-the-list).

Ist ein Filter aktiv, sagt eine Zeile über der Tabelle, wie viele Geräte er zeigt, zum Beispiel „4 von 30 angezeigt“.

## Spalten und Sortierung {#columns-and-sorting}

| Spalte | Zeigt |
|---|---|
| **ID** | Die ID des Geräts, mit einer Schaltfläche zum Kopieren |
| **Hostname** | Den Anzeigenamen, wenn einer gesetzt ist, sonst den Hostnamen, den das Gerät gemeldet hat |
| **Gerätetyp** | Die Art des Clients, zum Beispiel **RustDesk**, **Mobilgerät** oder **Mesh-Agent** |
| **Plattform** | Das Betriebssystem und seine Version, so wie das Gerät sie gemeldet hat |
| **Zuletzt gesehen** | Wann sich das Gerät zuletzt beim Server gemeldet hat, oder **Nie** |
| **Status** | **Online**, **Offline**, **Gesperrt**, **Kein Signal**, **Gelöscht** oder **Deaktiviert** für ein ausgeschaltetes RDP/VNC-Ziel |
| **Tags** | Die Tags des Geräts |

**Kein Signal** heißt, dass der Client vor Kurzem die API des Servers erreicht hat, aber nicht beim Signalserver registriert ist. Der Hinweis am Status rät, den Client nach dem Umzug auf einen neuen Server neu zu starten. Auch ein Computer, der gerade beigetreten ist, steht so da, bis sich seine App verbindet.

**Spalten** blendet **Gerätetyp**, **Plattform**, **Zuletzt gesehen**, **Status** und **Tags** aus oder ein und listet die Gerätefelder, die du sehen kannst, als weitere Spalten. **ID** und **Hostname** bleiben immer. Dieser Browser merkt sich deine Wahl. Auf schmalen Bildschirmen klappen manche Spalten von selbst weg.

Zum Sortieren klicke auf eine Spaltenüberschrift; ein zweiter Klick kehrt die Reihenfolge um. Sortieren kannst du nach **ID**, **Hostname**, **Gerätetyp**, **Plattform**, **Zuletzt gesehen** und den Feldspalten. Am Anfang ist die Liste nach **Zuletzt gesehen** sortiert, die neuesten zuerst.

## Gerätefelder in der Liste {#device-fields-in-the-list}

[Gerätefelder](/docs/console/device-fields) wie der Kunde oder das Vertragsende erscheinen als Spalten, sobald du sie unter **Spalten** anhakst.

![Die Geräteliste mit den Spalten Customer, Contract end und Location, gefiltert auf Verträge, die bis 31. März 2027 enden, und nach Contract end sortiert](shot:devices-fields)

- **Sortieren** nach einer Feldspalte ordnet Zahlen und Datumsangaben nach ihrem Wert, Ja/Nein-Felder mit Nein vor Ja und Auswahlfelder in der Reihenfolge ihrer Liste. Geräte ohne Wert stehen in beiden Richtungen am Ende.
- **Felder** neben **Tags** fügt Filter hinzu. Wähle ein **Feld**, eine **Bedingung** und einen **Wert**, dann **Filter hinzufügen**. Textfelder kennen **enthält** und **ist**, Zahlen und Datumsangaben **zwischen**, mit **Von** und **Bis**, und **ist**, Ja/Nein- und Auswahlfelder **ist**, und jedes Feld **ist leer** und **ist nicht leer**. Ein Gerät ohne eigenen Wert wird nach dem Standardwert des Felds beurteilt; **ist leer** heißt kein Wert und kein Standardwert.
- Jeder Filter steht im Menü mit einer Schaltfläche zum Entfernen, und **Alle entfernen** entfernt alle. Die Schaltfläche zeigt, wie viele aktiv sind, zum Beispiel **Felder: 1**. Ein Gerät erscheint nur, wenn es zu jedem Filter passt.

![Das Menü Felder offen: der Filter Contract end höchstens 2027-03-31 und darunter Customer ist Pineapple Dental Clinic, bereit zum Hinzufügen](shot:devices-fields-filter)

Die Adresszeile enthält die Feldspalten, Filter und die Sortierung, sodass ein Lesezeichen oder ein geteilter Link die Liste so öffnet, wie sie war. Ohne Feldspalten im Link merkt sich dieser Browser die, die du gewählt hast.

## Ordner {#folders}

Die Ordner stehen links. **Alle Geräte** zeigt alles, **Nicht zugewiesen** zeigt Geräte ohne Ordner, und jeder Ordner zeigt seine Geräte. Die Zahl neben jedem Eintrag sagt, wie viele Geräte darin sind. Ordner und Gruppen wirken als ein gemeinsamer Filter: Wählst du eine Gruppe, siehst du Geräte aus allen Ordnern, und wählst du einen Ordner, siehst du Geräte aus allen Gruppen.

Ein Gerät liegt immer nur in einem Ordner. So verschiebst du Geräte:

- Ziehe eine Zeile mit der Maus auf einen Ordner. Lege sie auf **Nicht zugewiesen** ab, um das Gerät aus seinem Ordner zu nehmen.
- Wähle **In Ordner verschieben** im Zeilenmenü, oder für mehrere Geräte in der Leiste über der Tabelle.
- Wähle den Ordner, wenn du das Gerät bearbeitest oder genehmigst.

**Neuer Ordner** fragt nach einem Namen mit bis zu 50 Zeichen und einer Farbe. Konten, die Benutzer ändern dürfen, bekommen außerdem **Zugelassene Benutzer** und **Zugelassene Benutzergruppen**: wer den Ordner sehen darf. Lass beide leer, dann bleibt der Ordner für alle sichtbar, die Geräte sehen dürfen.

Jeder Ordner hat ein Menü (die drei Punkte oder ein Rechtsklick) mit **Bearbeiten** und **Löschen**. Wenn du einen Ordner löschst, bleiben seine Geräte erhalten; sie sind danach keinem Ordner zugewiesen.

## Gruppen {#groups}

Gruppen sind ein zweiter Weg, Geräte zu ordnen. Sie stehen unter den Ordnern. Eine Gruppe ist eine Menge von Geräten: Du kannst die Liste nach ihr filtern, Zugriffsregeln auf sie anwenden und sie auf bestimmte Personen beschränken. **Neue Gruppe** fragt nach:

- **Gruppenname**.
- **Wie Geräte beitreten**: **Von Hand hinzugefügt**, dann fügst du die Geräte selbst hinzu, **Geräte mit einem Tag**, dann kommt jedes Gerät mit dem Tag von selbst in die Gruppe, oder **Geräte, deren Felder passen**, siehe unten.
- **Wer sie sieht**: **Zugelassene Benutzer** und **Zugelassene Benutzergruppen**, wie bei Ordnern, für Konten, die Benutzer ändern dürfen.

### Feldgruppen {#field-groups}

Eine Gruppe mit **Geräte, deren Felder passen** nimmt die Geräte auf, deren [Gerätefelder](/docs/console/device-fields) jede ihrer **Bedingungen** erfüllen, zum Beispiel jeden Computer eines Kunden, dessen Vertrag dieses Jahr endet. **Bedingung hinzufügen** fügt eine Zeile mit **Feld**, **Operator** und **Wert** hinzu; die Operatoren sind die der [Feldfilter](#device-fields-in-the-list), mit **mindestens** und **höchstens** für Zahlen und Datumsangaben. Geräte kommen und gehen von selbst, wenn sich ihre Werte ändern.

![Das Formular Neue Gruppe mit Geräte, deren Felder passen und zwei Bedingungen: Customer ist Pineapple Dental Clinic und Managed backup ist Ja](shot:devices-field-group)

Eine Feldgruppe anlegen oder ändern braucht einen Gerätezugriff ohne Einschränkung, wie bei einer Tag-Gruppe. Nur ein Konto, das jedes Feld sieht, das eine Gruppe nennt, kann ihre Bedingungen ändern. Andere dürfen die Gruppe umbenennen und ändern, wer sie sieht, und erfahren, wie viele Bedingungen sie nicht sehen. Alle auf den Listen der Gruppe sehen die Geräte, die sie aufnimmt. Eine Bedingung auf einem gelöschten Feld nimmt kein Gerät auf. Flottenaufgaben können eine Feldgruppe nennen wie jede andere Gruppe.

Um ein Gerät von Hand in eine Gruppe zu legen, ziehe seine Zeile auf die Gruppe oder nutze **Gruppen verwalten** im Zeilenmenü. Ein Gerät kann nur in einer Gruppe sein, die du von Hand füllst. Legst du es auf einer anderen Gruppe ab, wechselt es dorthin, und in **Gruppen verwalten** wählst du eine Gruppe oder keine. Tag- und Feldgruppen nehmen keine abgelegten Geräte an: Ändere stattdessen die Tags oder Feldwerte des Geräts.

Das Gruppenmenü hat **Bearbeiten** und **Löschen**, und für Konten, die die Abrechnung verwalten, **Abrechnung**, um der Gruppe ein Supportpaket zuzuweisen (siehe [Abrechnung](/docs/console/billing#assign-a-package)).

## Tags {#tags}

Ein Tag ist ein kurzes Wort an einem Gerät, bis zu 50 Zeichen lang. Tags fügst du hinzu oder entfernst sie, wenn du ein Gerät bearbeitest, im Tab **Tags und Notizen** seines Seitenbereichs oder mit **Tags verwalten** im Zeilenmenü. Entfernst du dort einen Tag, verschwindet er nur von diesem Gerät.

Um einen Tag auf allen Geräten, die du sehen kannst, umzubenennen oder zu löschen, öffne das Menü **Tags** über der Tabelle und wähle **Tags verwalten**. Dynamische Gruppen, die den Tag nutzen, werden beim Umbenennen angepasst; nach dem Löschen bleiben sie leer, bis du sie änderst.

## Mehrere Geräte auswählen {#selecting-several-devices}

Konten, die Geräte bearbeiten, löschen oder teilen dürfen, bekommen ein Kontrollkästchen in jeder Zeile und eines in der Kopfzeile, das alle auswählt. Sind Geräte ausgewählt, zeigt eine Leiste über der Tabelle, wie viele es sind, und bietet:

- **Tags**: Angehakte Tags kommen auf jedes ausgewählte Gerät, abgewählte werden entfernt, halb angehakte bleiben, wie sie sind.
- **In Ordner verschieben**: legt alle in einen Ordner.
- **Feld setzen**: setzt ein [Gerätefeld](/docs/console/device-fields) auf allen auf denselben Wert oder leert es mit **Wert löschen**. Ein Pflichtfeld lässt sich nicht leeren. Eine Meldung sagt danach, wie viele Geräte sich geändert haben, wie viele den Wert schon hatten und wie viele übersprungen wurden, weil das Feld zu einer Organisation gehört, in der sie nicht sind. Es braucht **Gerätefelder bearbeiten** und umfasst bis zu 10.000 Geräte auf einmal.
- **Gastzugriff-Link**: ein zeitlich begrenzter Link zu NeoDesk Viewer, der im Browser läuft, für diese Geräte, für jemanden ohne Konto in der Konsole. Siehe [Gerätedetails und Verbinden](/docs/console/device-details#guest-access-links).
- **Löschen**: löscht sie nach einer Bestätigung. Sie lassen sich wiederherstellen, siehe [Gelöschte Geräte](#deleted-devices).
- **Auswahl aufheben**.

![Feld für 3 Geräte setzen: das Feld Location und der Wert Kestrel Freight, sales office](shot:devices-set-field)

Die Sammelaktionen überspringen gelöschte Geräte und RDP/VNC-Ziele in der Auswahl.

## Das Zeilenmenü {#the-row-menu}

Jede Zeile hat an ihrem Ende ein Menü (die drei Punkte); ein Rechtsklick auf die Zeile öffnet es ebenfalls. Es enthält nur, was dein Konto mit diesem Gerät tun darf:

- **Web-Remote**, **Gastzugriff-Link**, **CDAP Snapshot Viewer**, **In NeoDesk Desktop öffnen** und **In RustDesk öffnen**. Was jeder Eintrag tut und braucht, steht in [Gerätedetails und Verbinden](/docs/console/device-details#connecting).
- **Gerätedetails** öffnet den Seitenbereich, **Bearbeiten** öffnet ihn gleich zum Bearbeiten.
- **Tags verwalten**, **Gruppen verwalten** und **In Ordner verschieben**.
- **Gespeicherte Anmeldung** hält Namen und Passwort eines Windows-Kontos für das Gerät bereit, siehe [Gespeicherte Anmeldung](/docs/console/saved-sign-in).
- **ID ändern** gibt dem Gerät auf dem Server eine neue ID aus 6 bis 16 Buchstaben, Ziffern, Bindestrichen und Unterstrichen. Der Server schickt die neue ID an das Gerät, wenn es in diesem Moment online ist, und NeoDesk Desktop übernimmt sie. NeoDesk Desktop, der dann offline ist, und ein normaler RustDesk-Client behalten ihre alte ID, bis du die neue von Hand im Client einträgst. Ändere die ID deshalb, wo es geht, im Client auf dem Gerät. Bei einem Gerät, das online ist, warnt die Konsole vorher. Was der Server zu dem Gerät speichert, zieht mit auf die neue ID um, etwa Gruppen, Ordner, [Gerätefelder](/docs/console/device-fields), Inventar, Tickets, Chat und Aufzeichnungen. Einträge im Audit-Protokoll und abgerechnete Sitzungen behalten die alte ID.
- **Neues Token ausstellen** beendet den aktuellen Gerätetoken des Geräts. Das Gerät bekommt einen neuen, wenn es sich das nächste Mal meldet: Es weist dazu seinen Schlüssel mit einer Signatur nach, die die Uhrzeit enthält. Ein Gerät, dessen Uhr mehr als 5 Minuten von der des Servers abweicht, bekommt keinen neuen Token. Normale RustDesk-Clients nutzen keine Gerätetokens.
- **Sperren** oder **Entsperren** und **Löschen**, beschrieben weiter unten.

Ein Gerät, das sich über einen MeshAgent verbindet, bekommt außerdem die MeshAgent-Werkzeuge, solange es online ist, etwa **Terminal**, **Dateibrowser** und die Energiebefehle. Siehe [MeshAgent-Geräte](/docs/console/meshagent).

## Gesperrte Geräte {#banned-devices}

**Sperren** fragt nach einem optionalen Grund, der im Seitenbereich des Geräts und im Audit-Protokoll erscheint. Das Gerät wird getrennt und kann sich nicht mehr mit diesem Server verbinden, bis du es entsperrst. Der RustDesk-Client auf dem Gerät meldet nur, dass der Server nicht erreichbar ist. Gesperrte Geräte bleiben mit dem Status **Gesperrt** in der Liste; der Filter **Gesperrt** zeigt nur sie. **Entsperren** lässt das Gerät wieder verbinden.

## Gelöschte Geräte {#deleted-devices}

**Löschen** öffnet einen Dialog, dessen Schaltfläche **Löschen** erst nach drei Sekunden klickbar wird. Jedes Löschen trennt das Gerät. Standardmäßig wird das Gerät ausgeblendet, und seine ID bleibt reserviert: Der Server lehnt eine Registrierung unter dieser ID ab, bis du das Gerät wiederherstellst oder endgültig löschst. Zwei Optionen ändern das:

- **Dauerhaft löschen (ID freigeben)** entfernt den Geräteeintrag und gibt die ID frei, sodass sich der Client erneut registrieren kann. Alles, was der Server zu der ID gespeichert hat, geht mit: ihr Schlüssel und Schlüsselanfragen, gespeicherte Gerätepasswörter und die gespeicherte Anmeldung, Freigaben, Gruppen, Ordner, Zugriffsregeln, Einstellungen, Gerätefelder, Inventar und App-Nutzung. Eine neue Installation unter derselben ID erbt nichts davon. Audit-Protokoll, Verbindungsverlauf, Tickets, Chats, Aufzeichnungen und Warnungen bleiben zum Nachlesen. Sobald ein anderes Gerät die ID hat, steht bei den alten Tickets, Aufzeichnungen und Warnungen `old:` und die ID statt des Geräts, und der Chat zieht zu [Alte Nachrichten](/docs/console/chat#old-messages) um. Registriert sich derselbe Computer wieder, während sein Benutzer dort noch angemeldet ist, gehört das Gerät wieder diesem Benutzer.
- **Gerät widerrufen** sperrt zusätzlich die Geräte-ID, sodass sich das Gerät unter ihr nicht mehr verbinden kann. Die Sperre wird gespeichert und bleibt nach einem Neustart bestehen, auch zusammen mit **Dauerhaft löschen (ID freigeben)**.

Hake **Gelöschte anzeigen** an, um ausgeblendete Geräte zu sehen. Sie erscheinen ausgegraut mit **Gelöscht** neben dem Namen, und ihr Menü bietet **Wiederherstellen** und **Gerät dauerhaft löschen**. Dieser Browser merkt sich, ob **Gelöschte anzeigen** an ist.

## RDP/VNC-Ziel hinzufügen {#add-rdpvnc-target}

**RDP/VNC-Ziel hinzufügen** fügt einen Computer hinzu, der weder RustDesk noch eine NeoDesk-App hat, etwa einen Windows-PC mit eingeschaltetem Remotedesktop oder einen Linux-Rechner mit VNC-Server. Verbunden wird dann im Browser, über diesen Server. Das Ziel erscheint in der Liste wie jedes andere Gerät, und **Verbinden** öffnet es im Browser.

Der Server erreicht diese Computer über guacd, den Daemon von Apache Guacamole. guacd gehört nicht zum Server und muss zuerst eingerichtet werden. Das Formular, die Einrichtung und was eine Sitzung kann, beschreibt [RDP- und VNC-Ziele](/docs/console/remote-targets).

## Zugriffsregeln {#access-rules}

**Zugriffsregeln** ist unter der Liste eingeklappt. Eine Regel schaltet Funktionen des RustDesk-Clients wie Dateiübertragung, Zwischenablage und Ton für ausgewählte Benutzer und Geräte ein oder aus. Clients, auf die eine Regel passt, bekommen deren Einstellungen vom Server.

## Was deine Rolle erlaubt {#what-your-role-allows}

Alle, die Geräte sehen dürfen, können die Liste durchsuchen, filtern und öffnen. Alles Weitere hängt von der Rolle ab. Das hier sind die Standardwerte; ein Administrator kann sie ändern, siehe [Benutzer und Rollen](/docs/people/users-and-roles).

| Aktion | Rollen |
|---|---|
| Bearbeiten, Tags, Ordner, Gruppen, **In Ordner verschieben**, **Neues Token ausstellen** | Super-Admin, Administrator, Globaler Administrator, Remote-Operator |
| **Gastzugriff-Link** | Super-Admin, Administrator, Globaler Administrator, Remote-Operator, Gastlink-Aussteller |
| **Feld setzen** und Feldwerte | Super-Admin, Administrator, Globaler Administrator, Remote-Operator |
| **Sperren**, **Löschen**, **ID ändern** | Super-Admin, Administrator, Globaler Administrator |
| **Computer hinzufügen** | Super-Admin, Administrator, Globaler Administrator |
| **RDP/VNC-Ziel hinzufügen** | Super-Admin, Administrator, Globaler Administrator |
