---
title: E-Mail-Einstellungen
description: Den Mailserver der Konsole einrichten und testen, Absender und Fußzeile festlegen und sehen, welche Mails die Konsole wann verschickt.
order: 3
---

**Einstellungen**, **Integrationen und E-Mail**, **E-Mail** richtet den Mailserver ein, über den die Konsole
ihre Mails verschickt: Einladungen, Passwort-Links, Sicherheitshinweise, Alarme,
Hilfeanfragen und die Antworten zu Tickets per E-Mail. Ohne Mailserver verschickt die Konsole keine Mails, und die
Optionen, die eine Mail brauchen, etwa **Per E-Mail senden** bei Einladungen,
erscheinen nicht. Der Tab braucht **Servereinstellungen ändern**, das Konten mit
den Rollen Super-Admin und Serveradministrator standardmäßig haben.
Serveradministratoren können die Einstellungen lesen und eine Testmail schicken;
speichern kann nur ein Super-Admin oder Administrator.

![Der Tab E-Mail mit dem Formular für den Mailserver, dem aktuellen Stand Eingerichtet und daneben, was E-Mails verschickt](shot:settings-email)

## Mailserver {#mail-server}

| Einstellung | Was sie bewirkt |
|---|---|
| **Adresse des Mailservers (SMTP)** | Hostname oder IP-Adresse des Mailservers, ohne Port, zum Beispiel `smtp.example.com`. |
| **Port** | Meist 587 mit STARTTLS oder 465 mit TLS. Anfangs 587. |
| **Von Anfang an verschlüsselte Verbindung (TLS)** | Für Port 465 einschalten. Für Port 587 aus lassen; die Konsole nutzt STARTTLS, wenn der Server es anbietet. |
| **Der Mailserver verlangt eine Anmeldung** | Zeigt **Benutzername** und **Passwort**. Der Benutzername ist oft die vollständige E-Mail-Adresse. Ein gespeichertes Passwort erscheint als Punkte; tippe ein neues, um es zu ändern. |
| **Absenderadresse** | Der Absender, den die Empfänger sehen, als `neodesk@example.com` oder `NeoDesk <neodesk@example.com>`. Viele Mailserver nehmen hier nur ihre eigenen Adressen an. Leer nimmt `neodesk@localhost`. |
| **Warn-E-Mail** | Wer Systemwarnungen bekommt, und Alarme, wenn keine Adresse eines Operators bekannt ist. **Adresse hinzufügen** legt für jede Adresse eine Zeile an. |

