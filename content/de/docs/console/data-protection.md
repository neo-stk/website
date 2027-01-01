---
title: Datenschutz bei Dateiübertragungen
description: Dateiübertragungen nach Dateityp und Richtung sperren oder protokollieren, die Computer dafür wählen und sehen, welche es anwenden.
order: 14.6
---

**Datenschutz** unter **Verwalten**, **Richtlinien und Sicherheit** legt fest,
welche Dateien in einer NeoDesk-Sitzung auf deine Computer und von ihnen weg
dürfen. Eine Richtlinie blockiert oder protokolliert eine Übertragung, und der
Computer selbst wendet sie an. Ohne Richtlinie geht jede Datei durch wie bisher.

Die Seite zu öffnen und Richtlinien zu ändern braucht die Berechtigung, die
Servereinstellungen zu ändern. Der Tab **Ereignisse** braucht außerdem die
Berechtigung, das Audit-Protokoll einzusehen.

## Eine Richtlinie anlegen {#make-a-policy}

Klicke auf **Richtlinie anlegen** und wähle:

- **Art der Übertragung**: **Dateiübertragung** oder **Dateitypen**. Die Apps
  behandeln beide gleich; es zählen die Regeln weiter unten. **USB-Laufwerke**,
  **Zwischenablage** und **Bildschirmfreigabe** wendet noch keine App an, das sagt
  auch die Seite. USB-Laufwerke sperrst du unter
  [USB und Laufwerke](/docs/console/usb-and-drive-access).
- **Gilt für**: **Alle Geräte** oder **Nur diese Geräte** mit ihren IDs.
- **Aktion**: **Blockieren** oder **Nur protokollieren**.
- **Dateinamen in Ereignisse aufnehmen**: aus, bis du es einschaltest. Ohne das
  zählen die Ereignisse die Dateien nur. Mit ihm nennen sie auch bis zu 20
  Dateien einer Übertragung, für alle, die die Ereignisse lesen dürfen.
- **Aktiv**: Computer bekommen nur aktive Richtlinien.

![Eine Richtlinie, die Programme und Skripte auf dem Weg vom Computer weg blockiert: ihre Art, die Regeln unter Erweiterte Optionen und die Aktion Blockieren](shot:data-protection-sheet)

Ohne Regeln gilt eine Richtlinie für jede Datei in beide Richtungen. Um sie
einzugrenzen, öffne **Erweiterte Optionen** und gib unter **Regeln** eine Liste
an. Diese hier erfasst Programme und Skripte, die den Computer verlassen:

```json
[
  { "key": "file_ext", "value": ".exe, .bat, .ps1" },
  { "key": "direction", "value": "outgoing" }
]
```

- `file_ext`: die Endungen, durch Kommas getrennt. Groß- und Kleinschreibung ist
  egal, und `*` steht für jede Datei.
- `direction`: `outgoing` für Dateien, die den Computer der Richtlinie verlassen,
  `incoming` für Dateien, die auf ihm ankommen. Für beides lässt du es weg.

Passen mehrere Richtlinien auf eine Datei, gewinnt **Blockieren** vor **Nur
protokollieren**. Für eine Ausnahme grenzt du die Richtlinie ein, die blockiert:
mit **Nur diese Geräte** oder mit den Endungen in ihren Regeln. Ältere Richtlinien
können in der Liste noch **Erlauben (ohne Wirkung)** zeigen. Sie haben nie etwas
bewirkt; lösche sie oder wähle eine andere Aktion.

## Was bei einer Übertragung passiert {#what-happens-in-a-transfer}

- **In beiden Rollen.** Die Richtlinie gilt, wenn sich jemand mit dem Computer
  verbindet, und auch, wenn sich die Person am Computer mit einem anderen
  verbindet.
- **Eine einzelne blockierte Datei** geht nicht durch. Die Person liest, dass die
  Datenschutzrichtlinie der Organisation die Datei blockiert.
- **In einem Ordner** bleiben nur die blockierten Dateien zurück, der Rest geht
  durch. Die Ansicht im Browser und NeoDesk Desktop nennen die ausgelassenen
  Dateien.
- **Umbenennen** in der Sitzung zählt auch, eine blockierte Endung lässt sich also
  nicht wegbenennen.
- **Ein Archiv** wird nach seiner eigenen Endung beurteilt. Hineingeschaut wird
  nicht.

Ein Computer holt seine Richtlinien alle fünf Minuten. Solange er den Server
nicht erreicht, und auch nach einem Neustart, behält er die bisherigen. Seine
Ereignisse warten auf dem Computer und werden später gesendet.

## Was eine Richtlinie nicht erfasst {#what-a-policy-doesnt-cover}

Eine Richtlinie gilt für Dateien in einer Dateiübertragung. Das hier geht ohne
sie durch:

- Dateien, die über die Zwischenablage kopiert werden; das schaltest du in der
  [Richtlinie](/docs/console/policies#features-and-allowed-ip-ranges) der
  Organisation beim Kopieren und Einfügen zwischen den Computern ab
- Dateien, die ein Administrator mit [Flottenaufgaben](/docs/console/fleet-tasks)
  verteilt
- was jemand mit anderen Programmen verschickt, etwa mit einem Browser oder
  Mailprogramm

Soll gar keine Dateiübertragung möglich sein, schalte sie in der Richtlinie der
Organisation ab.

## Welche Computer die Richtlinien anwenden {#which-computers-apply-the-policies}

NeoDesk-Apps ab Version 27.1 wenden Richtlinien für Dateien an. Der Tab
**Geräte** zeigt für jeden Computer unter **Anwendung**:

| Anwendung | Was es heißt |
|---|---|
| **Wendet alle an** | Der Computer wendet jede Richtlinie an, die er bekommen hat. |
| **Wendet einige an** | Er lässt etwas aus. **Was fehlt** nennt den Grund. |
| **Wendet keine an** | Die App ist zu alt oder hat sich noch nicht gemeldet, oder der Computer wurde mit [MeshAgent](/docs/console/meshagent) hinzugefügt, der diese Richtlinien nicht kennt. |

Die üblichen Gründe für **Wendet einige an**:

- **Noch nicht unterstützt**: eine Richtlinie für USB-Laufwerke, Zwischenablage
  oder Bildschirmfreigabe.
- **Eine Einstellung eines neueren Servers**: Die App kennt eine Regel der
  Richtlinie nicht. Aktualisiere die App und prüfe, ob die Regel richtig
  geschrieben ist.
- **Im persönlichen Ordner gespeichert**: NeoDesk ist dort nicht installiert,
  deshalb könnte jemand am Computer die Richtlinien entfernen. Ist NeoDesk
  installiert, braucht eine Änderung daran Administratorrechte.

## Ereignisse {#events}

**Ereignisse** zeigt, was Computer blockiert oder protokolliert haben, die
neuesten zuerst, mit Zeit, Computer, Richtlinie, Richtung und Zahl der Dateien.
Jede Übertragung ergibt ein Ereignis, auch ein Ordner mit vielen Dateien.
Dateien, die einfach erlaubt waren, ergeben keines.

Ereignisse werden nach 90 Tagen gelöscht. Löschst du eine Richtlinie, bleiben
ihre Ereignisse.
