---
title: Warten auf Beitritt
description: Festlegen, welche neuen Geräte dem Server beitreten dürfen, und die Geräte genehmigen oder ablehnen, die anfragen.
order: 5
---

Der Beitrittsmodus entscheidet, ob ein neues Gerät dem Server von selbst beitreten kann oder warten muss, bis jemand es genehmigt. Wartende Geräte erscheinen unter **Geräte**, **Warten auf Beitritt**, wo du sie genehmigst oder ablehnst. Die Zahl neben **Warten auf Beitritt** und **Geräte** im Menü sagt, wie viele warten.

![Warten auf Beitritt mit zehn wartenden Geräten, jedes mit Genehmigen und Ablehnen](shot:registrations)

## Beitrittsmodi {#enrollment-modes}

| Modus | Was passiert, wenn sich ein neuer RustDesk-Client registriert |
|---|---|
| **Offen** | Jedes Gerät kann beitreten. Niemand muss es genehmigen. |
| **Verwaltet** | Ein neues Gerät braucht einen Token, sonst wartet es unter **Warten auf Beitritt**, bis jemand es genehmigt. |
| **Gesperrt** | Nur Geräte mit einem gültigen Token können beitreten. Andere werden abgewiesen und erscheinen nicht als Anfragen. |

Unter der Liste zeigt **Warten auf Beitritt**, welcher Modus aktiv ist. Ein in der Konsole gespeicherter Modus bleibt über Neustarts erhalten. Solange keiner gespeichert ist, übernimmt der Server beim Start die Umgebungsvariable `ENROLLMENT_MODE` und speichert sie als Modus, Ohne die Variable startet eine neue Installation in **Verwaltet** und speichert das. Eine Installation, die vor dem Update schon Konten, Geräte oder ein Schlüsselpaar hatte, bleibt **Offen**, bis jemand einen Modus wählt.

