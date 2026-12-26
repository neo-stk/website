---
title: Die Startseite
description: Was die erste Seite nach der Anmeldung zeigt, wie du ihre Widgets anordnest, mehrere Dashboards anlegst und sie mit anderen Konten teilst.
order: 1
---

**Start** ist die erste Seite, die du nach der Anmeldung siehst. Sie zeigt, was deine Aufmerksamkeit braucht, wie es deinen Geräten geht, die Remote-Sitzungen und Hilfeanfragen der letzten zwei Wochen und die Werte, die ein RustDesk-Client zum Verbinden braucht. Um zu ihr zurückzukehren, öffne **Support**, **Start**.

![Die Startseite mit den Abschnitten Benötigt Aufmerksamkeit, Geräte, Verlauf und Client-Einrichtung](shot:overview)

Die Seite lädt ihre Zahlen alle 30 Sekunden neu, solange der Browser-Tab sichtbar ist. Manche Teile erscheinen nur für Konten, die sie nutzen dürfen; bei jedem Abschnitt unten steht, für welche.

Die Abschnitte unten sind die Widgets, mit denen die Übersicht kommt. Du kannst sie anordnen, weitere hinzufügen und mehrere Dashboards anlegen, siehe [Die Übersicht anpassen](#customize-the-overview).

## Die Übersicht anpassen {#customize-the-overview}

Jedes Konto kann seine Übersicht ändern. Die Konsole speichert das Layout für dieses Konto auf dem Server, deshalb sieht es in jedem Browser gleich aus, in dem du dich anmeldest.

### Die Widgets anordnen {#arrange-the-widgets}

1. Klicke über den Widgets auf **Anpassen**. Jedes Widget bekommt eine Leiste mit seinem Namen und seinen Schaltflächen.
2. Verschiebe ein Widget mit **Nach vorne** und **Nach hinten** oder zieh es mit der Maus an seiner Leiste.
3. Öffne das Menü in der Leiste, um die Breite festzulegen (**Ein Drittel**, **Halb**, **Zwei Drittel** oder **Volle Breite**), um **Einstellungen** zu öffnen oder um das Widget zu **entfernen**.
4. Klicke auf **Widget hinzufügen**, um eins hinzuzufügen. Die Liste enthält die Widgets **Von Start** und **Eigene**.
5. Klicke auf **Fertig**, um zu speichern. **Abbrechen** fragt nach, bevor es deine Änderungen verwirft.

In den **Einstellungen** ersetzt **Titel** den Namen des Widgets; lass ihn leer, um den Namen zu behalten. Manche Widgets haben weitere Einstellungen, siehe unten. **Verlauf** ist zwei Drittel oder die ganze Zeile breit, weil seine Diagramme den Platz brauchen. Auf einem Handy stehen die Widgets in einer Spalte, egal wie breit sie eingestellt sind.

### Widgets {#widgets}

Jedes Widget aus der Übersicht kann einmal auf einem Dashboard sein: **Benötigt Aufmerksamkeit**, **Geräte**, **Verlauf**, **Client-Einrichtung** und **Serverstatus**. Sie funktionieren wie in den Abschnitten unten beschrieben. Diese kannst du beliebig oft hinzufügen:

- **Einzelne Zahl**: ein Wert in großer Schrift, der auf die passende Seite verlinkt. **Angezeigte Zahl** ist **Geräte online**, **Geräte offline**, **Geräte insgesamt**, **Gesperrte Geräte**, **Beitrittsanfragen** oder **Hilfeanfragen**.
- **Notiz**: dein eigener Text, etwa Anleitungen, Kontakte oder eine Checkliste. Es ist reiner Text; Zeilenumbrüche bleiben erhalten.
- **Links**: Verknüpfungen, jede mit **Name** und **Adresse**. Eine Adresse ist eine Konsolenseite, die mit `/` beginnt, etwa `/devices?status=offline`, oder eine `http://`- oder `https://`-Adresse.
- **Dashboards**: Verknüpfungen zu deinen anderen Dashboards. Unter **Angezeigte Dashboards** wählst du, welche; ist keines angehakt, erscheinen alle anderen.

Ein Widget wird nur Konten angeboten, die sehen dürfen, was es zeigt, und **Widget hinzufügen** lässt die weg, die schon auf dem Dashboard sind und nur einmal vorkommen können. Auf einem geteilten Dashboard sieht jedes Konto nur die Widgets, die es sehen darf.

### Mehrere Dashboards {#several-dashboards}

Das Menü neben **Anpassen** (**Dashboard-Optionen**) enthält:

- **Neues Dashboard**: ein leeres Dashboard mit einem Namen, den du wählst.
- **Dashboard umbenennen**
- **Kopie erstellen**: ein eigenes Dashboard mit denselben Widgets, auch aus einem geteilten.
- **Dashboard löschen**
- **Für mich ausblenden**: nimmt ein geteiltes Dashboard aus deinen Tabs. **Ausgeblendete Dashboards anzeigen** holt sie zurück.
- **Meine Dashboards zurücksetzen**: löscht deine eigenen Dashboards und stellt die Übersicht wieder her, wie sie ausgeliefert wird, mit allen geteilten Dashboards.

Bei mehr als einem Dashboard wechseln Tabs über den Widgets zwischen ihnen. Die Konsole öffnet das, das du zuletzt angesehen hast.

### Ein Dashboard mit anderen teilen {#share-a-dashboard-with-others}

Konten mit der Berechtigung **Servereinstellungen ändern** können Dashboards für andere Konten veröffentlichen, siehe [Benutzer und Rollen](/docs/people/users-and-roles).

1. Öffne dein Dashboard und wähle in den **Dashboard-Optionen** **Mit anderen teilen**.
2. Wähle unter **Wer es sieht** **Alle Konten** oder **Konten mit diesen Rollen** und hake die Rollen an.
3. Hake **Zuerst öffnen** an, damit es der erste Tab ist und sich bei der Anmeldung öffnet, außer jemand hat ein anderes Dashboard gewählt. Nur ein geteiltes Dashboard öffnet sich zuerst; hakst du es bei einem anderen an, geht es auf dieses über.
4. Hake **Kann nicht ausgeblendet werden** an, damit es in allen Tabs bleibt. Eine eigene Kopie erstellen und ändern geht trotzdem.
5. Klicke auf **Teilen**.

Die Konsole teilt eine Kopie, dein eigenes Dashboard bleibt also, wie es ist. Um ein geteiltes Dashboard zu ändern, öffne es und klicke auf **Anpassen**; alle, die es sehen, bekommen die Änderungen, sobald du auf **Fertig** klickst. **Freigabe-Einstellungen** in den **Dashboard-Optionen** ändert den Namen und wer es sieht. **Nicht mehr teilen** nimmt es allen weg; Kopien, die andere erstellt haben, bleiben. Jede Änderung steht im [Audit-Protokoll](/docs/console/activity) als „Geteilte Dashboards veröffentlicht“.

Andere Konten können ein geteiltes Dashboard nicht ändern. Sie können es ausblenden, außer es kann nicht ausgeblendet werden, oder eine eigene Kopie erstellen.

## Benötigt Aufmerksamkeit {#needs-attention}

Diese Liste zeigt, worum sich gerade jemand kümmern muss. Jede Zeile erscheint nur, solange es etwas zu tun gibt, und ein Klick darauf öffnet die Seite, auf der du das erledigst.

- **Serverstatus**: Der ID-Server oder der Relay-Server läuft nicht. Die Zeile nennt den Server und sagt, was deshalb nicht funktioniert, zum Beispiel „Der Relay-Server läuft nicht. Verbindungen über das Relay schlagen fehl.“ Sie zeigt auch „Unbekannt“, wenn die Konsole den Server nicht abfragen konnte. Der Klick öffnet **Einstellungen**, **Server**, **Status**, für Konten, die Servereinstellungen ändern dürfen.
- **Beitrittsanfragen**: wie viele Geräte auf eine Genehmigung warten. Die Zeile öffnet [Warten auf Beitritt](/docs/console/enrollment). Nur Konten, die Geräte genehmigen dürfen, sehen sie.
- **Hilfeanfragen**: wie viele Hilfeanfragen offen sind. Die Zeile öffnet [Hilfeanfragen](/docs/console/help-requests) unter **Anfragen**. Sie braucht die Berechtigungen, Geräte zu sehen und den Chat zu nutzen.
- **Gesperrte Geräte**: wie viele Geräte gesperrt sind. Die Zeile öffnet die Geräteliste mit dem Filter **Gesperrt**.
- **Konten ohne E-Mail-Adresse**: wie viele Konten eine brauchen, bevor sie sich mit Single Sign-on anmelden können. Die Zeile erscheint nur, wenn der Identitätsanbieter keinen Benutzernamen schickt, sobald sich die erste Person anmelden wollte, und nur für Konten, die Personen bearbeiten dürfen. Siehe [Welches Konto eine Person bekommt](/docs/people/oidc#which-account-a-person-gets).

Wenn nichts wartet, steht in der Liste „Nichts erfordert Aufmerksamkeit. ID- und Relay-Server laufen.“

## Geräte {#devices}

Dieser Abschnitt zeigt, wie viele Geräte der Server kennt, zum Beispiel „30 Geräte insgesamt.“, und einen Balken, der sie in **online**, **offline** und **gesperrt** aufteilt. Ein gesperrtes Gerät zählt nur als gesperrt, deshalb ergeben die drei Zahlen zusammen die Gesamtzahl.

Jede Zahl ist ein Link zur Geräteliste mit dem passenden Statusfilter. **Geräteliste öffnen** öffnet [die Geräteliste](/docs/console/devices) ohne Filter.

Auf einem Server ohne Geräte sagt der Abschnitt statt des Balkens „Noch keine Geräte.“ Konten, die Geräte freigeben dürfen, bekommen darunter **Computer hinzufügen** und **Neue Computer unter Geräte, Warten auf Beitritt freigeben**.

Konten, die keine Geräte sehen dürfen, bekommen diesen Abschnitt nicht.

## Verlauf {#trends}

Zwei Diagramme zeigen die letzten 14 Tage. Es sind dieselben Diagramme wie unten auf der Seite [Berichte](/docs/console/reports#trends) unter **Verwalten**, **Berichte und Protokoll**.

- **Fernsitzungen pro Tag**: die Remote-Sitzungen, die der Server pro Tag aufgezeichnet hat. Der Satz über dem Diagramm nennt die Summe, den Tag mit den meisten Sitzungen und die durchschnittliche Dauer einer Sitzung.
- **Eingegangene und erledigte Hilfeanfragen**: wie viele Hilfeanfragen an jedem Tag eingegangen sind und wie viele erledigt wurden, und wie viele noch offen sind. Eine Hilfeanfrage zählt an dem Tag als erledigt, an dem sie zuletzt geändert wurde.

Unter jedem Diagramm öffnet **Zahlen anzeigen** dieselben Daten als Tabelle.

Der Server zählt die Sitzungen von höchstens 500 Geräten. Auf einem größeren Server sagt der Satz, wie viele Geräte er erfasst hat, zum Beispiel „Enthält die ersten 500 von 800 Geräten.“ Der Server behält das Ergebnis fünf Minuten lang, deshalb kann es so lange dauern, bis eine gerade beendete Sitzung erscheint.

Der Verlauf erscheint für Konten mit der Berechtigung **Audit-Protokoll ansehen**. Siehe [Aktivität und Audit-Protokoll](/docs/console/activity).

## Client-Einrichtung {#client-setup}

Die Seitenspalte enthält die vier Werte, die ein RustDesk-Client braucht: **ID-Server**, **Relay-Server**, **API-Server** und **Schlüssel**. Jeder Wert hat eine Schaltfläche **Kopieren**. Der Schlüssel bleibt verborgen, bis du auf **Anzeigen** klickst.

**Client-Serveradresse** ist die Adresse, aus der die Werte gebildet werden. Gib eine andere Adresse ein und klicke auf **Werte anzeigen**, um die Werte für diese Adresse zu bekommen, zum Beispiel wenn Clients den Server unter einem anderen Namen erreichen. Das ändert nur, was die Seite zeigt; die Einstellung des Servers selbst liegt unter **Einstellungen**, **Server**, **Allgemein**, **Öffentliche Client-Endpunkte**. Ist dort nichts gesetzt, nehmen die Werte die Adresse, die der Installer in `RELAY_SERVERS` gespeichert hat, vor der Adresse, über die du die Konsole geöffnet hast, siehe [Die Adresse für die Clients festlegen](/docs/getting-started/first-sign-in#set-the-address-clients-use). Ist **Öffentlicher ID-Server** gesetzt, ist das Feld gesperrt, und der Hinweis sagt „Der ID-Server ist unter Einstellungen, Öffentliche Client-Endpunkte festgelegt.“; **Öffentlicher Relay-Server** oder **Öffentliche API-URL** allein lassen das Feld offen.

Zeigen die Werte nur auf diesen Computer (localhost), warnt ein Hinweis, dass andere Computer und Handys sie nicht erreichen.

Konten, die Geräte freigeben dürfen, finden **Computer hinzufügen** ganz oben in der Liste unter den Werten. Es öffnet [Computer hinzufügen](/docs/console/add-a-computer) auf der Übersicht, für einen Einladungslink, der NeoDesk installiert und den Computer mit diesem Server verbindet.

Die Schaltflächen unter den Werten:

- **Mit Code koppeln** erzeugt einen Einmalcode für NeoDesk Companion. Der Code gilt 10 Minuten. Nur Konten, die Geräte genehmigen dürfen, sehen diese Schaltfläche.
- **Alles kopieren** kopiert die vier Werte, einen pro Zeile, jeweils mit seinem Namen.
- **QR anzeigen** zeigt einen QR-Code, den die RustDesk-App auf einem Handy scannen kann, um die Servereinstellungen auszufüllen.
- **Mehr** enthält **Deploy-String kopieren** und **Windows-Installationsskript (Intune)**.

Unter den Schaltflächen stehen Links zu **RustDesk herunterladen**, der offiziellen Release-Seite auf GitHub, zu **NeoDesk Companion** für die Admin-Rollen und zu **Serverschlüssel und QR-Code**. Die letzten beiden öffnen ihre Tabs unter **Verwalten**, **Geräte hinzufügen**, siehe [Computer hinzufügen](/docs/console/add-a-computer).

Wie du diese Werte in einen Client einträgst, steht in [Einen RustDesk-Client verbinden](/docs/getting-started/connect-a-client).

## Serverstatus {#server-status}

Der letzte Abschnitt zeigt, ob die Teile des Servers laufen:

| Zeile | Was sie zeigt |
|---|---|
| **ID-Server** | **Läuft**, **Gestoppt** oder **Unbekannt** |
| **Relay-Server** | **Läuft**, **Gestoppt** oder **Unbekannt** |
| **Web-Konsole** | Immer **Läuft**, denn du siehst sie gerade an |
| **Web-Konsole läuft seit** | Wie lange die Web-Konsole seit ihrem Start läuft |

**Ports** ist eingeklappt. Klappe es auf, um die Ports zu sehen, auf denen der Server lauscht: **Signal (TCP/UDP)**, **NAT test (TCP)**, **WebSocket signal**, **REST API (HTTP)**, **Relay (TCP)**, **WebSocket relay**, **Console (HTTP)** und **Client API (HTTP)**. Wofür jeder Port da ist, erklärt [Ports](/docs/operations/ports).

Konten, die Servereinstellungen ändern dürfen, bekommen außerdem **Einstellungen, Server, Status öffnen**, das [Serverstatus](/docs/operations/server-status) unter **Einstellungen**, **Server** öffnet.
