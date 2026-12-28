---
title: Aufzeichnungseinstellungen
description: Wer aufgezeichnet wird, das Wasserzeichen, wie lange Aufzeichnungen bleiben, und wo der Server sie speichert, verschlüsselt und mit Größengrenze.
order: 5
---

**Einstellungen**, **Gerätestandards**, **Aufzeichnung** hat zwei Teile: **Wer aufgezeichnet
wird** für Konten mit **Aufzeichnungsregeln festlegen**, und **Speicher**
für Konten mit **Servereinstellungen ändern**. Was die Aufzeichnungen sind
und wie man sie abspielt, steht unter
[Sitzungsaufzeichnungen](/docs/console/recordings).

## Wer aufgezeichnet wird

**Regeln** listet die vorhandenen Regeln. Ohne Regel wird ein Gerät auf
Wunsch aufgezeichnet, und seine Aufzeichnungen werden 90 Tage aufbewahrt.

**Regel hinzufügen oder ändern** nimmt:

| Feld | Was es bedeutet |
|---|---|
| **Für** | **Ganzer Server**, eine **Organisation**, eine **Gerätegruppe** oder ein **Gerät** (über seine ID) |
| **Aufzeichnung** | **Aus**, **Auf Wunsch** oder **Immer**, oder **Aus der weiteren Regel**, um nur das Wasserzeichen oder die Aufbewahrung zu setzen |
| **Wasserzeichen** | **Wasserzeichen an**, **Wasserzeichen aus** oder **Wasserzeichen aus der weiteren Regel** (siehe [Wasserzeichen](#watermark)) |
| **Aufbewahren (Tage)** | Nur ganzer Server und Organisationen. 0 bewahrt Aufzeichnungen auf, bis jemand sie löscht; leer überlässt die Aufbewahrung der weiteren Regel |

Eine Regel für dieselbe Organisation, Gruppe oder dasselbe Gerät ersetzt
die vorhandene. Der Papierkorb-Knopf entfernt eine Regel; dann gilt wieder
die weitere Regel. Ein Gerät folgt seiner eigenen Regel, sonst der
strengsten Regel seiner Gruppen (Immer vor Auf Wunsch vor Aus), sonst der
seiner Organisation, sonst der des ganzen Servers. Regeln gelten für
Sitzungen, die nach der Änderung starten.

## Wasserzeichen {#watermark}

Mit Wasserzeichen zeigt der Browser-Viewer drei Zeilen über dem Bild,
schräg über den ganzen Bildschirm wiederholt:

- den Namen der verbundenen Person: den Namen des angemeldeten Kontos,
  bei einem [Gastlink](/docs/console/recordings#guest-links) die
  Bezeichnung des Links ("Gast", wenn er keine hat)
- Datum und Uhrzeit auf die Sekunde, mit dem Abstand zu UTC
- die Geräte-ID

Im Viewer gibt es nichts, womit man es ausblendet. Wird die Sitzung
aufgezeichnet, steht das Wasserzeichen in jedem Bild der WebM-Datei, die
Aufzeichnung trägt es also auch. Ohne Wasserzeichen bleiben der Viewer und
seine Aufzeichnungen, wie sie sind.

Das Wasserzeichen gehört zu denselben Regeln wie die Aufzeichnungsart und
wird genauso, aber für sich aufgelöst: Ein Gerät folgt seiner eigenen
Regel, sonst seinen Gerätegruppen (an gewinnt über aus), sonst seiner
Organisation, sonst dem ganzen Server. Ohne Regel ist es aus. Eine Regel
kann nur das Wasserzeichen setzen: Lass **Aufzeichnung** dafür auf **Aus
der weiteren Regel**. **Sitzungsaufzeichnung erlauben** aus in der
Richtlinie der Organisation stoppt die Aufzeichnung, aber nicht das
Wasserzeichen.

Das Wasserzeichen zeichnet der Browser-Viewer. Sitzungen aus NeoDesk
Desktop und die Aufzeichnungen, die es macht, zeigen es nicht.

## Speicher

| Einstellung | Vorgabe | Was sie tut |
|---|---|---|
| **Wo Aufzeichnungen liegen** | Ein Ordner auf diesem Server | **Ein Ordner auf diesem Server** oder **S3-kompatibler Speicher**. Neue Aufzeichnungen kommen hierher; vorhandene bleiben, wo sie geschrieben wurden |
| **Ordner** | `recordings` neben der Datenbank | Ein absoluter Pfad. Das Dienstkonto braucht Schreibrechte |
| **S3-Adresse** | | Die Adresse des Dienstes mit `http://` oder `https://`, etwa `https://s3.eu-central-1.amazonaws.com` oder `http://minio:9000` |
| **Region** | us-east-1 | Die Region des Buckets |
| **Bucket** | | Der Name des Buckets; er muss existieren |
| **Präfix** | keins | Ein Ordner im Bucket |
| **Bucket im Pfad** | An | An für MinIO und die meisten anderen Dienste; aus für AWS, das den Bucket in den Hostnamen setzt |
| **Zugriffsschlüssel**, **Geheimer Schlüssel** | | Das S3-Schlüsselpaar. Das Geheimnis wird mit dem Schlüssel für Aufzeichnungen verschlüsselt gespeichert und nie wieder angezeigt; leer lassen, um es zu behalten |
| **Aufzeichnungen verschlüsseln** | An | Jedes Stück einer Aufzeichnung wird mit AES-256-GCM und dem Schlüssel für Aufzeichnungen verschlüsselt |
| **Größengrenze** | 0 (keine) | In GB. An der Grenze lehnt der Server neue Aufzeichnungen ab, und Sitzungen, die aufgezeichnet werden müssen, starten nicht |
| **Warnen bei** | 90 | Der Anteil der Grenze, ab dem die Konsole warnt, hier, unter Aufzeichnungen und im Serverstatus |

Aufzeichnungen in einem Ordner lassen außerdem Platz auf dessen Datenträger. Sie
halten an, wenn weniger als 500 MB frei sind, oder 5 % bei einem Datenträger
unter 10 GB, und Sitzungen, die aufgezeichnet werden müssen, starten dann nicht.

Ist der Speicher zu 80 % voll, kann ein Computer, dessen Aufzeichnungen mehr als
seinen Anteil belegen, keine weitere beginnen; die Seite nennt ihn. Der Anteil
ist das Anderthalbfache eines gleichen Teils unter den Computern mit
Aufzeichnungen, mindestens ein Viertel des Speichers: Zwei Computer haben je drei
Viertel, drei je die Hälfte. Ein Computer allein hat keine Grenze. Steht die Regel
auf **Immer**, werden neue Sitzungen zu so einem Computer abgelehnt. Laufende
Aufzeichnungen gehen weiter. Lösche Aufzeichnungen, verkürze ihre Aufbewahrung
oder vergrößere den Speicher, um seinen Anteil freizugeben.

**Belegt** zeigt, wie viele Aufzeichnungen es gibt und wie viel sie
belegen, gemessen an der Grenze. **Jetzt prüfen** schreibt, liest und
entfernt eine kleine Datei mit den gespeicherten Einstellungen und sagt,
was schiefging. **Einstellungen**, **Server**, **Status** zeigt unter **Aufzeichnungen**
dieselbe Belegung.

## Der Schlüssel für Aufzeichnungen

Der Schlüssel für Aufzeichnungen ist die Datei `recordings.key` neben der
Datenbank (im Datenordner, wenn die Datenbank PostgreSQL ist). Der Server
legt sie beim ersten Start an. Sie ist nicht der Schlüssel der gespeicherten
Gerätepasswörter, und sie ist nicht in den Sicherungen.

Ohne diese Datei kann kein Server die verschlüsselten Aufzeichnungen
abspielen. Um sie auf einen anderen Server umzuziehen, kopiere die
Aufzeichnungen (den Ordner oder den Bucket) und `recordings.key` neben die
Datenbank des neuen Servers, bevor du ihn startest. Die kurze ID des
Schlüssels steht unter **Aufzeichnungen verschlüsseln**, so kannst du die
Schlüssel zweier Server unterscheiden.

## Aufzeichnungen in Sicherungen {#recordings-in-backups}

Vollständige Sicherungen lassen die Aufzeichnungen und den Schlüssel für
Aufzeichnungen weg: Aufzeichnungen können groß sein, und der Schlüssel
öffnet sie alle. Um sie mit einer Sicherung aufzubewahren, führe auf dem
Server aus:

```bash
neodesk-server backup --out /var/backups/neodesk --recordings
```

Das schreibt die Sicherung und daneben einen Ordner
`<sicherung>-recordings` mit dem Aufzeichnungsordner und `recordings.key`.
Mit S3-Speicher bleiben die Aufzeichnungen im Bucket (sichere den Bucket),
und nur der Schlüssel wird kopiert.

## Kommandozeile

```bash
neodesk recordings rules
neodesk recordings rule-set --scope org --scope-id acme --mode always --retention-days 30
neodesk recordings rule-set --scope device --scope-id 123456789 --watermark on
neodesk recordings rule-delete org --scope-id acme
neodesk recordings storage
neodesk recordings storage-set --cap-bytes 107374182400 --warn-percent 85
neodesk recordings storage-check
```
