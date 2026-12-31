---
title: Warnungen und Automatisierung
description: Warnungen bekommen, wenn ein Gerät eine Grenze überschreitet, sie bestätigen und auf einem Gerät ein Skript ausführen oder es neu starten.
order: 15
---

**Warnungen und Automatisierung** unter **Verwalten**, **Automatisierung** hat fünf
Tabs: **Alarmregeln**, **Alarmverlauf**, **Remote-Befehle**, **Wartung**
(siehe [Wartungsfenster](/docs/console/maintenance-windows)) und **Reaktionen**
(siehe [Reaktionen](/docs/operations/wazuh/response#rules-and-workflows)). Eine Regel
beobachtet einen Wert, den Geräte melden, und löst eine Warnung aus, wenn er
die Grenze überschreitet, die du festlegst.

![Der Tab Alarmregeln mit drei Regeln: ihre Bedingung, der Schwellenwert, der Schweregrad, welche Geräte sie beobachten und ob sie aktiviert sind](shot:automation)

Die Seite braucht **Servereinstellungen ändern**, das von Haus aus nur
Super-Admin, Administrator und Serveradministrator haben. Regeln erstellen und
ändern, Warnungen bestätigen und Befehle senden braucht außerdem Schreibzugriff
auf die Seite im [Konsolenzugriff](/docs/people/permissions#console-access)
einer Person. Der Tab **Remote-Befehle** braucht zusätzlich **Mit Geräten
verbinden**, deshalb sieht ein Serveradministrator die anderen vier Tabs ohne
ihn.

## Alarmregeln {#alert-rules}

Klicke auf **Regel erstellen** und fülle aus:

- **Regelname** und eine **Beschreibung**, die in der Liste unter dem Namen
  steht.
- **Bedingung**: was die Regel beobachtet. Der Hinweis darunter sagt, wann der
  Server sie prüft.
- **Vergleich** und **Schwellenwert**: zum Beispiel **Größer als** 90 für
  90 %. Auslastung ist in Prozent, Dauern sind in Sekunden.
- **Gilt für**: **Alle Geräte** oder **Ein Gerät** mit seiner **Geräte-ID**.
- **Schweregrad**: **Info**, **Warnung** oder **Kritisch**. Er ist eine
  Markierung, damit dringende Warnungen auffallen, und ändert sonst nichts.
- **Aktiviert**: Eine deaktivierte Regel bleibt in der Liste, löst aber keine
  Warnungen aus.
- **Empfänger**: die **E-Mail-Adressen** und **Kanäle**, an die die
  Warnungen der Regel gehen; siehe
  [Warnungen per E-Mail und an Kanäle](#alert-mail).

| Bedingung | Geprüft |
|---|---|
| **Offline-Dauer (Sekunden)** | Einmal pro Minute, für jedes Gerät. Geräte, die online, gesperrt oder gelöscht sind, und RDP- und VNC-Ziele bleiben außen vor. |
| **CPU-Auslastung (%)**, **Speicherauslastung (%)** | Mit jedem Auslastungsbericht eines Geräts, alle paar Minuten, solange es an ist |
| **Festplattenauslastung (%)** | Mit jedem Auslastungsbericht; es zählt das vollste Laufwerk, ohne Wechseldatenträger und Netzlaufwerke |
| **Leerlaufdauer (Sekunden)** | Mit jedem Auslastungsbericht eines Geräts, das seine [Leerlaufzeit teilt](/docs/project/privacy#idle-time) |
| **Datumsfeld** | Einmal am Tag und direkt nachdem die Regel gespeichert wurde. Siehe [Datumsfelder](#date-fields). |
| **Benutzerdefiniert** | Nie. Eine benutzerdefinierte Regel hat keinen Wert, den der Server messen kann, und löst daher von selbst keine Warnungen aus. |
| **Wazuh-Alarm** | Jedes Mal, wenn NeoDesk Alarme aus Wazuh liest. Siehe [NeoDesk-Alarme aus Wazuh-Alarmen](/docs/operations/wazuh/device-data#neodesk-alerts-from-wazuh-alerts). |

NeoDesk Desktop, Companion und Headless senden den Wert ihres vollsten Laufwerks
ab Version 1.8.0. Bei älteren Versionen nehmen Festplattenregeln mit **Größer als**
und **Größer oder gleich** den Wert aller Laufwerke zusammen, und in der Warnung
steht **Festplattenauslastung, alle Laufwerke zusammen (%)**. Sie kommt später als eine für das vollste
Laufwerk, und USB-Laufwerke zählen mit, unter Linux auch SMB- und
sshfs-Freigaben. Festplattenregeln mit einem anderen Vergleich lösen bei diesen
Versionen nicht aus.

Regeln für die **Leerlaufdauer** brauchen den Schalter **Leerlaufzeit mit dem
Server teilen**. Er ist anfangs aus und kommt mit Version 1.8.0 der
Apps. Schalte ihn für eine Organisation mit der gleichnamigen
[Richtlinie](/docs/console/policies#idle-time) ein oder an einem Computer in
NeoDesk Desktop unter **Einstellungen**, **Sicherheit**, **Berechtigungen**. Diese Regeln nehmen nur **Größer als** und
mindestens 600 Sekunden (10 Minuten), damit niemand aus den Warnungen ablesen
kann, wann jemand mit der Arbeit anfängt und aufhört. Eine ältere Regel mit
einem anderen Vergleich oder einer kürzeren Zeit bleibt in der Liste, mit dem
Hinweis **Läuft nicht für die Apps von NeoDesk**. NeoDesk Headless sendet keine Leerlaufzeit. Unter
Linux mit Wayland sagt nur GNOME der App, wie lange niemand am Computer war.

Ein Auslastungsbericht, dessen Zeit mehr als
zehn Minuten von der Uhr des Servers abweicht, wird nicht geprüft. Ein Gerät
mit falsch gehender Uhr löst also keine Warnungen zur Auslastung aus.

Ein Gerät, das über einem Grenzwert bleibt, löst pro Regel eine Warnung aus,
egal wie lange es dort bleibt. War es wieder im erlaubten Bereich und
überschreitet den Wert erneut, kommt die nächste Warnung, pro Regel und Gerät
höchstens eine alle fünf Minuten.
Solange ein [Wartungsfenster](/docs/console/maintenance-windows) ein Gerät
zurückhält, werden seine Alarme geschrieben, aber nicht gesendet. Ein
Gerät, das offline geht, löst pro Regel eine Warnung aus, egal wie lange es
weg bleibt.

### Datumsfelder {#date-fields}

**Datumsfeld** warnt, bevor ein Datum in einem [Gerätefeld](/docs/console/device-fields) kommt, etwa ein Vertragsende oder ein Garantiedatum. Statt **Vergleich** und **Schwellenwert** fragt das Formular nach:

- **Datumsfeld**: das Feld, gewählt aus den Datumsfeldern, die du sehen kannst.
- **Tage vorher**: wie viele Tage vor dem Datum die Warnung kommt, von 0, das am Tag selbst warnt, bis 3650.

Jedes Gerät warnt einmal pro Datum: wenn sein Datum so viele Tage oder weniger entfernt ist. Ein Datum, das schon vorbei ist, warnt einmal bei der ersten Prüfung. Setzt jemand ein neues Datum, warnt das Gerät wieder, sobald das neue Datum in die Tage rückt. Ein Gerät ohne eigenen Wert zählt mit dem Standardwert des Felds; gelöschte Geräte bleiben außen vor. Der Server prüft einmal am Tag, in seiner eigenen Zeitzone, und direkt nachdem du die Regel speicherst. Die Regelliste zeigt den Schlüssel des Felds unter der Bedingung.

Nur ein Konto, das das Feld sieht, darf eine Regel dazu anlegen oder ändern. Die Warnungen eines eingeschränkten Felds sagen, dass das Datum naht, und lassen das Datum weg, im Alarmverlauf, in der Mail und in dem, was Integrationen bekommen. Das Feld einer Organisation zählt nur auf den Geräten dieser Organisation.

**Bearbeiten** und ein Klick auf die Zeile öffnen die Regel wieder. Das Menü
der Zeile hat **Aktivieren** oder **Deaktivieren**, **Pausieren** und
**Löschen**, das auch die Warnungen der Regel entfernt.

### Eine Regel pausieren {#pause}

Statt eine Regel auszuschalten, während du an etwas arbeitest, pausiere sie.
**Pausieren** im Menü der Zeile bietet **Für 1 Stunde**, **Für 4 Stunden**,
**Bis morgen 08:00** und **Bis zu einem Zeitpunkt deiner Wahl**. Eine
pausierte Regel löst keine Alarme aus, zeigt **Pausiert bis** mit der Zeit und
wer sie pausiert hat, und schaltet sich zu dieser Zeit selbst wieder ein, auch
wenn der Server zwischendurch neu gestartet wurde. **Jetzt fortsetzen** beendet
die Pause früher.

**Deaktivieren** und das Abwählen von **Aktiviert** im Regelformular fragen
zuerst **Stattdessen eine Weile pausieren?** mit denselben Möglichkeiten.
**Pausieren** pausiert die Regel für die gewählte Zeit; **Dauerhaft
ausschalten** schaltet sie weiterhin aus.

![Die Frage Stattdessen eine Weile pausieren? nach Deaktivieren bei der Regel Memory nearly full, mit gewähltem Für 1 Stunde und den Schaltflächen Dauerhaft ausschalten, Abbrechen und Pausieren](shot:automation-pause-question)

Um nur ein Gerät stumm zu schalten, öffne im **Alarmverlauf** das Menü des
Alarms und wähle **Diese Regel für dieses Gerät stummschalten**, mit denselben
Möglichkeiten. Für alle anderen Geräte meldet die Regel weiter; die
Regelliste sagt, für wie viele Geräte sie stummgeschaltet ist.
**Stummschaltung aufheben** im Abschnitt **Für ein Gerät stummgeschaltet**
unter der Liste beendet eine Stummschaltung früher.

![Der Tab Alarmregeln mit Lab server offline, pausiert bis morgen 08:00, und CPU running hot mit Ruhezeiten montags bis freitags von 22:00 bis 07:00](shot:automation-snooze)

Regeln, die seit mehr als 30 Tagen aus sind, stehen in einem Hinweis über den
Regeln, damit eine Regel, die jemand während eines Updates ausgeschaltet hat,
nicht unbemerkt aus bleibt.

Jede Pause, Stummschaltung, jedes Fortsetzen und das automatische Fortsetzen
am Ende stehen im Audit-Log. Auf der Kommandozeile:

```sh
neodesk automation rule-pause 7 --minutes 240
neodesk automation rule-resume 7
neodesk automation rule-mute 7 --device 123456789 --minutes 60
neodesk automation snoozes
```

### Ruhezeiten {#quiet-hours}

In den Ruhezeiten einer Regel werden ihre Alarme im **Alarmverlauf** erfasst,
aber nicht gesendet. Kreuze im Regelformular **Ruhezeiten verwenden** an und
lege fest:

- **Tage**, **Von** und **Bis**: Ein Ende vor oder gleich dem Beginn liegt am
  nächsten Tag, 22:00 bis 07:00 ist also eine Nacht.
- **Zeitzone**: die des Servers, wenn du keine andere wählst.
- **Wenn die Ruhezeiten enden**: **Eine Zusammenfassung senden** schickt den
  Empfängern der Regel eine Mail mit allem, was passiert ist, und eine
  Nachricht an ihre Kanäle; **Verwerfen** sendet nichts.
- **Trotzdem sofort senden bei**: **Kritisch**, **Warnung und höher** oder
  **Nie**. Alarme dieses Schweregrads gehen sofort raus, Ruhezeit oder nicht.

![Der Abschnitt Ruhezeiten der Regel CPU running hot: montags bis freitags von 22:00 bis 07:00 in der Zeitzone des Servers, Eine Zusammenfassung senden gewählt und kritische Alarme sofort gesendet](shot:automation-quiet-hours)

Die Regelliste zeigt die Ruhezeiten im Status der Regel, zum Beispiel
**Ruhezeit Mo–Fr 22:00–07:00**, und Alarme aus den Ruhezeiten tragen im
**Alarmverlauf** die Markierung **Ruhezeit**. Webhooks und Kanäle können
**Zusammenfassung der Ruhezeiten** abonnieren.

### Warnungen per E-Mail und an Kanäle {#alert-mail}

Die Warnungen einer Regel gehen an die Empfänger unter **Empfänger** im
Formular der Regel.

![Das Formular der Regel, gescrollt zu Empfänger, mit zwei E-Mail-Adressen und den angehakten Kanälen Office Gotify und Server room on Discord](shot:automation-recipients)

- **E-Mail-Adressen**: eine oder mehrere Adressen, getrennt durch Kommas oder
  Zeilenumbrüche. Jede Warnung der Regel geht per E-Mail an jede davon, über
  den Mailserver unter **Einstellungen**, **Integrationen und E-Mail**, **E-Mail** (siehe
  [E-Mail-Einstellungen](/docs/console/settings/email)), in der Sprache und
  Zeitzone des Kontos jedes Empfängers. Ohne Mailserver geht keine E-Mail
  hinaus; **E-Mail-Einstellungen öffnen** unter dem Feld führt dorthin.
- **Kanäle**: die [Benachrichtigungskanäle](/docs/console/settings/notification-channels),
  die zu jeder Warnung der Regel eine Nachricht bekommen. Ein Kanal, der
  **Alarm ausgelöst** abonniert, bekommt ohnehin jede Warnung und braucht hier
  keinen Haken; ein Kanal, der angehakt ist und abonniert, bekommt die Warnung
  einmal. Ein Kanal, der auf eine Organisation oder eine Gerätegruppe begrenzt
  ist, bekommt auch hier nur die Warnungen seiner eigenen Geräte; siehe
  [Ereignisse und Schnellauswahl](/docs/console/settings/notification-channels#events-and-quick-picks).

Löst eine Regel für viele Geräte auf einmal aus, gehen die ersten zehn Warnungen
innerhalb von fünf Minuten einzeln hinaus. Die weiteren kommen etwa fünf Minuten
später in einer E-Mail und in einer Nachricht pro Kanal. Eine E-Mail listet 50
davon auf und eine Nachricht 20, danach steht, wie viele es noch sind. Warten
schon 500 Mails, kommen weitere Warnungen auch in die gesammelte Mail. Webhooks,
Weiterleitungen und Workflows bekommen weiterhin jede Warnung einzeln, und Regeln
vom Typ **Wazuh-Alarm** werden nicht zusammengefasst.

Eine Regel ohne Empfänger löst trotzdem Warnungen im **Alarmverlauf** aus und
schickt sie an die Kanäle und [Webhooks](/docs/console/settings/webhooks), die
**Alarm ausgelöst** bekommen. Kanäle auswählen braucht **Servereinstellungen
ändern**. Auf der Kommandozeile setzt `neodesk automation rule-update` die
`notify_emails` und `neodesk integrations rule-channels-set` die Kanäle; siehe
die [Befehlsreferenz](/docs/command-line/reference/integrations).

### Sicherheitswarnungen {#security-alerts}

Vier Warnungen brauchen keine Regel und sind immer eingeschaltet:

- **Neue Geräte**: Ein Gerät hat sich registriert, ohne dass ein Admin es genehmigt hat, zum Beispiel im Modus **Offen** oder mit einem Token. Die temporären Geräte der Schnellhilfe und Geräte, die unter **Warten auf Beitritt** genehmigt wurden, zählen nicht.
- **Beitrittsanfragen**: Ein Gerät wartet unter **Warten auf Beitritt**.
- **Wiederholt fehlgeschlagene Anmeldungen**: Ein Konto hat 10 fehlgeschlagene Anmeldungen erreicht oder eine Adresse 30, innerhalb von 15 Minuten.
- **Ungewöhnliche Aktivitäten**: Ein Konto hat etwas Ungewöhnliches getan, oder das Audit-Protokoll ist unterbrochen. [Ab wann das zählt](/docs/console/activity#unusual-activity), stellst du ein.

Sie erscheinen im **Alarmverlauf** und gehen per E-Mail an jedes Admin-Konto mit einer Adresse, oder an die Warnadresse der E-Mail-Einstellungen, wenn keines eine hat. Die Mails werden gesammelt: Die erste geht zwei Minuten nach dem ersten Ereignis raus und listet alles seitdem, und solange weitere Ereignisse kommen, folgen die nächsten nach 1, 3, 6 und 12 Stunden. Ein Rollout von 50 Geräten an einem Tag schickt eine Handvoll Mails, jede mit ihren Geräten. Der Link in der Mail, der Warn-Mails abschaltet, gilt auch für diese.

## Alarmverlauf {#alert-history}

**Alarmverlauf** listet die Warnungen, die neuesten zuerst, mit Zeit, Regel,
Gerät, gemessenem Wert und Schweregrad. Die Schaltflächen über der Tabelle
filtern nach Schweregrad, und ein Balken zeigt, wie viele Warnungen noch nicht
bestätigt sind. Klicke auf **Bestätigen**, sobald sich jemand eine Warnung
angesehen hat; die Zeile sagt dann, wer sie bestätigt hat.

Alarme, die ein [Wartungsfenster](/docs/console/maintenance-windows)
zurückgehalten hat, fehlen in der Liste. Kreuze **Zurückgehaltene Alarme
zeigen** an, um sie zu sehen, jeweils mit der Markierung **Zurückgehalten
von** und ihrem Fenster.

## Remote-Befehle {#remote-commands}

Ein Remote-Befehl führt ein Skript auf einem Gerät aus oder startet es neu.
Klicke auf **Befehl senden**, gib die **Geräte-ID** ein und wähle den
**Befehlstyp**:

- **Shell**: Schreib das Skript in **Befehl oder Skript**. Es läuft unter
  Windows in PowerShell und unter macOS und Linux in sh.
- **Gerät neu starten**: Das Gerät startet 60 Sekunden, nachdem seine App den
  Befehl übernommen hat, neu.

Der Befehl geht als Aufgabe unter
[Geplante Aufgaben](/docs/console/fleet-tasks#tasks) an das Gerät und läuft,
sobald sich NeoDesk Desktop oder der Companion auf dem Gerät das nächste Mal
meldet. Hier kannst du ihn nicht zurücknehmen; eine Aufgabe, die noch nicht
gelaufen ist, kannst du unter **Geplante Aufgaben** abbrechen. Ein Gerät,
dessen App keine Aufgaben annimmt, etwa ein älterer Companion, wird mit dem
Grund abgelehnt.

Bis das Gerät den Befehl übernimmt, zeigt die Tabelle **Ausstehend**, danach
**Läuft**, **Abgeschlossen** oder **Fehlgeschlagen**. **Ergebnis anzeigen**
zeigt, was das Gerät ausgegeben hat oder warum der Befehl fehlgeschlagen ist.
Weitere Zustände:

- **Die App dieses Geräts kann das nicht ausführen**: Die App auf dem Gerät
  kennt den Befehl nicht.
- **Zeit abgelaufen**: Das Gerät hat den Befehl nicht innerhalb von sieben
  Tagen übernommen, oder er lief länger als das Zeitlimit der Aufgabe.
- **Nicht ausgeführt**: Die Aufgabe hat das Gerät ausgelassen, etwa weil es
  nicht mehr in deinem Gerätebereich liegt. **Ergebnis anzeigen** nennt den
  Grund.
- **Abgebrochen**: Jemand hat die Aufgabe unter **Geplante Aufgaben**
  abgebrochen.
- **Nicht zugestellt**: Der Befehl kann nicht mehr fertig werden. Seine
  Aufgabe wurde gelöscht, sein Gerät endgültig gelöscht, oder er wurde vor
  mehr als acht Tagen gesendet. Befehle von vor dieser Version, die keine App
  abgeholt hat, zeigen das auch.

Befehle senden und lesen braucht außerdem, was geplante Aufgaben brauchen:
**Organisationsgeräte verwalten** und Zugriff auf **Geplante Aufgaben** im
[Konsolenzugriff](/docs/people/permissions#console-access) einer Person (Lesen,
um die Befehle zu sehen, Schreiben, um einen zu senden). Ohne sie sagt der Tab
das, und **Befehl senden** ist aus.
