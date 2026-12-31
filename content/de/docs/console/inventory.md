---
title: Inventar
description: Hardware und System jedes Geräts mit Inventarbericht, welche Systeme deine Geräte nutzen und welche fast keinen Platz oder Speicher mehr haben.
order: 17
---

**Inventar** unter **Verwalten**, **Überwachung** listet die Hardware, die
Geräte melden. Alle mit **Geräte anzeigen** und **Metriken anzeigen** können
die Seite öffnen und sehen die Geräte, die ihr Gerätezugriff erlaubt.

![Die Seite Inventar: Geräte mit ihrem System und der Auslastung des Arbeitsspeichers, daneben die Betriebssysteme und die Geräte, die fast voll sind](shot:inventory)

## Die Tabelle {#the-table}

Jede Zeile ist ein Gerät, das einen Inventarbericht gesendet hat: Name und ID,
**Betriebssystem**, die **CPU** mit Kernen und Last, der belegte
**Arbeitsspeicher**, die Zahl der **Laufwerke** und die **Letzte Meldung**. Unter
dem Namen des Geräts stehen die ersten drei
[Gerätefelder](/docs/console/device-fields), die du sehen kannst, und wie viele
weitere die Geräteseite hat. Die Suche findet Geräte nach Name, ID, System oder
Prozessor. Gibt es mehr Geräte, als die Seite zeigt, holt **Mehr laden** die
nächsten. **Aktualisieren**
lädt die Liste neu.

Ein Klick auf eine Zeile öffnet den Seitenbereich des Geräts auf dem Tab
**Hardware**, mit dem ganzen Bericht: Laufwerke, Netzwerkadapter und die
installierten Programme, die du durchsuchen kannst. Siehe
[Gerätedetails](/docs/console/device-details#hardware).

Die Berichte kommen von einem Agenten auf dem Gerät, der sie an die Konsole
sendet. Solange noch kein Gerät einen gesendet hat, listet die Seite alle
Geräte, die du sehen kannst, und sagt, dass noch keines seine Hardware
gemeldet hat.

## Die Zusammenfassung {#the-summary}

Neben der Tabelle:

- **Betriebssysteme** zeigt, wie viele Geräte bei ihrem letzten Bericht
  Windows, Linux, macOS oder etwas anderes nutzen, und die häufigsten Systeme.
  Ein Klick auf ein System sucht es in der Tabelle.
- **Fast voll** listet die Geräte, bei denen ein Laufwerk oder der
  Arbeitsspeicher zu mehr als 90 % belegt ist. Ein Klick öffnet den Bericht.

Die Seite [Berichte](/docs/console/activity#reports) hat einen Bericht
**Inventar** mit den Systemen und dem durchschnittlichen Arbeitsspeicher dieser
Geräte.