Der Modus entscheidet nur über neue Geräte. Ein Gerät, das der Server schon kennt, kann sich in jedem Modus jederzeit wieder registrieren. Tokens erstellst du unter **Verwalten**, **Geräte hinzufügen**, **Tokens und Codes**, **Gerätetokens**. Ein Gerät, das bei der Registrierung einen gültigen Token sendet, tritt in den Modi **Verwaltet** und **Gesperrt** ohne Wartezeit bei. NeoDesk Desktop und NeoDesk Companion senden es bei der Registrierung; ein normaler RustDesk-Client, 1.5 oder neuer, sendet es mit einem Befehl, siehe [Per Skript mit einem Gerätetoken beitreten](#join-by-script-with-a-device-token).

### Server-Schlüssel {#server-key}

Ein RustDesk-Server kann von jedem Client seinen Schlüssel verlangen, bevor er eine Verbindung vermittelt, und NeoDesk macht das genauso. Eine neue Installation verlangt den Schlüssel ab dem ersten Start. Eine Anfrage mit einem anderen oder ohne Schlüssel wird abgewiesen, und der Client zeigt „Key mismatch“. Geräte, die mit einem Einladungslink oder in der **Client-Einrichtung** eingerichtet wurden, haben den Schlüssel und brauchen nichts weiter.

Eine Installation, die von einer Version ohne diese Prüfung aktualisiert wurde, nimmt Geräte ohne Schlüssel weiter an, damit keines wegfällt. **Einstellungen**, **Gerätestandards**, **Beitrittsregeln** zeigt dann unter **Server-Schlüssel**, wie viele Geräte sich ohne den Schlüssel verbunden haben, mit **Schlüssel verlangen** zum Einschalten der Prüfung. **Server-Schlüssel verlangen** an derselben Stelle schaltet sie wieder aus.

### Ältester Schlüsselaustausch {#oldest-key-exchange}

Jede Sitzung und jede Verbindung einer App zum Server beginnt mit einem Schlüsselaustausch, der die Verschlüsselung einrichtet. Im ursprünglichen Verfahren (Version 0) nutzen beide Richtungen einer Sitzung denselben Schlüssel. Version 1 gibt jeder Richtung ihren eigenen. NeoDesk Desktop ab 1.6.0-rc.4, NeoDesk Companion ab 0.0.18 und RustDesk ab 1.5.0 nutzen Version 1 mit dem Server und untereinander; ältere Apps wie NeoDesk Desktop 1.6.0-rc.3 und NeoDesk Companion 0.0.17 kennen nur Version 0.

Version 2 schützt auch Sitzungen, die jemand heute aufzeichnet, um sie später mit einem Quantencomputer zu öffnen. Aktuelle NeoDesk-Apps und der Browser nutzen sie untereinander und mit dem Server von selbst, egal was hier eingestellt ist. RustDesk hat sie nicht.

**Einstellungen**, **Gerätestandards**, **Beitrittsregeln**, **Ältester Schlüsselaustausch** legt die älteste Version fest, die der Server noch annimmt. **Version 0, jede App** ist die Voreinstellung und ändert nichts. Mit **Version 1**:

- weist der Server ältere Apps ab, wenn sie ihn um eine Sitzung bitten, und sie zeigen „This server needs a newer app, older ones are not allowed. Update the app and try again.“;
- lehnt der Browser eine Sitzung mit einem Computer ab, dessen App nur Version 0 kennt, und sagt, dass NeoDesk auf diesem Computer für diesen Server zu alt ist;
- bekommen NeoDesk-Apps die Einstellung vom Server und lehnen Sitzungen mit älteren Apps in beide Richtungen ab, als steuernder und als gesteuerter Computer;
- lehnen NeoDesk-Apps alles ohne Verschlüsselung ab: den direkten Zugriff über IP-Adresse oder Namen sowie TCP- und RDP-Tunnel zu oder von RustDesk und älteren NeoDesk-Apps, die einen Tunnel nach dem Öffnen aus der Verschlüsselung nehmen.

Mit **Version 2** gilt dasselbe für jede App, der sie fehlt, also lässt sich RustDesk mit diesem Server nicht mehr nutzen. Die Meldungen sagen dann, dass eine aktuelle NeoDesk-App nötig ist. Die Auswahl nennt die ältesten Versionen von NeoDesk Desktop und NeoDesk Companion, die Version 2 haben, und es gibt sie, sobald beide veröffentlicht sind.

::: warning
Bevor du zu einer älteren Serverversion zurückgehst, stelle hier **Version 1** ein und warte, bis sich deine Computer gemeldet haben. Ein Computer, der noch Version 2 verlangt, lehnt jede Sitzung über einen Server ab, der sie nicht kennt.

Computer mit einer aktuellen App können nach dem Schritt zurück bis zu einen Tag lang keine Meldungen schicken. Sitzungen zu ihnen funktionieren.
:::

Die Einstellung gilt ab der nächsten Verbindung; offene Sitzungen bleiben.

Bevor du sie erhöhst, schau dir die Liste unter der Auswahl an. Sie zeigt die Geräte, die sich zuletzt mit einer älteren Version als der gewählten verbunden haben, mit ihrer App-Version und wann der Server sie gesehen hat. Normale RustDesk-Clients stehen auch darin. Darunter zählt eine Zeile die Geräte, bei denen der Server noch keine Version gesehen hat: Ältere Apps, die sich nur melden und nie eine Sitzung über diesen Server starten, bleiben unsichtbar. Prüfe ihre App-Version also vorher unter **Geräte**.

Die Einstellung betrifft die Verschlüsselung des Kanals einer App zum Server. Eine App ohne Server-Schlüssel in ihren Einstellungen spricht ohne diesen Kanal mit dem Server, also weist der Server sie nicht wegen ihrer Version ab, und zwei solche RustDesk-Apps können sich weiter miteinander verbinden. Eine NeoDesk-App ab diesen Versionen weist sie als gesteuerter Computer ab, und [Server-Schlüssel](#server-key) weist Clients ohne den Schlüssel schon am Server ab.

### Ein Computer oder viele {#token-kinds}

**Token erstellen** fragt, wofür das Token ist:

- **Für einen Computer**: Es gilt nur für den ersten Computer, der damit beitritt.
- **Für viele Computer**: ein Rollout-Token, zum Beispiel für die [stille Installation von NeoDesk Companion](/docs/console/companion#install-it-silently). Computer treten damit bei, bis es abläuft oder **Erlaubte Computer** erreicht ist. Beides ist Pflicht; der Dialog beginnt mit 100 Computern und 30 Tagen. Jeder Computer bekommt seinen eigenen Zugang, das Rollout-Token meldet sich also nie als einer von ihnen an.

Beide Arten können einen **Ordner** und **Richtlinien** nennen: Ein Computer, der mit dem Token beitritt, kommt in diesen Ordner und bekommt die [Richtlinien](/docs/console/policies) dieser Organisation. Auf **Gerätetokens** zeigt ein Rollout-Token, wie viele Computer beigetreten sind und wie viele Plätze übrig sind, etwa „12 beigetreten, 88 übrig“. Das Limit kannst du später erhöhen, den Ablauf nicht. Widerrufst du es, kommen keine neuen Computer mehr dazu; die schon beigetretenen arbeiten weiter.

Im Modus **Offen** weist ein abgelaufenes, widerrufenes oder aufgebrauchtes Token den Computer nicht ab: Er tritt bei wie jeder Computer dort, ohne Ordner und Richtlinien des Tokens.

### Gerätefelder auf einem Token {#token-field-presets}

Das Token-Formular hat einen Abschnitt **Gerätefelder** mit einer Eingabe für jedes [Gerätefeld](/docs/console/device-fields), das du sehen kannst. Jeder Computer, der mit dem Token beitritt, bekommt diese Werte, zum Beispiel den Kunden und den Standort eines Rollouts. **Keine Vorgabe** lässt ein Feld in Ruhe.

![Das Formular Token erstellen, gescrollt zu Gerätefelder: Customer Pineapple Dental Clinic, Location Main building und Managed backup Ja, die übrigen Felder leer](shot:enrollment-token-presets)

- Eine Vorgabe füllt nur Felder, die auf dem Computer noch keinen Wert haben. Ein Computer, der erneut beitritt, behält, was jemand seitdem von Hand gesetzt hat.
- Das Feld einer Organisation lässt sich nur auf einem Token dieser Organisation vorgeben, der unter **Richtlinien** gewählten. Ein Token, das in eine andere Organisation wechselt, verliert die Vorgaben für Felder der alten Organisation.
- Vorgaben setzen braucht **Gerätefelder bearbeiten**. Vorgaben für Felder, die du nicht sehen kannst, etwa eingeschränkte, bleiben, wie sie sind, wenn du das Token änderst.
- Ändern sich Typ oder Liste eines Felds, werden passende Vorgaben umgewandelt und die anderen verworfen.

Das Audit-Log hält jede Änderung der Vorgaben eines Tokens fest und jeden Wert, den ein Computer aus ihnen bekommt.

Der Modus gilt für RustDesk-Clients. Neue Mesh-Agenten warten unabhängig vom Modus in derselben Liste auf eine Genehmigung; siehe [MeshAgent-Geräte](/docs/console/meshagent#install-the-agent-on-a-device).

### Den Modus ändern {#changing-the-mode}

Ändere ihn unter **Verwalten**, **Geräte hinzufügen**, **Tokens und Codes**, **Gerätetokens**, unter **Beitrittsmodus**. Der Modus wird gespeichert, sobald du ihn auswählst. **Gerätetokens** braucht die Berechtigung **Beitritt verwalten**: Standardmäßig haben sie Konten mit den Rollen Super-Admin, Administrator, Serveradministrator und Globaler Administrator.

Die Änderung gilt sofort für Geräte, die ab dann beitreten. Geräte, die schon auf dem Server sind, funktionieren weiter.

Für Konten mit dieser Berechtigung zeigt **Warten auf Beitritt** unter dem aktuellen Modus den Link **Beitrittsmodus ändern**. Für Konten, die Servereinstellungen ändern dürfen, zeigt **Einstellungen**, **Gerätestandards**, **Beitrittsregeln** den aktuellen Modus unter **Beitrittsmodus** mit **Unter Geräte hinzufügen, Tokens und Codes ändern**. Beide Links öffnen **Gerätetokens**. Andere Konten, die **Warten auf Beitritt** öffnen, sehen in der Seitenspalte „Ein Administrator kann das unter Geräte hinzufügen, Tokens und Codes ändern.“, solange RustDesk-Clients im Modus **Offen** oder **Gesperrt** warten.

::: note
`ENROLLMENT_MODE_ENV_OVERRIDE=Y` in der Umgebung des Servers sorgt dafür, dass der Server `ENROLLMENT_MODE` bei jedem Start anwendet, auch wenn in der Konsole ein anderer Modus gespeichert ist. Eine Änderung in der Konsole gilt dann nur bis zum nächsten Neustart. Siehe [Konfiguration](/docs/operations/configuration#security).
:::

Wechselst du zu **Offen**, während RustDesk-Clients warten, wird jedes dieser Geräte genehmigt, wenn es sich das nächste Mal registriert: Seine Anfrage wandert zu **Genehmigt**, und das Aktivitätsprotokoll führt die Genehmigung mit „joined in open mode“ als Grund. Genehmige sie selbst, wenn du ihren Namen und Ordner festlegen willst. Wechselst du zu **Gesperrt**, bleiben die wartenden Geräte blockiert, bis du sie genehmigst. Die Seitenspalte weist darauf hin, solange das zutrifft.

## Per Skript mit einem Gerätetoken beitreten {#join-by-script-with-a-device-token}

Ein normaler RustDesk-Client, 1.5 oder neuer, kann einem Server im Modus **Verwaltet** oder **Gesperrt** ohne Wartezeit beitreten, mit einem Gerätetoken. Das Token erstellst du unter **Verwalten**, **Geräte hinzufügen**, **Tokens und Codes**, **Gerätetokens**: **Token erstellen** für eines, **Mehrere erstellen** für eines pro Computer. Dann führst du auf dem Computer, mit installiertem und für diesen Server eingerichtetem RustDesk-Client, diesen Befehl aus, mit dem Token statt `<device-token>`. Unter Linux und macOS:

```bash
sudo rustdesk --deploy --token <device-token>
```

Unter Windows in einer Eingabeaufforderung, die als Administrator läuft, im Ordner von RustDesk:

```bat
rustdesk.exe --deploy --token <device-token>
```

Ein Client, der nicht installiert ist, antwortet „Installation and administrative privileges required!“. Der Befehl funktioniert auch in einem Skript für die Verteilung, nach den Einstellungen des Clients.

Der Computer ist dann genehmigt, als hätte jemand unter **Warten auf Beitritt** auf **Genehmigen** geklickt, und der Server bindet seinen Schlüssel an seine ID. Mit `--id <new-id>` tritt er stattdessen unter einer anderen ID bei, und der Client übernimmt diese ID.

Das Token ist danach nicht die Zugangsberechtigung des Computers:

- Ein Token für einen Computer nimmt einen Computer auf: die erste ID, für die es benutzt wird. Die Spalte **Gerät** auf **Gerätetokens** zeigt dann `deploy:<id>`. Das Token kann diesen Computer erneut aufnehmen, innerhalb seiner Nutzungen und seines Ablaufs, sonst nichts, und es meldet sich nie als dieses Gerät an.
- Ein Rollout-Token nimmt einen Computer pro Platz auf, bis es abläuft oder die Plätze aufgebraucht sind, und wird an keinen von ihnen gebunden.
- Ein Computer, den der Server mit demselben Schlüssel schon kennt, bekommt wieder „Device deployed.“, und nichts ändert sich.
- Entfernte, gebannte und abgelehnte Geräte bleiben draußen.

Was der Client ausgibt, und was du dann tust:

| Der Client sagt | Bedeutung |
|---|---|
| „Device deployed.“ | Erledigt. |
| „Server does not require deployment.“ | Der Server ist im Modus **Offen**; der Computer tritt ohne Token bei. |
| „Id `<id>` is already used by another machine on the server.“ | Ein anderer Computer hat diese ID, wartet unter ihr, oder das Gerät wurde umbenannt. Nimm mit `--id` eine andere ID oder entferne das alte Gerät. |
| `{"error":"The device token is invalid, expired, revoked or used up"}` | Erstelle ein neues Token. Bei einem Rollout-Token ohne freie Plätze kannst du auch **Erlaubte Computer** auf **Gerätetokens** erhöhen. |
| `{"error":"This device token belongs to another device"}` | Das Token hat schon einen anderen Computer aufgenommen. Erstelle ein neues. |

Der Client schickt die Anfrage an seinen **API-Server**, oder an Port 21114 auf dem Host des ID-Servers, wenn das Feld leer ist. Diese Adresse muss vom Computer aus antworten, wie für seine anderen API-Aufrufe. Jede Adresse darf 20 solche Anfragen pro Minute schicken, zusammen gezählt mit Registrierungen von Geräten; mehr sperren die Adresse für fünf Minuten. Das Aktivitätsprotokoll führt jede Aufnahme als **Gerät registriert** und jede abgelehnte als **Geräteregistrierung abgelehnt** mit dem Grund, etwa `id_taken` oder `deploy_token_rejected`.

## Die Liste {#the-list}

Die Schaltflächen über der Liste legen fest, was sie zeigt: **Wartend**, **Genehmigt**, **Abgelehnt** oder **Alle**. Das Suchfeld findet Anfragen nach Name, ID oder Adresse. Die Zeile darunter sagt, wie viele Geräte warten und wie lange das älteste schon wartet, zum Beispiel „10 warten, älteste: Vor 6 Tag(en).“

| Spalte | Zeigt |
|---|---|
| **Gerät** | Den Namen, den das Gerät gesendet hat, oder **Kein Name übermittelt**, und seine ID. Ein normaler RustDesk-Client schickt Namen, System und Version an seinen API-Server, während er wartet, wenn diese Adresse antwortet. Bis dahin vergleichst du die ID mit der im RustDesk-Fenster auf dem Computer. |
| **Plattform** | Das Betriebssystem und die Client-Version |
| **IP-Adresse** | Die Adresse, von der die Anfrage kam |
| **Eingegangen über** | **RustDesk-Client**, **Lokales Netzwerk** oder **Mesh-Agent** |
| **Angefragt** | Wann das Gerät angefragt hat |
| **Status** | **Wartend**, **Genehmigt** oder **Abgelehnt**, dazu wer wann entschieden hat, und „Gerät gesperrt“, wenn es dabei auch gesperrt wurde |

Auf den meisten Bildschirmen sind **IP-Adresse** und **Eingegangen über** ausgeblendet; klicke auf eine Zeile, um alle Details einer Anfrage in einem Seitenbereich zu sehen. Die Liste aktualisiert sich von selbst, wenn eine Anfrage eintrifft oder jemand anderswo über eine entscheidet.

**Lokales Netzwerk** steht für einen Client, der diesen Server über die Suche im lokalen Netzwerk gefunden und nach seinen Einstellungen gefragt hat. **RustDesk-Client** steht für einen RustDesk-Client, der sich beim Server registriert hat, während eine Genehmigung nötig war.

Jede Zeile hat außerdem ein Menü mit **ID kopieren**. Bei einer entschiedenen Anfrage aus **Lokales Netzwerk** enthält es auch **Eintrag löschen**. Das entfernt die Anfrage aus der Liste und ändert am Gerät nichts; dafür brauchst du **Beitritt verwalten**, dieselbe Berechtigung, die **Gerätetokens** braucht.

## Ein Gerät genehmigen {#approving-a-device}

Klicke bei einer wartenden Anfrage auf **Genehmigen**. Ein Seitenbereich öffnet sich mit den Details der Anfrage und einem kurzen Formular:

- **Gerätename**: vorbelegt mit dem Namen, den das Gerät gesendet hat. Er erscheint in der Geräteliste.
- **Ordner**: wohin das Gerät kommt, oder **Kein Ordner**.
- **Tags**: Hake Tags an, die andere Geräte nutzen, oder tippe einen neuen ein und klicke auf **Hinzufügen**. Ist **Tags aus vorhandenen Geräte-Tags auswählen** unter **Einstellungen**, **Gerätestandards**, **Beitrittsregeln** ausgeschaltet, ist das ein einzelnes Textfeld mit den Tags, durch Kommas getrennt.
- **Gerätegruppen**: Hake die Gruppen an, in denen das Gerät sein soll. Eine Gruppe legt fest, wer das Gerät sehen kann und welche Zugriffsregeln für es gelten. Hier stehen nur Gruppen, die du von Hand füllst; dynamische Gruppen folgen den Tags des Geräts.
- **Statusmeldungen**: wie oft das Gerät Auslastung, Laufwerke und installierte Software meldet: **Standard**, **Sparsam** oder **Häufig**. Bei Anfragen aus **Lokales Netzwerk** fehlt dieses Feld, und es spielt nur bei Clients eine Rolle, die diese Meldungen senden.

Klicke unten im Seitenbereich auf **Genehmigen**. Das Gerät bekommt die Servereinstellungen, wenn es sich das nächste Mal beim Server meldet. Name, Ordner, Tags und Gruppen kannst du später im [Seitenbereich des Geräts](/docs/console/device-details#editing-a-device) ändern.

Eine genehmigte Anfrage zeigt **Gerät öffnen**. Das öffnet den Seitenbereich des Geräts auf derselben Seite.

## Ein Gerät ablehnen {#rejecting-a-device}

Klicke in der Zeile oder im Seitenbereich auf **Ablehnen**. Was der Dialog bietet, hängt davon ab, woher die Anfrage kam:

- Bei einem RustDesk-Client oder einem Mesh-Agenten kann sich das Gerät nicht mit diesem Server verbinden, solange die Ablehnung gilt. Hake **Dieses Gerät sperren** an, um es zusätzlich zu sperren, damit es nicht noch einmal anfragen kann. Ein gesperrtes Gerät erscheint dann unter dem Filter **Gesperrt** in [der Geräteliste](/docs/console/devices#banned-devices).
- Bei einer Anfrage aus **Lokales Netzwerk** kannst du einen Grund angeben, den das Gerät erhält. Das Gerät bekommt die Einstellungen dieses Servers nicht, und der Eintrag bleibt in der Liste.

Ein abgelehnter RustDesk-Client oder Mesh-Agent kommt nicht wieder in die Warteschlange, wenn er erneut anfragt. Um ihm noch eine Chance zu geben, öffne den Filter **Abgelehnt** und klicke in seiner Zeile auf **Wieder zulassen**: Das Gerät kann wieder um Aufnahme bitten, und wurde es beim Ablehnen gesperrt, wird die Sperre aufgehoben.

## Was ein wartendes Gerät kann {#what-a-waiting-device-can-do}

Im Modus **Verwaltet** kann niemand ein Gerät erreichen, das auf eine Genehmigung wartet, und das Gerät kann selbst keine Verbindung zu einem anderen Gerät aufbauen. Für das Gerät ändert sich nichts, bis du es genehmigst oder ablehnst.

- Neue, unbekannte RustDesk-Clients werden ohne Anfrage abgewiesen, solange 1000 Geräte warten. Neue Mesh-Agenten kommen nicht in die Liste, solange 500 warten.
- Eine Anfrage aus **Lokales Netzwerk**, über die niemand entscheidet, wird nach 30 Tagen gelöscht. Das Gerät erscheint wieder, wenn es erneut anfragt.

## Wer genehmigen darf {#who-can-approve}

Genehmigen und Ablehnen braucht die Berechtigung **Beitrittsanfragen genehmigen**. Standardmäßig haben sie Konten mit den Rollen Super-Admin, Administrator und Globaler Administrator; Konten mit den Rollen Remote-Operator, Betrachter und Serveradministrator haben sie nicht. Konten ohne diese Berechtigung sehen **Warten auf Beitritt** nicht im Menü. Ein Administrator kann die Standardwerte ändern, siehe [Benutzer und Rollen](/docs/people/users-and-roles).
