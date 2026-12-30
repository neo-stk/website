---
title: Vom entfernten Computer drucken
description: Ein Dokument vom gesteuerten Computer auf dem Drucker neben dir drucken, den NeoDesk-Drucker unter Windows einrichten und wissen, wer ihn nutzen kann.
order: 9.7
---

In einer Sitzung mit einem Windows-Computer kannst du ein Dokument, das dort
liegt, auf dem Drucker neben dir drucken. Das geht aus jedem Programm auf dem
Computer: Es druckt auf **NeoDesk Desktop Printer**, oder auf **NeoDesk
Companion Printer**, wo der Companion installiert ist.

Auf deiner Seite braucht es dafür ebenfalls NeoDesk Desktop unter Windows. Der
Browser und die Apps für macOS und Linux drucken nicht.

## Den Drucker einrichten {#set-up-the-printer}

Der Drucker gehört auf den Computer, der gesteuert wird, nicht auf deinen.

- **Beim Installieren:** Schalte **NeoDesk-Drucker installieren** ein.
- **Später:** Öffne dort **Einstellungen**, **Erweitert**, **Drucken** und wähle
  **Drucker NeoDesk Desktop installieren**.
- **Auf vielen Computern:** Gib der MSI `INSTALLPRINTER=1` mit, oder der exe
  `--silent-install printer=1`.

Er nutzt einen Druckertreiber, den Windows mitbringt, auf x64 und arm64.

## Drucken {#print}

1. Verbinde dich mit dem Computer.
2. Drucke dort wie gewohnt und wähle den NeoDesk-Drucker.
3. Deine NeoDesk-App fragt, welchen deiner Drucker sie nehmen soll. Unter
   **Einstellungen**, **Erweitert**, **Drucken** kannst du einen Drucker fest
   auswählen oder das Drucken abschalten.

Der Drucker kennt die üblichen Papierformate. Wo das Windows-Feature **Microsoft
Print to PDF** abgeschaltet ist, kennt er nur A4 und Letter.

## Wann der Drucker da ist {#when-the-printer-is-there}

Wer am Computer angemeldet ist, sieht den Drucker nur, solange jemand verbunden
ist, der drucken kann. Sonst steht er nicht in der Liste, und kein Dokument
bleibt in einer Warteschlange liegen. Ist ein Dokument noch unterwegs, wenn die
Verbindung endet, wird es entfernt, und der Computer sagt es. Das gilt auch für
eines, das zu groß ist, über 256 MB.

Sind mehrere Personen gleichzeitig verbunden, bekommt die Seiten, wer dort
zuletzt Maus oder Tastatur benutzt hat, oder wer sich zuletzt verbunden hat,
wenn das noch niemand getan hat.

## Wer drucken darf {#who-can-print}

- Die Richtlinie **Drucken auf dem Drucker des Bedieners erlauben** und die
  Einstellung **Auf dem Drucker des anderen Computers drucken** am Computer schalten es ab. Der
  Drucker verschwindet dann, auch mitten in einer Sitzung.
- Ein Dokument geht nur in die Sitzung der Person, die es gedruckt hat. Andere
  Konten auf dem Computer sehen weder den Drucker noch seine Dokumente.
- Administratoren des Computers können die Dokumente in der Warteschlange
  öffnen, wie bei jedem Windows-Drucker.
