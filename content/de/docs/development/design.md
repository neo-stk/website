---
title: Design
description: Wie die Oberflächen von NeoDesk aussehen und klingen: Design-Tokens, Komponenten, Icons, Layout und Dialoge, und die Wörter.
order: 16
---

Diese Seiten sind für alle, die an der Web-Konsole oder an NeoDesk Desktop
arbeiten. Sie beschreiben das Design-System der Konsole so, wie es im Code
steht: in `web-ui/kit/src/lib/styles/tokens.css` und den Komponenten in
`web-ui/kit/src/lib/ui/`. Beides liegt in
[neo-stk/ui](https://github.com/neo-stk/ui), der Oberfläche, die NeoDesk
und NeoPBX teilen und die das Server-Repository als Git-Submodul `web-ui/kit`
lädt. Eine Änderung an einer Komponente oder einem Token kommt zuerst dorthin.
Das Logo, seine Farben und der Ton stehen auf der Seite
[Logo und Marke](/de/brand/).

- [Design-Tokens](/docs/development/design/tokens): Farben, Schrift, Abstände,
  Formen, Bewegung und die Größen der Bedienelemente.
- [Komponenten](/docs/development/design/components): die Bausteine jeder Seite
  und welcher wofür da ist.
- [Icons](/docs/development/design/icons): Material Symbols Outlined, ein Icon
  pro Bedeutung.
- [Layout und Dialoge](/docs/development/design/layout): der Rahmen der Seite,
  Abstände, und wann ein Dialog oder ein Sheet passt.
- [Texte in der Oberfläche](/docs/development/design/writing): die Regeln für
  Beschriftungen und Meldungen, und welche Wörter gelten.

## Regeln für jede Ansicht {#rules-for-every-screen}

- Satzanfang groß, sonst wie im Satz, überall. Keine Beschriftungen in
  Großbuchstaben mit Sperrung.
- Keine Pillen, Badges oder Chips, und keine Karten in Karten. Schlichter Text
  auf dem Hintergrund, Linien zwischen Zeilen.
- Keine Verläufe, keine Unschärfe, kein Leuchten und keine Schatten. Was über
  der Seite schwebt, etwa Menüs und Dialoge, hat eine dünne Linie drumherum.
- Eine Eckengröße, 4 px, für alles, was Ecken hat.
- Eine Hauptaktion pro Ansicht, gefüllt. Jede andere Aktion ist eine
  Textschaltfläche in der Akzentfarbe oder ein Link.
- Ein Feldstil für jedes Eingabefeld, jede Auswahlliste und jedes Suchfeld.
- Beschriftungen, Zeilentitel und Tabellenköpfe sind medium, Titel und
  Abschnittsüberschriften halbfett.
- Festbreitenschrift nur für das, was man kopiert: Befehle, IDs, Adressen.
- Eine Spalte, eine linke Kante.
- Keine nachgebaute Oberfläche und keine Füllbilder. Zeig die Konsole mit
  einem echten Screenshot.
