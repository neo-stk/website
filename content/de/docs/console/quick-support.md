---
title: Schnellhilfe
description: Jemandem an einem nicht eingerichteten Computer helfen, mit einem Link, der einmal für eine Stunde gilt und keine Installation braucht.
order: 6
---

Mit der Schnellhilfe hilfst du einer Person, deren Computer nicht auf deinem
Server ist. Du schickst ihr einen Link; sie lädt NeoDesk Companion herunter,
öffnet ihn und klickt auf **Erlauben**. Du verbindest dich ohne ID und ohne
Passwort, und die Sitzung endet, wenn die Person die App schließt. Installiert
wird nichts.

Du brauchst die Berechtigung **Mit Geräten verbinden**.

## Einen Sitzungslink erstellen {#make-a-session-link}

Klicke in der oberen Leiste oder auf der Seite
[Hilfeanfragen](/docs/console/help-requests) auf
**Schnellhilfe**.

![Die obere Leiste mit markierter Schaltfläche Schnellhilfe](shot:quick-support-start)

Der Dialog bietet zwei Wege. **Geräte-ID** mit **Verbinden** öffnet ein Gerät, dessen ID du kennst, in
[NeoDesk Viewer](/docs/console/remote-in-browser), der im Browser läuft. Für einen Sitzungslink klickst du
auf **Neuen Link erstellen**. Der Link gilt einmal, für eine Stunde.

![Der Dialog Schnellhilfe mit Sitzungslink und QR-Code, der auf die Person wartet](shot:quick-support)

Der Link steht oben: Schick ihn mit **Kopieren** oder mit
**Per E-Mail senden**, wenn E-Mail unter **Einstellungen**, **Integrationen und E-Mail**, **E-Mail**
eingerichtet ist (siehe [E-Mail-Einstellungen](/docs/console/settings/email)). Der QR-Code mit seiner Beschriftung steht daneben, für ein
Handy. Wie bei Einladungen nutzt der Link die öffentliche Adresse
der Konsole und warnt, wenn sie reines HTTP ist; siehe
[Computer hinzufügen](/docs/console/add-a-computer#send-the-link).

## Die Sitzung verfolgen {#follow-the-session}

Der Dialog zeigt den aktuellen Stand:

- Er wartet darauf, dass die Person den Link öffnet, und zeigt, wann der Link
  abläuft.
- Die App ist auf ihrem Computer geöffnet und wartet darauf, dass sie auf
  **Erlauben** klickt.
- Der Computer hat den Zugriff erlaubt. **Verbinden** öffnet die Sitzung
  [im Browser](/docs/console/remote-in-browser); **In NeoDesk Desktop öffnen**
  bietet NeoDesk Desktop und RustDesk an und öffnet sie in dem, das du wählst (siehe
  [Links, die die App öffnen](/docs/getting-started/connect-a-client#links-that-open-the-app)).
  Du brauchst kein Passwort: Die App übergibt es für dich an den Server.
- Die Person hat abgelehnt, die Sitzung ist beendet oder der Link ist
  abgelaufen. **Neuen Link erstellen** fängt von vorn an.

**Link zurückziehen**, neben der Zeile, die sagt, dass der Link wartet,
beendet einen unbenutzten Link. **Sitzung beenden**
beendet eine laufende Sitzung. Du kannst den Dialog jederzeit schließen: Die
Sitzung bleibt offen, und
[Deine Schnellhilfe-Sitzungen](/docs/console/help-requests#your-quick-support-sessions) auf der Seite
**Hilfeanfragen** listet sie mit **Öffnen** auf, damit du zu ihr zurückkommst.

## Was eine Sitzung dir gibt {#what-a-session-gives-you}

Eine Schnellhilfe-Sitzung gibt dir den Bildschirm, die Maus und die Tastatur der
Person. Genau darum bittet die App sie. Der Server schaltet jede andere
Berechtigung der Sitzung aus, darunter die Zwischenablage, die Dateiübertragung
und das Drucken, den Ton, die Kamera, das Terminal, Tunnel, den Neustart des
Computers, die Aufzeichnung, das Sperren ihrer Eingabe und den
Privatsphäre-Modus. Eine Sitzung für Tunnel, RDP, Terminal oder Kamera zu
ihrem Computer lehnt er mit „The person did not allow this in their quick
support session“ ab, eine Sitzung für Dateiübertragung ebenso, außer die Person
hat Dateien erlaubt.

Text kopieren und Dateien kopieren sind eigene Berechtigungen. Unter Bildschirm,
Maus und Tastatur bietet die App **Text zwischen den beiden Computern kopieren**
und **Dateien senden und empfangen** an, beide nicht angekreuzt. Kreuzt die
Person eines an, schaltet der Server für diese Sitzung die Zwischenablage oder
die Dateiübertragung samt Drucken ein.

Der Chat geht in jeder Sitzung; siehe
[Chat in der Schnellhilfe](/docs/console/quick-support/chat).

## Was die Person sieht {#what-the-person-sees}

Der Link öffnet eine Seite, die sagt, wer helfen will, und
**NeoDesk Companion herunterladen** für das System der Person anbietet, mit
den Schritten: die Datei öffnen, prüfen, dass dort dein Name steht, und auf
**Erlauben** klicken. Die Datei ist NeoDesk Companion aus seinen signierten
Releases. Ohne Installation gestartet, führt er nur diese Sitzung aus.

Ist NeoDesk auf dem Computer schon installiert, bietet die Seite zuerst
**In NeoDesk Companion öffnen** an, mit **Erneut herunterladen** daneben;
siehe [Die Marker-Schrift](/docs/getting-started/connect-a-client/marker-font).

![NeoDesk Companion fragt, ob Mara Jensen von Fernhill IT den Bildschirm sehen darf, mit den beiden Auswahlen für Text und Dateien, Allow und Decline](shot:quick-support-consent-app "side by side")

Die App nennt dich und deine Firma, zählt auf, was du tun kannst, und bietet
die beiden Auswahlen von oben an. **Ablehnen** beendet die Sitzung. Nach
**Erlauben** wartet die App, bis du dich verbindest, und dann sagt die Leiste
oben auf dem Bildschirm, wer verbunden ist, mit **Chat** und **Beenden**. Ist
die Person fertig, klickt sie auf **Beenden** oder schließt die App.

Wenn die Sitzung endet, kann die App der Person deine Fragen zur Rückmeldung
stellen. Siehe [Rückmeldung nach der Schnellhilfe](/docs/console/quick-support/feedback).

Nach der Sitzung kann die App unter Windows anbieten, den Companion auf dem
Computer zu installieren, der dann deinem Server beitritt. Siehe
[Das Angebot nach der Schnellhilfe](/docs/console/companion#the-offer-after-quick-support).
