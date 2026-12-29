---
title: Kapazitätstest
description: Messen, wie viele Verbindungen der Server verkraftet, bis CPU, Speicher oder Datenträger 80 % erreichen, und das Ergebnis auf der Anmeldeseite zeigen.
order: 12
---

Der Kapazitätstest ist ein Lasttest. Er öffnet simulierte Verbindungen zum ID-Server und zum Relay des Servers, bis CPU, Speicher oder Datenträger des Rechners 80 % erreichen, und gibt dem Server nach der Zahl der verkrafteten Verbindungen eine Stufe. Öffne **Einstellungen**, **Sicherungen und Updates**, **Kapazitätstest**. Du brauchst die Berechtigung **Kapazitätstests ausführen**, die Konten mit der Rolle Super-Admin, Administrator und Serveradministrator von Haus aus haben.

![Die Seite Kapazitätstest vor dem ersten Test, mit der Warnung, Kapazitätstest starten und den Stufen](shot:capacity-test)

## Den Test ausführen {#run-the-test}

Der Test belastet den Produktivserver bis zu 10 Minuten lang, und Geräte verbinden sich währenddessen eventuell langsamer. Führe ihn aus, wenn wenige Leute den Server nutzen.

1. Klicke auf **Kapazitätstest starten** und bestätige.
2. Die Seite verfolgt den Test: Sie misst den Server im Ruhezustand, prüft, ob der Test verbinden kann, dann „40 Verbindungen werden getestet…“ und so weiter, mit der steigenden Last.
3. **Test abbrechen** beendet ihn vorzeitig. Das Ergebnis des vorigen Tests bleibt.

Der Test misst den Rechner zuerst 10 Sekunden lang im Ruhezustand. Dann fügt er alle 5 Sekunden 5 Verbindungen zum ID-Server und 3 Relay-Sitzungen hinzu, jede ein Paar von Verbindungen, bis CPU, Speicher oder Datenträger 80 % erreichen, 500 Verbindungen offen sind, mehr als 5 % davon fehlschlagen oder 10 Minuten um sind. Ein Datenträger, der schon im Ruhezustand zu 75 % voll ist, zählt nicht. Der Test verbindet sich über die WebSocket-Ports von ID-Server und Relay, 21118 und 21119, wenn du sie nicht verlegt hast (siehe [Ports und Firewall](/docs/operations/ports)). Erreicht er sie nicht, schätzt er das Ergebnis aus CPU und Speicher im Ruhezustand, und das Ergebnis sagt das.

Nutzen die WebSocket-Ports TLS wie bei der Standardinstallation unter Linux und Windows, setze `WS_USE_TLS=true` und starte den Server neu. Verwende einen Hostnamen und ein Zertifikat, die der Test prüfen kann. Nur `true` schaltet auf `wss` um, unabhängig von der Großschreibung. Bei `1` nutzt der Test weiter `ws` und liefert eventuell nur eine Schätzung.

## Das Ergebnis {#the-result}

**Letztes Ergebnis** zeigt, wann der Test lief, die Zahl der Verbindungen, aufgeteilt in Verbindungen zum ID-Server und Relay-Sitzungen, die Stufe und CPU, Speicher und Datenträger am Ende. Unter Docker können CPU und Speicher die Grenzen des Containers statt die des Rechners sein. **Bericht herunterladen (JSON)** speichert jeden Schritt des Tests.

| Stufe | Verbindungen | Ein Rechner etwa dieser Größe |
| --- | --- | --- |
| Bronze | 1 bis 25 | Ein kleiner virtueller Server mit 1 bis 2 vCPU und 2 bis 4 GB RAM |
| Eisen | 26 bis 75 | 2 bis 4 vCPU und 4 bis 8 GB RAM |
| Platin | 76 bis 200 | 4 bis 8 vCPU und 8 bis 16 GB RAM |
| Titan | 201 bis 400 | 8 oder mehr vCPU und 16 bis 32 GB RAM |
| Obsidian | 401 oder mehr | Eigene Hardware mit 16 oder mehr vCPU, mindestens 32 GB RAM und NVMe-Speicher |

Der Test misst den Rechner, auf dem die Konsole läuft, mit Konsole und Server darauf, und zwar von diesem Rechner aus. Deine Internetverbindung misst er nicht.

## Das Abzeichen auf der Anmeldeseite {#the-badge-on-the-sign-in-page}

Nach einem Test mit Ergebnis zeigt die Anmeldeseite ein kleines Abzeichen mit dem Namen der Konsole und der Stufe. Dasselbe kann jeder unter `/api/public/server-attestation` lesen.

**Abzeichen auf der Anmeldeseite** am Ende der Seite ändert, was es sagt: **Tooltip** ist der Text, der erscheint, wenn jemand auf das Abzeichen zeigt, und die fünf Namensfelder benennen die Stufen um. Lass ein Feld leer für den Standard. **Badge-Einstellungen speichern** übernimmt die Änderung sofort auf die Anmeldeseite.

Die [Befehlszeile](/docs/command-line/reference/attestation) kann dasselbe mit den Befehlen unter neodesk attestation.
