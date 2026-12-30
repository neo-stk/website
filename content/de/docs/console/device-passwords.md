---
title: Gerätepasswörter
description: Das dauerhafte Passwort eines oder vieler Computer in der Konsole festlegen und ändern und damit verbinden, ohne es zu sehen.
order: 12
---

Ein Gerätepasswort ist das dauerhafte Passwort eines Computers, das du in
der Konsole festlegst statt am Computer. Du tippst es ein oder lässt den
Server eines erzeugen, für einen Computer oder für alle Computer einer
Gruppe, eines Ordners oder einer Organisation, und der Server kann es nach
Zeitplan oder nach jeder Sitzung ändern. Wer die passende Berechtigung hat,
verbindet sich damit in NeoDesk Viewer oder in NeoDesk Desktop, ohne es je
zu sehen.

Der Server speichert das Passwort verschlüsselt. Der Computer bekommt nur
einen daraus berechneten Prüfwert, nie das Passwort, und zwar so
verschlüsselt, dass nur dieser Computer ihn lesen kann.

## Was der Computer braucht {#what-the-computer-needs}

| Auf dem Computer | Was passiert |
|---|---|
| Ein aktueller NeoDesk Desktop oder NeoDesk Companion | Er übernimmt das Passwort, bestätigt es, und die Konsole zeigt es als festgelegt. |
| Ein älterer NeoDesk Desktop | Er ignoriert das Passwort und behält sein eigenes. Das Blatt des Geräts sagt „NeoDesk auf diesem Computer ist zu alt, um ein Passwort aus der Konsole zu übernehmen.“ |
| RustDesk | Er kann kein Passwort aus der Konsole übernehmen. Das Blatt sagt das. Leg das Passwort am Computer fest, wie [Unbeaufsichtigter Zugriff](/docs/console/unattended-access#set-the-permanent-password) es beschreibt. |

Der Computer übernimmt das Passwort, wenn er sich das nächste Mal beim
Server meldet, also etwa zwei Minuten nachdem er online ist. Unter Windows
speichert es der NeoDesk-Dienst wie ein in den Einstellungen des Clients
eingetipptes Passwort.

In NeoDesk Companion gilt ein in der Konsole festgelegtes
Passwort genauso wie das **Erlauben** der Person. Ohne ein solches Passwort
lässt der Companion außerhalb einer Hilfe-Sitzung weiterhin niemanden mit Passwort
herein.
Ein Companion, der [aus einer Einladung](/docs/console/companion#install-it-from-an-invite)
installiert wurde, nimmt ein Passwort erst an, wenn ein Administrator des Computers
deinen Server erlaubt hat. Bis dahin sagt das Blatt, dass der Computer auf einen
Administrator wartet. Ein Passwort, das du in der Zeit setzt, kommt ab NeoDesk
Server 4.3.7 nach dem Ja von selbst an. Bei einem älteren Server setzt du es noch
einmal.

## Berechtigungen {#permissions}

| Berechtigung | Kurzname | Was sie erlaubt |
|---|---|---|
| **Gerätepasswörter festlegen** | `device.password_set` | Passwörter für einen oder viele Computer festlegen, erzeugen und entfernen, und die Richtlinien, die sie ändern. |
| **Gerätepasswörter verwenden** | `device.password_use` | Mit dem Passwort der Konsole in NeoDesk Viewer oder in einem angemeldeten NeoDesk Desktop verbinden, ohne es zu sehen. Braucht dazu **Mit Geräten verbinden**. |
| **Gerätepasswörter anzeigen** | `device.password_view` | Das Passwort anzeigen, nach Passwort und zweitem Faktor des Kontos. |

Standardmäßig haben sie nur Super-Admins und Administratoren. Auf der Seite
[Berechtigungen](/docs/people/permissions) gibst du sie einer anderen Rolle.
Sie reichen nur für die Geräte, die das Konto sehen darf.

## Passwort für einen Computer festlegen {#set-a-password-for-one-computer}

1. Öffne das Gerät und wähle auf dem Tab **Aktionen** oder in seinem Menü
   in der Geräteliste **Gerätepasswort**.
2. Tippe das Passwort unter **Neues Passwort** ein und klicke **Passwort
   festlegen**, oder klicke **Passwort erzeugen**, damit der Server ein
   langes zufälliges Passwort macht.
3. Das Blatt zeigt den Stand: **Wartet auf den Computer**, bis der Computer
   es übernommen hat, dann **Von der Konsole festgelegt**, mit wer es wann
   festgelegt hat.

Das Passwort braucht mindestens 8 Zeichen, ohne Leerzeichen am Anfang oder
Ende. Ein erzeugtes Passwort hat vier Gruppen aus je vier Buchstaben und
Ziffern.

**Passwort entfernen** bittet den Computer, das von der Konsole festgelegte
Passwort zu entfernen. Ein am Computer geändertes Passwort bleibt. Bei einem
RustDesk-Client oder nachdem das Passwort am Computer geändert wurde,
vergisst der Server nur seine Kopie.

### Wenn der Computer es ändert {#when-the-computer-changes-it}

Legt jemand am Computer ein anderes dauerhaftes Passwort fest, meldet der
Computer das. Das Blatt sagt dann „Am Computer geändert. Das gespeicherte
Passwort funktioniert nicht mehr.“ Leg in der Konsole ein neues fest oder
entferne es.

Erlauben die Einstellungen des Computers keine Änderung des dauerhaften
Passworts, sagt das Blatt „Die Einstellungen des Computers sind gegen
Passwortänderungen durch den Server gesperrt.“

## Passwörter für viele Computer festlegen {#set-passwords-for-many-computers}

Für einen Ordner oder eine Gruppe öffnest du ihr Menü in der Geräteliste und
wählst **Gerätepasswörter**. Für eine Organisation öffnest du **Richtlinien**,
wählst die Organisation und nimmst unter **Gerätepasswörter** die
Schaltfläche **Passwörter jetzt festlegen**.

- **Ein erzeugtes Passwort für jeden Computer** ist voreingestellt. Jeder
  Computer bekommt sein eigenes.
- **Dasselbe Passwort für alle Computer** nimmt das eingetippte Passwort.
  Ein einziges bekannt gewordenes Passwort öffnet dann jeden Computer dort,
  also besser ein Passwort pro Computer.

RustDesk-Clients und Computer außerhalb deines Bereichs werden ausgelassen
und gezählt.

## Passwörter mit einer Richtlinie pflegen {#keep-the-passwords-with-a-policy}

Eine Richtlinie sagt, wie der Server die Passwörter eines Computers, Ordners,
einer Gruppe oder Organisation pflegt:

| Einstellung | Was sie tut |
|---|---|
| **Jeder Computer erhält ein eigenes, vom Server erzeugtes Passwort** | Ein Computer, der eines übernehmen kann, bekommt ein Passwort, sobald er da ist. |
| **Passwort ändern alle (Tage)** | Der Server legt ein neues erzeugtes Passwort fest, wenn das aktuelle älter ist. 0 ändert es nie, höchstens 365. |
| **Passwort nach jeder Sitzung ändern** | Sobald der Computer das Passwort übernommen hat, legt der Server nach dem Ende einer Sitzung ein neues fest. |

Für einen Computer stellst du sie in seinem Blatt **Gerätepasswort** ein, für
einen Ordner oder eine Gruppe unter **Gerätepasswörter** in ihrem Menü und für
eine Organisation auf der Seite **Richtlinien** unter **Gerätepasswörter**.
Ein Computer folgt zuerst seiner eigenen Richtlinie, dann der seines
Ordners, dann denen seiner Gruppen zusammen, dann denen seiner
Organisationen zusammen. Zusammen genommene Richtlinien erzeugen ein
Passwort, wenn eine es tut, ändern nach der Sitzung, wenn eine es tut, und
nehmen den kürzesten Zeitplan.

Der Server wendet die Richtlinien jede Minute an. Ein am Computer geändertes
Passwort lässt er in Ruhe.

## Mit dem Passwort verbinden {#connect-with-the-password}

**Verbinden** in NeoDesk Viewer nimmt das Passwort der Konsole für Konten mit
**Gerätepasswörter verwenden** und **Mit Geräten verbinden**. Der Server
beantwortet die Passwortfrage des Computers selbst, der Browser bekommt das
Passwort nie.

NeoDesk Desktop macht es genauso, wenn es mit so einem Konto beim Server
angemeldet ist und kein eigenes Passwort für den Computer hat. Es fragt den Server nach der Antwort und hält das Passwort nie in der Hand.
RustDesk und ältere Versionen von NeoDesk Desktop fragen wie bisher nach dem Passwort.

Solange ein neues Passwort auf den Computer wartet, funktioniert Verbinden
noch mit dem vorherigen. Jede Verwendung steht im Audit-Log.

## Das Passwort anzeigen {#show-the-password}

**Passwort anzeigen** im Blatt des Geräts zeigt das Passwort einem Konto mit
**Gerätepasswörter anzeigen**:

1. Das Konto braucht die Zwei-Faktor-Anmeldung. Ohne sie sagt das Blatt
   „Schalte die Zwei-Faktor-Anmeldung für dein Konto ein, um
   Gerätepasswörter anzuzeigen.“
2. Gib dein eigenes Passwort (bei einem Konto der Konsole) und den Code
   deines zweiten Faktors ein und klicke **Passwort anzeigen**. Hat dein
   Konto einen Passkey, bestätigst du stattdessen mit dem Passkey; hast du
   beides, wechselt **Stattdessen Passkey verwenden** dorthin.
   Passkeys brauchen die Konsole unter einem Hostnamen über HTTPS.
3. Das Passwort steht 30 Sekunden da und verschwindet dann wieder.

Ein falsches Passwort oder ein falscher Code zählt als fehlgeschlagene
Anmeldung, und die Sperre nach zu vielen Versuchen gilt auch hier.
API-Token und die Befehlszeile können kein Passwort anzeigen. Jedes Ansehen
steht im Audit-Log, mit wer und wann.

## Wo die Passwörter liegen {#where-the-passwords-are-kept}

Der Server verschlüsselt die Passwörter mit der Schlüsseldatei
`.device_vault_key` im Ordner seines Schlüsselpaars, derselben Datei, die die
Daten der [gespeicherten Anmeldung](/docs/console/saved-sign-in#where-the-details-are-kept)
schützt. Die Datenbank und die vollständige Sicherung enthalten sie
verschlüsselt.

- Eine Wiederherstellung auf demselben Server öffnet sie wieder.
- Eine Wiederherstellung auf einem anderen Server braucht auch die
  Schlüsseldatei: Kopiere `.device_vault_key` aus dem Schlüsselordner des
  alten Servers in den des neuen, bevor er startet, mit den Rechten 0600. Die
  vollständige Sicherung enthält die Datei nicht.
- Ohne die Datei kann der neue Server die Passwörter nicht öffnen. Verbinden
  fragt dann wieder nach dem Passwort, und Anzeigen sagt, dass das Passwort
  nicht gelesen werden kann. Leg die Passwörter neu fest (für viele Computer
  auf einmal über Ordner, Gruppe oder Organisation), und die Computer
  übernehmen die neuen.

Ändert sich die ID eines Geräts oder wird es endgültig gelöscht, ist sein
gespeichertes Passwort weg. Der Computer behält das Passwort, das er
übernommen hat.

## Das Audit-Log {#the-audit-log}

Das [Audit-Log](/docs/console/activity) zeigt:

| Eintrag | Wann |
|---|---|
| **Gerätepasswort festgelegt**, **Gerätepasswort erzeugt** | Jemand hat für einen Computer ein Passwort festgelegt oder erzeugt. |
| **Gerätepasswörter für viele Geräte festgelegt** | Jemand hat Passwörter für eine Gruppe, einen Ordner oder eine Organisation festgelegt, mit wie viele festgelegt und ausgelassen wurden. |
| **Gerätepasswort entfernt** | Jemand hat ein Passwort entfernt. |
| **Gerätepasswort angezeigt** | Jemand hat ein Passwort angezeigt, mit wer. |
| **Aktion mit Gerätepasswort abgelehnt** | Festlegen, Entfernen oder Anzeigen wurde abgelehnt, mit Grund. |
| **Gerätepasswort-Richtlinie geändert** | Jemand hat eine Richtlinie geändert, mit ihren Einstellungen. |
| **Gerätepasswort zum Verbinden verwendet** | NeoDesk Viewer oder NeoDesk Desktop hat sich damit verbunden. |
| **Gerät hat das Gerätepasswort übernommen**, **Gerät hat das Gerätepasswort entfernt** | Der Computer hat bestätigt. |
| **Gerätepasswort am Gerät geändert** | Jemand hat am Computer ein anderes Passwort festgelegt. |
| **Gerät hat das Gerätepasswort nicht übernommen** | Der Computer hat abgelehnt, mit Grund. |
| **Gerätepasswort durch Richtlinie geändert** | Eine Richtlinie hat ein Passwort erzeugt oder geändert. |

Kein Eintrag enthält ein Passwort.

## In der Befehlszeile {#on-the-command-line}

Mit **Gerätepasswörter festlegen** legt die Befehlszeile Passwörter fest,
erzeugt und entfernt sie und setzt Richtlinien. Setz die ID des Geräts für
`<device-id>` ein, die Nummer eines Ordners für `<folder-id>` und die ID einer
Organisation für `<org-id>`; das Passwort steht in einer Datei:

```bash
neodesk devices password-set <device-id> --password-stdin < password.txt
neodesk devices password-set <device-id> --generate
neodesk devices password <device-id>
neodesk devices password-remove <device-id>
neodesk devices password-bulk --target-type folder --target-id <folder-id> --mode generate
neodesk devices password-policy-set --target-type org --target-id <org-id> --generate --rotate-days 30
neodesk devices password-policies
```

Kein Befehl zeigt ein Passwort an.
