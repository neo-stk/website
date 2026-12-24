---
title: Darstellungs-Einstellungen
description: Standard-Design und Farben der Konsole, Schriften und Hintergrund, eigenes CSS und mehrere Erscheinungsbilder zum Wechseln festlegen.
order: 1
---

**Einstellungen**, **Erscheinungsbild**, **Darstellung** legt fest, wie die Konsole für alle aussieht:
das Design und seine Farben, die Schriften, der Hintergrund hinter den Seiten
und eigenes CSS. Konten mit **Servereinstellungen ändern** oder **Darstellung
und Branding ändern** können den Tab öffnen. Ändern braucht **Darstellung
und Branding ändern**, das Konten mit den Rollen Super-Admin und Globaler
Administrator standardmäßig haben.

![Der Tab Darstellung mit dem Standard-Design, den integrierten Themes, den Schriften und dem Konsolenhintergrund, daneben eine Vorschau](shot:settings-appearance)

Änderungen warten in der Leiste unten, bis du auf **Änderungen speichern**
klickst; siehe [Änderungen speichern](/docs/console/settings#saving-changes).
Die **Vorschau** neben dem Formular zeigt die Konsole mit deiner Auswahl, bevor
du speicherst. Nach dem Speichern sehen alle sie, sobald sie das nächste Mal
eine Seite laden. Die **Lesbarkeitsprüfung** unter der Vorschau warnt, wenn ein
Farbpaar zu wenig Kontrast hat oder Text auf einem unruhigen, kaum abgedunkelten
Hintergrund steht.

## Design {#theme}

**Standard-Design** ist, was alle sehen, außer sie wählen für sich selbst Hell
oder Dunkel im Kontomenü oder unter **Dein Konto** (siehe
[Dein Konto](/docs/people/your-account)):

- **System**: hell oder dunkel, je nach Einstellung des Geräts der Person.
- **Hell** oder **Dunkel**.
- **Benutzerdefiniert**: deine eigenen Farben aus **Eigene Farben**.

**Integrierte Themes** setzt das Design und seine Farben auf einmal. Der Server
hat zwei, NeoDesk Dark und NeoDesk Light. Wähle eines und klicke auf **Design
übernehmen**: Es wird sofort für alle gespeichert und ersetzt das Design und
seine Farben. Ein Theme kann auch den Namen der Konsole, das Logo und die
Schriften ändern; speichere das aktuelle Erscheinungsbild vorher unter
**Gespeicherte Erscheinungsbilder**, wenn du es behalten willst.

**Eigene Farben** erscheint nur mit dem Design **Benutzerdefiniert**. Beginne mit
**Mit hellen Farben beginnen** oder **Mit dunklen Farben beginnen** und ändere,
was du brauchst: die Hintergründe, den Text, Akzent und Zustände und die Linien.

## Schriften {#fonts}

Die **Schrift für Überschriften** gilt für Überschriften und das Text-Logo, die
**Schrift für Text** für Fließtext und Bedienelemente. **Zu durchsuchende
Schriften** legt fest, woher eine Schrift kommt:

- **Google Fonts**: den Katalog von Google Fonts durchsuchen, gefiltert nach
  **Schriftstil** (**Serifenlos**, **Serifen**, **Festbreite**, **Display**).
  Der Server lädt die gewählte Schrift herunter und liefert sie ab dann selbst
  aus, sodass Browser sie nie von Google laden. Dafür muss der Server
  fonts.googleapis.com erreichen.
- **Heruntergeladen**: die Schriften, die schon auf dem Server liegen.
  **Schrift entfernen** löscht eine.
- **Eigene hochladen**: ein **Schriftfamilienname** und **Schriftdatei wählen**.
  Die Schrift liegt auf dem Server, sobald du die Datei wählst.

**Systemschrift verwenden** kehrt zur eigenen Schrift des Browsers zurück.

## Konsolenhintergrund {#console-background}

**Hintergrund** legt fest, was hinter den Seiten der Konsole steht: **Keiner**,
eine **Farbe** (als `#rrggbb`), ein **Farbverlauf** (ein CSS-Farbverlauf) oder
ein **Bild**. Ein Bild ist ein PNG, JPG, WebP oder GIF mit bis zu 8 MB, auf den
Server hochgeladen oder aus den früher hochgeladenen Bildern gewählt.
**Bildgröße** legt fest, wie es den Platz füllt, **Hintergrundunschärfe**
zeichnet es weich, und **Hintergrund abdunkeln** dunkelt es ab, damit die
Seiten lesbar bleiben. Bilder von anderen Websites laden nicht.

## Erweitert {#advanced}

**Benutzerdefiniertes CSS** fügt der Konsole und der Anmeldeseite eigene Styles
hinzu, bis zu 20.000 Zeichen. HTML-Tags, `@import`, `expression()`,
`behavior`, `-moz-binding`, Event-Attribute sowie Script- und Data-Adressen
sind nicht erlaubt. Ein falscher Wert kann das Aussehen der Konsole und der
Anmeldeseite verderben.
Die Seiten für Schnellhilfe und Einladungen laden es nicht, eine Person mit
einem Support-Link sieht die Seite also immer so, wie NeoDesk sie zeichnet,
mit der Adresse, von der der Link kommt.

## Gespeicherte Erscheinungsbilder {#saved-appearances}

**Gespeicherte Erscheinungsbilder** bewahrt mehrere Erscheinungsbilder zum
Wechseln auf. Wähle eines unter **Gespeichertes Erscheinungsbild** und klicke
auf **Übernehmen**: Es ersetzt das aktuelle Erscheinungsbild sofort für alle.
**Mehr** hat **Neues Profil**, **In Profil speichern**, **Duplizieren** und
**Löschen**.

## Importieren und exportieren {#import-and-export}

**Erscheinungsbild exportieren** lädt das aktuelle Erscheinungsbild als
JSON-Datei herunter. **Erscheinungsbild importieren** liest eine solche Datei,
etwa von einem anderen NeoDesk-Server, und ersetzt das aktuelle
Erscheinungsbild sofort für alle.

## Zurücksetzen {#reset}

**Erscheinungsbild zurücksetzen…** unter **Gefahrenbereich** gibt allen wieder
das eingebaute Aussehen und den eingebauten Namen. Es entfernt Design und
Farben, Schriften, Hintergründe, eigenes CSS, Name und Logo, Fußzeile und die
Einstellungen der Anmelde- und der Downloadseite. Gespeicherte
Erscheinungsbilder, hochgeladene Bilder und Schriften und das Branding der
Client-App bleiben. Das lässt sich nicht rückgängig machen.

`neodesk branding` erledigt dasselbe über die Kommandozeile; siehe
[neodesk branding](/docs/command-line/reference/branding).
