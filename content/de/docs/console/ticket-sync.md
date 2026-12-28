---
title: Ticket-Sync
description: Tickets, Status, Prioritäten, Zuständigkeiten, Kommentare und Dateien in beide Richtungen zwischen NeoDesk und Zammad synchronisieren.
order: 7.9
---

Ab NeoDesk Server 4.3.6.

Ticket-Sync verbindet NeoDesk-[Tickets](/docs/console/tickets) mit einem
externen Ticketsystem, damit Änderungen in beide Richtungen laufen, ohne sie
von Hand zu übertragen. Heute wird Zammad über die REST API v1 und
HMAC-signierte Webhooks unterstützt.

Du findest die Funktion unter **Einstellungen**, **Integrationen und
E-Mail**, **Benachrichtigungskanäle**, im Abschnitt **Ticket-Sync**. Zum
Verwalten brauchst du **Servereinstellungen ändern**, das Super-Admin- und
Serveradministrator-Konten standardmäßig haben.

![Der Abschnitt Ticket-Sync unter Einstellungen, Integrationen mit einer aktiven Fernhill-Zammad-Verbindung](shot:settings-integrations-ticketsync)

## Was synchronisiert wird {#what-syncs}

- **Tickets**: Ein neues Ticket in NeoDesk legt in Zammad ein Ticket mit
  Rücklink (`NeoDesk ticket #<id>: <url>`), Gerätedaten, Melder und Kategorie
  an. Mit **Neue Tickets aus Zammad importieren** werden neue Tickets aus der
  eingestellten Zammad-Gruppe auch in NeoDesk angelegt.
- **Status, Priorität und Titel**: Änderungen laufen in beide Richtungen
  über deine Zuordnung. Ein in Zammad wiedereröffnetes Ticket wird auch in
  NeoDesk wieder geöffnet.
- **Zuständigkeiten**: Abgleich per E-Mail-Adresse bei aktivem **Zuständige
  per E-Mail-Adresse zuordnen** oder über deine manuelle Zuordnung. Aufheben
  auf einer Seite hebt die Zuweisung auch auf der anderen auf.
- **Kommentare**: Neue Kommentare und Antworten werden in beide Richtungen
  übertragen. Aus Zammad übernommene Kommentare sind als **synchronisiert**
  markiert und in NeoDesk schreibgeschützt. Bearbeitungen und Löschungen
  bestehender Kommentare werden nicht übertragen.
- **Interne Notizen**: Wähle **Intern behalten**, **Öffentlich teilen** oder
  **Nicht synchronisieren**.
- **Anhänge**: Dateien bis 25 MB laufen in beide Richtungen mit, wenn
  **Anhänge synchronisieren** aktiv ist.

Ein dreistufiger Schleifenschutz verhindert Ping-Pong: Von Ticket-Sync
geschriebene Ereignisse tragen `origin: sync:<connection-id>` und gehen nie
an dieselbe Verbindung zurück, Kommentar- und Anhangstabellen merken sich
bereits übertragene IDs, und Feldänderungen werden mit dem zuletzt
synchronisierten Stand auf der Gegenseite verglichen.

## Was du in Zammad brauchst {#what-you-need-in-zammad}

1. Einen Zammad-Benutzer mit Agentenrechten auf die Zielgruppe und ein
   persönliches Zugriffstoken mit `ticket.agent`. Füge `admin.user` hinzu,
   wenn **Aus Zammad laden** auch Agenten vorschlagen soll.
2. Nach dem Speichern der Verbindung in NeoDesk kopierst du die **Webhook-URL**
   und das einmalig angezeigte **Webhook-Geheimnis**.
3. Lege in Zammad einen Webhook auf diese URL an und trag das Geheimnis als
   HMAC-Signatur-Token ein.
4. Ergänze in Zammad Auslöser (Trigger) für das Erstellen und Ändern von
   Tickets, die den Webhook aufrufen.

Der regelmäßige Abruf ergänzt Webhooks als Rückfallebene: Stell
**Abrufintervall (Sekunden)** zwischen 60 und 86400 ein oder auf `0`, wenn
nur Webhooks laufen sollen. Da Zammad-Webhooks nur den einzelnen Artikel des
Auslösers mitsenden, während der Ticket-Zeitstempel bereits weiterläuft,
aktualisiert NeoDesk seinen Abrufzeitpunkt nur nach einem vollständigen
Abruf. So holt der nächste Abruf verzögerte oder verpasste Artikel ohne
Duplikate nach.

## Eine Verbindung hinzufügen {#add-a-connection}

Klick auf **Verbindung hinzufügen** und füll das Blatt aus:

![Das Blatt einer Zammad-Verbindung mit Verbindungsdaten, Gruppe, Abrufintervall, Zuordnung und Webhook-Einrichtung](shot:ticketsync-zammad-sheet)