**Änderungen speichern** gilt sofort für die nächste Mail. Ein hier
gespeicherter Wert hat Vorrang vor den `SMTP_`-Variablen der env-Datei, die die
Konsole nur nutzt, solange hier kein Mailserver gespeichert ist; siehe
[E-Mail](/docs/operations/configuration#mail).

**Aktueller Stand** neben dem Formular sagt **Eingerichtet** oder "Nicht
eingerichtet. Die Konsole versendet keine E-Mails." **Verbindung testen**
verbindet sich mit dem gespeicherten Mailserver und meldet sich an, ohne eine
Mail zu verschicken; speichere deine Änderungen also vorher. Um eine echte Mail
ankommen zu sehen, nimm **Schick mir diese Mail** unter [Mails](#mails).

**Was E-Mails verschickt** verlinkt die zwei Stellen, die selbst über Mails
entscheiden: Alarmregeln unter [Warnungen und Automatisierung](/docs/console/alerts-and-automation) und die Mails
zu Hilfeanfragen in den [Abrechnungseinstellungen](/docs/console/billing#billing-settings).

## Tickets per E-Mail {#tickets-by-email}

**Tickets per E-Mail** unter dem Mailserver listet die Support-Postfächer, die
der Server per IMAP liest: Eine Mail an so ein Postfach eröffnet ein Ticket,
und eine Antwort wird zum Kommentar. Die Absender bekommen ihre Bestätigung
und die Antworten über den Mailserver oben, mit Absender und Fußzeile von
unten. Diese Mails stehen nicht unter [Mails](#mails). Wie du ein Postfach
hinzufügst und was mit seinen Mails passiert, steht unter
[Tickets per E-Mail](/docs/console/tickets-by-email).

## Absender und Fußzeile {#sender-and-footer}

Diese Felder legen fest, wie die Mails den Absender nennen und wer den Server
betreibt. Leere Felder nehmen Firmenname, E-Mail und Website aus dem
[Branding der Client-App](/docs/console/settings/branding#client-app).

- **Absendername**: der Name im Posteingang. Leer nimmt NeoDesk, oder deinen
  Namen und "via NeoDesk", etwa "Fernhill IT via NeoDesk", wenn der Server einen
  eigenen Namen hat.
- **Organisation**: wer diesen Server betreibt; die Fußzeile sagt es.
- **Support-Adresse**: wo Personen Hilfe bekommen. Antworten auf die Mails gehen
  hierhin, außer bei Einladungen, deren Antworten an die Person gehen, die sie
  geschickt hat.
- **Support-Seite**: eine Webseite, auf der Personen Hilfe bekommen, beginnend
  mit `https://`.

**Absender und Fußzeile speichern** speichert sie; dieser Teil hat seine eigene
Schaltfläche.

## Mails {#mails}

**Mails** zeigt jede Mail, die die Konsole verschickt, mit dem aktuellen Namen,
Logo und den Farben. Wähle eine unter **Mail**, eine **Sprache** und **Hell**
oder **Dunkel**. **Schick mir diese Mail** schickt das Muster an die Adresse
deines eigenen Kontos. Hat es keine, bittet die Konsole dich, eine unter **Dein
Konto** einzutragen.

![Der Abschnitt Mails mit der Mail Einladung für einen Computer auf Englisch, ihrem Betreff und der dargestellten Mail](shot:settings-email-mails)

Eine Mail an ein Konto geht in der Sprache des Kontos raus, sonst in der
Standardsprache der Konsole. Das sind die Mails, und wann die Konsole sie
verschickt:

| Mail | Verschickt, wenn |
|---|---|
| **Einladung für einen Computer** | Jemand eine Einladung aus [Computer hinzufügen](/docs/console/add-a-computer) per Mail schickt. |
| **Link für schnelle Fernhilfe** | Jemand einen [Schnellhilfe](/docs/console/quick-support)-Link mit **Per E-Mail senden** schickt. |
| **Einladung zu einem Konsolenkonto** | Ein Admin einen Benutzer mit **Einladung per E-Mail senden** anlegt; siehe [Benutzer und Rollen](/docs/people/users-and-roles). |
| **Passwort-Link von einem Admin** | Ein Admin einer Person einen Link schickt, mit dem sie ein neues Passwort setzt. |
| **Passwort vergessen** | Jemand auf der Anmeldeseite ein neues Passwort anfordert. Der Link gilt eine Stunde. |
| **Neue E-Mail-Adresse bestätigen** | Sich die Adresse eines Kontos ändert. Die Mail geht an die neue Adresse, deren Link sie innerhalb von 24 Stunden bestätigt. |
| **E-Mail-Adresse wird geändert** | Dieselbe Änderung; dieser Hinweis geht an die alte Adresse. |
| **Konto endet bald** | Ein Konto eine Woche vor seinem Enddatum steht. Die Mail geht an die Admins, die das Konto ändern dürfen. |
| **Geplanter Bericht** | Der [Zeitplan eines gespeicherten Berichts](/docs/console/reports#mail-a-report-on-a-schedule) fällig ist oder jemand dort **Jetzt senden** klickt. Der Bericht hängt als CSV-Datei an. |
| **Konto ungenutzt** | Ein Konto deaktiviert wird, weil es sich nicht anmeldet, nach der Regel für inaktive Konten unter **Anmeldung**. Die Mail geht an das Konto. |
| **Anmeldung mit neuem Browser** | Sich ein Konto mit einem Browser anmeldet, den es noch nicht benutzt hat. |
| **Passwort geändert** | Sich das Passwort eines Kontos ändert. |
| **Zwei-Faktor-Anmeldung geändert** | Die Zwei-Faktor-Anmeldung ein- oder ausgeschaltet oder zurückgesetzt wird, oder Wiederherstellungscodes aufgebraucht oder erneuert werden. |
| **E-Mail-Adresse geändert** | Die Adresse eines Kontos geändert oder entfernt wurde. Die Mail geht an die alte Adresse. |
| **Admin hat die Konsole mit einem Konto angesehen** | Ein Admin **Anmelden als…** für ein Konto nutzt. Die Mail sagt, wer wann und warum geschaut hat. |
| **Jemand wartet im Chat** | Eine Person an einem Computer im [Chat](/docs/console/chat#mail-when-someone-waits) auf eine Antwort wartet. |
| **Alarm** | Eine Alarmregel, die Mails schickt, auslöst. |
| **Hilfeanfrage** | Ein Gerät [um Hilfe bittet](/docs/console/help-requests), nach den [Abrechnungseinstellungen](/docs/console/billing#billing-settings). |
| **Testmail** | Nur über **Schick mir diese Mail** hier. |

Die Sicherheitshinweise (neuer Browser, Passwort, Zwei-Faktor-Anmeldung,
E-Mail-Adresse) und die Mail zu **Anmelden als…** haben je einen Schalter unter
**Einstellungen**, **Anmeldung**; alle sind anfangs eingeschaltet. Ein Konto
ohne E-Mail-Adresse bekommt keine dieser Mails.

## Vom Empfänger abbestellt {#turned-off-by-the-reader}

Die Mails zu Chat, Alarmen und Hilfeanfragen haben einen Link, der diese Art
Mail für die Adresse abschaltet. **Vom Empfänger abbestellt** listet die
Adressen, die ihn benutzt haben; sie bekommen keine Mail dieser Art mehr, bis du
auf **Wieder einschalten** klickst.
