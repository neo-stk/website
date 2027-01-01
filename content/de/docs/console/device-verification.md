---
title: Geräteprüfung
description: Sieh, ob ein Computer seine Identität mit seinem Sicherheitschip nachgewiesen hat, akzeptiere einen neuen Chip und verlange einen Chip für Sitzungen.
order: 14.2
icon: verified_user
related: /docs/console/policies, /docs/console/device-details, /docs/console/add-a-computer
---

NeoDesk kann die Identität eines Computers an seinen Sicherheitschip binden:
ein TPM unter Windows und Linux, die Secure Enclave auf einem Mac. Die App
erzeugt einen Schlüssel, der den Chip nie verlässt, und signiert damit eine
kurze Aufgabe, damit der Server den echten Computer von einer Kopie
unterscheiden kann. Öffne die Seite unter **Verwalten**, **Richtlinien und
Sicherheit**, **Geräteprüfung**. Nur die vier Admin-Rollen sehen sie.

NeoDesk-Apps ab Version 27.1 melden ihren Chip. Solange ein Computer noch keine
hat, steht er nicht in der Liste.

## Was das nachweist und was nicht

Ein verifizierter Computer hat nachgewiesen, dass er noch denselben nicht
exportierbaren Chip-Schlüssel hat wie vorher. Das sagt dir, dass die Hardware
die ist, die du beim ersten Mal gesehen hast, kein Klon und kein anderes Gerät,
das sich an seiner Stelle meldet.

Es sagt nicht, wer am Computer sitzt, dass der Computer frei von Schadsoftware
ist oder dass die Person, die sich verbindet, dazu berechtigt ist. Es geht um
die Identität der Maschine, sonst nichts. Freigaben, Passwörter und Richtlinien
machen weiter ihre eigene Arbeit.

## Die Liste

Jeder Computer, der einen Chip gemeldet hat, ist eine Zeile: das **Gerät**, der
**Fingerabdruck** seines Chips, die **Letzte Prüfung** und ein **Status**. Ein
Gerät erscheint hier, sobald seine App einen Chip nachgewiesen oder gemeldet
hat. Die Farbe vor einer Zeile fasst die Zustände zusammen:

- grün, **verifiziert**: hat seinen Chip nachgewiesen.
- grau, **noch nicht verifiziert**: hat einen Chip gemeldet, ihn aber nicht
  nachgewiesen.
- gelb, **Chip geändert, fehlt oder länger nicht geprüft**.
- rot, **Prüfung fehlgeschlagen, widerrufen oder zwei Computer**.

Während eine Prüfung läuft, steht in der Zeile **Wird geprüft**. Die Zustände,
die du siehst, sind **Verifiziert**, **Ausstehend**, **Länger nicht geprüft**,
**Sicherheitschip geändert**, **Fingerabdruck geändert**, **Kein
Sicherheitschip**, **Ohne seinen Sicherheitschip gemeldet**, **Kein
Sicherheitschip, aber einer ist vorgeschrieben**, **Zwei Computer melden sich
als dieses Gerät** und **Widerrufen**.

Das Menü jeder Zeile hat:

- **Jetzt prüfen**: bittet den Computer, seinen Chip sofort erneut
  nachzuweisen. Es sperrt nie einen Computer aus, der schon verifiziert ist.
- **Als verifiziert markieren**: mach das erst, wenn du geprüft hast, dass der
  Computer die Hardware ist, die du erwartest.
- **Neuen Chip akzeptieren**: nach einem Chip-Wechsel, sobald du sicher bist,
  dass es derselbe Computer ist. Er weist den neuen Chip nach, bevor die Zeile
  wieder als verifiziert angezeigt wird.
- **Widerrufen** und **Widerruf aufheben**: einem Computer nicht mehr trauen
  oder ihm später wieder trauen.
- **Diesen Befund entfernen** und **Fingerabdruck kopieren**.

Unter Linux und macOS braucht eine Prüfung HTTPS auf dem Server. Ohne das kann
der Computer nicht antworten, und die Zeile bleibt grau mit einem Hinweis
darauf.

## Ein Chip, der sich geändert hat

Ein geänderter Fingerabdruck erscheint als **Sicherheitschip geändert**. Die
üblichen Ursachen sind ein neues Mainboard, ein zurückgesetzter Chip oder eine
Kopie des Computers. Prüfe, was davon es ist, bevor du handelst: Ist es
derselbe Computer mit neuer Hardware, dann **Neuen Chip akzeptieren**; ist es
eine Kopie, behandle es wie zwei Computer unten.

## Zwei Computer mit einem Chip

Wenn sich zwei Computer als dasselbe Gerät melden, fast immer weil einer vom
anderen geklont wurde, steht in der Zeile **Zwei Computer melden sich als
dieses Gerät**. Einer davon ist eine Kopie.

Öffne die Zeile und wähle **Das ist der echte** beim Computer, dem du traust.
Dieser Computer wird an seinen Chip gebunden und als verifiziert angezeigt,
sobald der Chip sich nachgewiesen hat; die Antworten des anderen Computers
zählen nicht mehr. Die saubere Lösung ist, die Kopie auszuschalten und NeoDesk
dort von Grund auf neu einzurichten. Meldet sich der andere Computer später
wieder, erscheint er hier erneut, und du wählst noch einmal.

## Einen Chip verlangen

Zwei Schalter in einer [Richtlinie](/docs/console/policies) entscheiden, was
die Prüfung einen Computer kostet. Beide sind aus, bis du sie anschaltest, also
schneidet das Einschalten der Prüfung für einen Server niemanden von selbst ab.

- **Sicherheitschip verlangen**: markiert jeden Computer in der Organisation,
  der keinen nachgewiesenen Chip hat, damit du sie findest. Sitzungen zu ihnen
  bleiben für sich erlaubt.
- **Sitzungen zu nicht verifizierten Geräten ablehnen**: Der Server öffnet
  keine Fernsitzung zu einem Computer, der nicht durch seinen Chip verifiziert
  ist, also auch nicht zu Computern ohne Chip. Die Richtlinienseite sagt dir,
  wie viele Computer das blockiert, bevor du sie speicherst.

## Nach einem Neustart oder einem Wechsel

Ein verifizierter Computer weist seinen Chip erneut nach, nachdem er neu
gestartet ist, nachdem der Server neu gestartet ist oder wenn er sich von einer
neuen Adresse meldet. Bis er das getan hat, und nur mit **Sitzungen zu nicht
verifizierten Geräten ablehnen** an, warten Sitzungen zu ihm. Der neue Nachweis
geht schnell: bis zu etwa einer Minute, dann gehen Sitzungen wieder durch.

## Macs

Auf einem Mac ist der Chip die Secure Enclave. Die Prüfung mit ihr ist vorerst
aus, solange wir sie auf echter Hardware zu Ende testen, also werden Macs noch
nicht als verifiziert angezeigt. Windows- und Linux-Computer mit einem TPM
verifizieren wie oben beschrieben.