| Feld | Was hineingehört |
|---|---|
| **Name** | Bezeichnung in der Liste und an verknüpften Tickets, bis 100 Zeichen. |
| **Zammad-URL** | Basisadresse deines Zammad-Servers, zum Beispiel `https://zammad.example.com`. Adressen im LAN funktionieren; Loopback-, Link-Local- und Cloud-Metadaten-Adressen werden abgelehnt. |
| **API-Token** | Verschlüsselt gespeichert und nach dem Speichern maskiert. Lässt du die Maske stehen, bleibt das Token erhalten; wechselst du die Serveradresse oder schaltest die TLS-Prüfung aus, musst du das Token neu eingeben. |
| **TLS-Zertifikat prüfen** | Standardmäßig an. Schalte das nur für selbstsignierte Zertifikate in einem Netz aus, dem du vertraust. |
| **Verbindung aktiv** | Aus stoppt ausgehende Übertragungen, Abrufe und Webhooks für diese Verbindung. |
| **Welche Geräte** | **Alle Geräte**, **Eine Organisation** oder **Eine Gerätegruppe**. Mit Einschränkung werden Tickets ohne Gerät oder Organisation nicht übertragen. |
| **Zammad-Gruppe** | Gruppe für neu angelegte Tickets (und Filter beim Import neuer Tickets). |
| **Standard-Kunden-E-Mail** | Wird verwendet, wenn ein NeoDesk-Ticket keine Absenderadresse hat. |
| **Eigenes Link-Feld** | Optionaler Feldname am Zammad-Ticketobjekt für die NeoDesk-Ticket-URL. |
| **Abrufintervall (Sekunden)** | `0` für nur Webhooks oder 60 bis 86400 Sekunden (Standard 300). |
| **Anhänge synchronisieren** | Standardmäßig an. Überträgt Ticket- und Kommentar-Anhänge bis 25 MB. |
| **Neue Tickets aus Zammad importieren** | Standardmäßig aus. Importiert neue Tickets aus der eingestellten Zammad-Gruppe (Tickets mit `NeoDesk ticket #` werden übersprungen). |

Klick auf **Verbindung hinzufügen**. NeoDesk erzeugt ein Webhook-Geheimnis
und zeigt es einmal an. Trag es in deinen Zammad-Webhook ein. Mit **Neues
Webhook-Geheimnis** im Zeilenmenü oder Blatt erstellst du später ein neues;
das alte verliert sofort seine Gültigkeit.

## Feldzuordnung {#field-mapping}

Bei einer gespeicherten Verbindung holt **Aus Zammad laden** Gruppen, Status,
Prioritäten und (bei passenden Rechten) Agenten als Vorschläge.

- **Status: NeoDesk zu Zammad** ordnet die vier NeoDesk-Status (`open`,
  `in_progress`, `resolved`, `closed`) Zammad-Statusnamen zu.
- **Status: Zammad zu NeoDesk** ordnet Zammad-Statusnamen (etwa `new`,
  `pending reminder`, `pending close`, `merged`) zurück zu NeoDesk zu.
- **Priorität: NeoDesk zu Zammad** und **Priorität: Zammad zu NeoDesk**
  übertragen Prioritäten in beide Richtungen.
- **Interne Notizen** legt fest, ob interne Notizen intern bleiben,
  öffentlich werden oder übersprungen werden.
- **Manuelle Zuständigkeitszuordnung** ordnet NeoDesk-Benutzernamen
  Zammad-E-Mail-Adressen oder Logins zu, wenn die Adressen abweichen.

Speichere Änderungen, bevor du auf **Verbindung testen**, **Jetzt
synchronisieren** oder **Aus Zammad laden** klickst.

## Verknüpfte Tickets {#linked-tickets}

In einem synchronisierten Ticket zeigt die Zeile **Verknüpfte Tickets** den
direkten Link nach Zammad. Nur `http://`- und `https://`-Adressen werden als
Link dargestellt.

![Ein NeoDesk-Ticketblatt mit verknüpftem Fernhill-Zammad-Ticket](shot:ticket-external-link)

## Aktivitätsprotokoll und automatisches Abschalten {#activity-log-and-automatic-shutoff}

Im Zeilenmenü öffnet **Sync-Protokoll** zwei Reiter:

- **Aktivität** zeigt eingehende und ausgehende Vorgänge (Zeit, Quelle,
  Aktion, Ticket-IDs, Ergebnis und Details) der letzten 30 Tage.
- **Ausgehende Zustellungen** zeigt die Einträge der Warteschlange,
  HTTP-Status, Antwortauszüge und **Erneut zustellen** bei Fehlern.

Antwortet Zammad mit `410 Gone` oder schlagen Zustellungen länger als 6
Stunden fehl (mindestens 20 Fehler), schaltet NeoDesk die Verbindung aus und
zeigt oben im Abschnitt **Ticket-Sync** einen Hinweis. Beheb das Problem auf
der Gegenseite und schalte die Verbindung danach wieder ein.

Auf der Kommandozeile verwaltest du Verbindungen unter
[`neodesk ticket-sync`](/docs/command-line/reference/ticket-sync).
