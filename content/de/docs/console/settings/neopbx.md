---
title: NeoPBX
description: NeoDesk mit einer NeoPBX-Telefonanlage verbinden, Personen von ihrer Seite aus anrufen und sehen, wer anruft, samt Computern.
order: 8
---

[NeoPBX](https://neopbx.org) ist eine Telefonanlage, die du selbst betreibst.
Ist NeoDesk mit ihr verbunden, rufst du Personen mit deinem eigenen Telefon an
und siehst, wer anruft, während dein Telefon klingelt. Für jeden Computer der
Person gibt es dabei einen Knopf **Verbinden**. Keins der beiden Produkte
braucht das andere.

Die Verbindung findest du unter **Einstellungen**, **E-Mail und
Benachrichtigungen**, **Benachrichtigungskanäle**, im Abschnitt **NeoPBX**. Du
brauchst dafür **Servereinstellungen ändern**.

## Die Verbindung einrichten {#set-up-the-link}

1. Erstelle in NeoPBX ein API-Token mit diesen Berechtigungen, in den
   Abteilungen der Personen, die die Verbindung nutzen:

   | Berechtigung | Wofür die Verbindung sie braucht |
   |---|---|
   | `extension.view`, `account.view` | Findet die Nebenstelle einer Person |
   | `call.control` | Startet Anrufe |
   | `call.view`, `device.view` | Zeigt eingehende Anrufe an den Telefonen, die klingeln |
   | `queue.view` | Zeigt die Anrufe einer Warteschlange |

2. Klicke in NeoDesk im Abschnitt **NeoPBX** auf **Ändern**. Trage die
   **Adresse** der NeoPBX-Konsole und das Token ein und setze den Haken bei
   **Die Verbindung ist an**.
3. Wähle unter **Nebenstellen** bei **Konto hinzufügen** ein Konto und trage
   seine Nebenstelle ein. Wiederhole das für alle, die die Verbindung nutzen.
4. Klicke auf **Speichern** und danach auf **Testen**.

Um eine Nebenstelle zu entfernen, leere ihr Feld und speichere.

**Nebenstellen über die E-Mail-Adresse finden** gibt einem Konto ohne
Nebenstelle die des NeoPBX-Kontos mit derselben Adresse. Wer die Adresse eines
Kontos setzen darf, bestimmt dann, wessen Nebenstelle es bekommt, und dein
Identitätsanbieter auch. Lass es aus, wenn du nicht allen davon vertraust.

## Jemanden anrufen {#call-someone}

Öffne **Personen** und klicke auf die Person. Auf ihrer Seite steht die
Telefonnummer und daneben **Anrufen**. Zuerst klingelt dein eigenes Telefon.
Nimm ab, dann ruft NeoPBX die Nummer an.

**Anrufen** steht dort, wenn die Verbindung an ist und du eine Nebenstelle
hast. Um eine Nummer einzutragen oder zu ändern, klicke auf der Seite auf
**Profil bearbeiten**.

## Eingehende Anrufe {#incoming-calls}

Während dein Telefon klingelt, zeigt ein Hinweis in der Konsole, wer anruft.
Das gilt auch für Anrufe, die über eine Rufgruppe, ein Sprachmenü, einen
Anrufablauf oder eine Warteschlange zu dir kommen. Gehört die Nummer zu einer
Person mit einem Konto hier, stehen ihre Computer dabei. Dafür brauchst du die
Berechtigungen, Konten und Geräte zu sehen.

## Anrufer in NeoPBX anzeigen {#show-callers-in-neopbx}

NeoPBX kann Anrufer auch hier nachschlagen. Erstelle ein
[API-Token](/docs/command-line/api-tokens), das nur lesen darf, für ein Konto,
das Konten und Geräte sehen darf. Öffne in NeoPBX die **Lookup-Anbieter**, füge
einen Anbieter mit der Vorlage NeoDesk hinzu und trage die Adresse dieser
Konsole und das Token ein.
