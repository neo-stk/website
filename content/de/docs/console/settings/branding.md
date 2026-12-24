---
title: Branding-Einstellungen
description: Dein Name und Logo auf Konsole, Anmelde- und Downloadseite und in NeoDesk Viewer, und Name, Kontakte, Farbe und Logo von Desktop und dem Companion.
order: 2
---

**Einstellungen**, **Erscheinungsbild**, **Branding** bringt deinen Namen auf das, was andere sehen:
das Menü und den Browser-Tab der Konsole, die Anmeldeseite, die
Downloadseite, den Hintergrund von NeoDesk Viewer, der im Browser läuft, und NeoDesk Desktop und NeoDesk Companion auf den
Computern, die du betreust. Konten mit **Servereinstellungen ändern** oder **Darstellung und
Branding ändern** können den Tab öffnen. Ändern braucht
**Darstellung und Branding ändern**, das Konten mit den Rollen Super-Admin und
Globaler Administrator standardmäßig haben. Ohne diese Berechtigung fehlt der
Abschnitt **Client-App**.

![Der Tab Branding mit Anwendungsname, den Logo-Varianten und der Fußzeile, daneben die Vorschau der Konsole und der Client-App](shot:settings-branding)

Alle Änderungen auf dem Tab, auch die der Client-App, warten in einer Leiste
unten, bis du auf **Änderungen speichern** klickst; siehe
[Änderungen speichern](/docs/console/settings#saving-changes). **Vorschau der
Konsole** und die Vorschau der Client-App neben dem Formular folgen deinen
Änderungen beim Tippen.

## Name und Logo {#name-and-logo}

- **Anwendungsname**: steht im Menü, im Browser-Tab und auf der
  Anmeldeseite. Leer nimmt NeoDesk.
- **Logo**: wie das Logo im Menü und auf der Anmeldeseite erscheint:
  - **NeoDesk-Logo**: der Standard.
  - **Text**: ein **Logotext** und eine optionale **Zweite Zeile**, in der
    Schrift für Überschriften aus der [Darstellung](/docs/console/settings/appearance#fonts).
  - **Symbol**: ein Symbol neben dem Namen der Konsole.
  - **SVG-Code**: der Code einer .svg-Datei. Skripte, Event-Attribute, Links zu
    anderen Adressen, eingebettete Bilder und `foreignObject` sind nicht
    erlaubt.
  - **Bild**: eine PNG-, JPG-, GIF-, WebP- oder SVG-Datei mit bis zu 2 MB, die
    beim Speichern auf den Server geladen wird. **Bildadresse** kann auch ein
    Bild auf diesem Server nennen, das mit `/` beginnt. Bilder von anderen
    Websites laden nicht.

Auch die Mails der Konsole tragen Name und Logo; siehe
[E-Mail-Einstellungen](/docs/console/settings/email).

## Fußzeile {#footer}

**Fußzeilentext** ist eine Zeile auf der Anmeldeseite und im Menü,
zum Beispiel ein Copyright-Hinweis oder dein Firmenname. **NeoDesk-Zuschreibung
anzeigen** zeigt Namen und Version von NeoDesk in der Fußzeile der Anmeldeseite
und im Menü; sie ist anfangs eingeschaltet.

## Anmeldeseite {#sign-in-page}

- **Überschrift**: die große Zeile auf der Anmeldeseite. Leer zeigt "Anmelden".
- **Unterüberschrift**: eine Zeile darunter. Leer zeigt keine.
- **Layout**: **Klassisch**, eine mittige Karte; **Einzelnes Bild**, geteilt mit
  einem Bild; oder **Diashow**, mit bis zu 10 Folien. Jede Folie hat einen
  **Folienhintergrund**, einen **Folientitel** und eine **Folienbeschreibung**.
  **Folie hinzufügen** fügt eine hinzu, **Nach oben verschieben**, **Nach unten
  verschieben** und **Entfernen** ordnen sie, und **NeoDesk-Standards
  wiederherstellen** holt die Folien von NeoDesk zurück.
- **Hintergrund**: was hinter dem Anmeldeformular steht: **Wie die Konsole**,
  eine **Farbe**, ein **Farbverlauf** oder ein **Bild**, mit **Hintergrund
  abdunkeln** für ein Bild.

## Downloadseite {#download-page}

Die Downloadseite ist die öffentliche Seite, auf der Personen NeoDesk Desktop
herunterladen. **Hintergrund** legt fest, was dahinter steht: **Keiner**, eine
**Farbe**, ein **Farbverlauf** oder ein **Bild**. **"Powered by NeoDesk"
anzeigen** zeigt den Hinweis auf NeoDesk in ihrer Fußzeile; er ist anfangs
eingeschaltet.

## NeoDesk Viewer {#neodesk-viewer alias=web-remote-client}

**Hintergrund** ist hier, was hinter der Geräteliste von
[Remote Desktop im Browser](/docs/console/remote-in-browser) steht, unter
`/remote`. **Wie die Konsole** nimmt den Konsolenhintergrund.

## Client-App {#client-app}

**Client-App** legt fest, was NeoDesk Desktop und NeoDesk Companion den Personen
zeigen, die sie benutzen. Solange der Server noch die Standardwerte schickt,
sagt der Abschnitt "Hier ist noch nichts gespeichert".

![Der Abschnitt Client-App mit ausgefülltem Firmennamen, Support-Kontakt, Telefon und E-Mail, daneben die Vorschau der Client-App mit diesen Angaben](shot:settings-client-app)

| Feld | Was es bewirkt |
|---|---|
| **Firmenname** | Der Name, den die App zeigt. Lass NeoDesk stehen, um den Standardnamen zu behalten. |
| **Support-Kontakt** | Eine Person oder ein Team, das hilft, zum Beispiel dein IT-Service-Desk. |
| **Telefon**, **E-Mail**, **Website** | Wie man dich erreicht. Die Website ist eine vollständige Adresse, die mit `https://` oder `http://` beginnt. |
| **Akzentfarbe** | Die Farbe von Schaltflächen und Hervorhebungen in der App, als Hex-Wert wie `#4f6ef7`. |
| **Logo** | Ein PNG, JPEG oder WebP mit bis zu 512 kB. **Logo entfernen** kehrt zum NeoDesk-Logo zurück. |

Die App übernimmt eine Änderung, wenn sie sich das nächste Mal beim Server
meldet. Ihr Startbildschirm zeigt dann unter der ID und dem Passwort des
Computers "Hilfe von" und deinen Firmennamen, mit Telefon, E-Mail und Website
als Links. Die Titelleiste des Hauptfensters zeigt deinen Namen und dein Logo,
und Schaltflächen und Links nehmen die Akzentfarbe an.

![Der Startbildschirm von NeoDesk Desktop mit Name und Logo von Fernhill IT in der Titelleiste und Hilfe von Fernhill IT mit Telefon, E-Mail und Website unten links](shot:client-home-branded "side by side")

Ein normaler RustDesk-Client bekommt nur den Firmennamen, und nur, wenn er nicht
NeoDesk ist; siehe [Was die Apps von NeoDesk brauchen](/docs/development/rustdesk-compatibility#what-needs-neodesks-apps).

`neodesk client-branding show` und `neodesk client-branding set` lesen und
ändern das Branding der Client-App über die Kommandozeile; siehe
[neodesk client-branding](/docs/command-line/reference/client-branding). Der
Rest des Tabs liegt unter [neodesk branding](/docs/command-line/reference/branding).
