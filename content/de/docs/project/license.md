---
title: Lizenz
description: Die NeoDesk-Lizenz AGPL-3.0, Preis und Support, der Markenhinweis und die Drittanbieterhinweise.
order: 1
---

NeoDesk ist freie Software unter der GNU Affero General Public License, Version 3 (AGPL-3.0). Die [LICENSE-Datei](https://github.com/neo-stk/neodesk/blob/main/LICENSE) im Repository enthält den vollständigen Text, [NOTICE.md](https://github.com/neo-stk/neodesk/blob/main/NOTICE.md) die Hinweise, die diese Seite zusammenfasst. Wo sie von dieser Seite abweichen, gelten die Dateien. Keine davon ist eine Rechtsberatung.

NeoDesk ist eine veränderte Version von BetterDesk von UNITRONIX, veröffentlicht unter der AGPL-3.0. UNITRONIX hält das Urheberrecht an BetterDesk, die NeoDesk-Autoren halten es an den Änderungen; NOTICE.md nennt beide. NeoDesk wird von Linus Rath unter [neo-stk/neodesk](https://github.com/neo-stk/neodesk) gepflegt.

## AGPL-3.0 {#agpl-30}

- Du darfst NeoDesk nutzen, ändern und betreiben, für persönliche oder kommerzielle Zwecke.
- Änderst du NeoDesk und betreibst es als Netzwerkdienst, verlangt die AGPL, dass du deine Änderungen den Personen zugänglich machst, die diesen Dienst nutzen.
- Die AGPL-3.0 gilt für das gesamte Projekt im Repository: den Server und seine Konsole (`neodesk-server` und `web-ui`), die CDAP-SDKs (`sdks`), die CDAP-Bridges (`bridges`) und die Werkzeuge.

### Welche Versionen {#which-versions}

Die AGPL-3.0 gilt für alle Commits auf dem Entwicklungs-Branch seit Juni 2026. NOTICE.md nennt v3.4.0 als erstes stabiles Release unter der AGPL-3.0, und die Releases v3.3.x und älter bleiben unter der Apache License 2.0, so wie sie in ihren Release-Artefakten veröffentlicht sind. Das sind Releases des ursprünglichen Projekts, aus der Zeit vor NeoDesk.

Die Releases von NeoDesk selbst in neo-stk/neodesk, von den Release Candidates von 3.6.0 bis zum stabilen 3.6.0 und später, stehen alle unter der AGPL-3.0; siehe [Aktualisieren](/docs/operations/updating#releases-so-far).

Beiträge Dritter, die früher unter anderen Bedingungen übernommen wurden, hat der Maintainer, soweit zutreffend, zurückgezogen und unter der AGPL-3.0 neu erstellt.

## Enterprise-Funktionen und Lizenzschlüssel {#enterprise-features-and-license-keys}

Der gesamte Quellcode von NeoDesk liegt im Repository unter der AGPL-3.0. Das gilt auch für Enterprise-Funktionen: Funktionen, die ein Server nur mit einem Lizenzschlüssel einschaltet. Ihr Code ist öffentlich und steht unter derselben Lizenz wie alles andere, und es gibt keine zweite Ausgabe mit geschlossenem Code.

Lizenzschlüssel verkauft die Firma, die das Projekt betreibt; sie steht im [Impressum](https://neode.sk/de/imprint/). Noch wird kein Schlüssel verkauft, und kein Server kann eine Funktion öffnen, die einen braucht.

Mitwirkende unterschreiben eine [Mitwirkendenvereinbarung (Contributor License Agreement)](https://github.com/neo-stk/cla/blob/main/CLA.md), damit ihre Arbeit auch unter anderen Bedingungen als der AGPL-3.0 lizenziert werden kann; siehe [Lizenzierung von Beiträgen](/docs/development/contributing#contributor-licensing).

## Preis und Support {#price-and-support}

NeoDesk ist kostenlos. Es gibt keine bezahlte Version, und jede Funktion steckt in dem Release, das alle bekommen.

Hilfe bei Fragen und Fehlern gibt es kostenlos auf dem [NeoDesk-Discord](https://discord.gg/nwERSawufr) und in den [Diskussionen auf GitHub](https://github.com/neo-stk/neodesk/discussions). Bezahlten Support und Hilfe bei der Einrichtung gibt es auf Anfrage: Schreib an [support@neode.sk](mailto:support@neode.sk).

## Marke {#trademark}

Die Namen und Logos von NeoDesk fallen nicht unter die AGPL-3.0. Die [Markenrichtlinie](https://github.com/neo-stk/neodesk/blob/main/TRADEMARKS.md) sagt, wofür du sie verwenden darfst: Ein unverändertes offizielles Release behält den Namen, eine veränderte Version braucht einen anderen Namen und ein anderes Logo.

RustDesk stammt von der [Purslane Tech Pte. Ltd.](https://rustdesk.com/terms) NeoDesk ist weder mit RustDesk noch mit Purslane Tech verbunden und wird von ihnen nicht unterstützt. NeoDesk ist ein unabhängiges Projekt, das das RustDesk-Protokoll für die Kompatibilität mit den Clients umsetzt. Den Namen „RustDesk“ verwendet es rein beschreibend.

Der RustDesk-Client ist eigenständige Software unter einer eigenen Lizenz.

## Clean-Room-Hinweis {#clean-room-notice}

NOTICE.md hält fest, dass der NeoDesk-Server (`neodesk-server`) eine unabhängige Clean-Room-Implementierung des Rendezvous- und Relay-Protokolls von RustDesk ist und keinen Code enthält, der vom RustDesk-Projekt abgeleitet ist. Sie hält außerdem fest, dass die Protokolldefinitionen (die `.proto`-Dateien) Nachrichtenformate für die Interoperabilität beschreiben und von keinem urheberrechtlich geschützten Quellcode abgeleitet sind.

## Hinweise zu Drittanbietern {#third-party-notices}

[THIRD_PARTY_NOTICES.md](https://github.com/neo-stk/neodesk/blob/main/THIRD_PARTY_NOTICES.md) im Repository listet das Material von Dritten auf, das mit NeoDesk ausgeliefert wird. Eine laufende Konsole stellt außerdem die Lizenzen des Codes in ihrer Web-App unter `/licenses.txt` bereit, zum Beispiel `https://desk.example.com/licenses.txt`.
