---
title: Sicherheitsmodell
description: Wem der Server vertraut und wie der Code jede Grenze schützt: Geräteidentität, Verschlüsselung, Konten, Tokens, gespeicherte Geheimnisse und offene Lücken.
order: 11
---

Diese Seite beschreibt das Sicherheitsdesign so, wie der Code es umsetzt, für alle, die es prüfen oder ändern. Die Einstellungen, die ein Betreiber einschaltet, stehen unter [Härtung](/docs/operations/security). Wo du eine Schwachstelle meldest, steht in der [Sicherheitsrichtlinie](https://github.com/neo-stk/.github/blob/main/SECURITY.md) des Projekts.

## Vertrauensgrenzen {#trust-boundaries}

| Grenze | Wer sie überschreitet | Was sie schützt |
|---|---|---|
| Internet zum ID-Server und Relay (21115 bis 21119) | RustDesk-Clients | Geräteidentität, der Schlüsselaustausch über TCP, optionales TLS, die Registrierung, die Prüfung, wer eine Sitzung starten darf, Rate Limits |
| Internet zur Client-API (21121, und 21114 für Clients ohne API-Server-Einstellung) und Skripte zur API (21114, in Docker 21121) | RustDesk-Clients, Skripte | Anmelde-Tokens, API-Schlüssel in einem Header, Geräte-Tokens, Rate Limits. Der API-Port gibt anderen Rechnern nur die Client-API; die ganze API bekommen dieser Rechner und die Adressen in `API_ALLOW_FROM` |
| Browser zur Konsole (3375 oder 5443) | Menschen | Das Sitzungs-Cookie, der CSRF-Token, Rollen und Berechtigungen, TLS von der Konsole oder einem Reverse Proxy |
| Einladungs- und Schnellhilfe-Links der Konsole | Jeder mit einem Link, NeoDesk Desktop oder NeoDesk Companion | Ein Code, der für begrenzte Zeit und begrenzt oft gilt, ein Rate Limit pro Adresse, siehe [Beitritts- und Support-Codes](#join-and-support-codes) |
| Konsole zum API-Server | Die Konsole | Nichts geht über ein Netzwerk: Die Konsole ruft den Handler des API-Servers im selben Prozess auf, unter dem API-Schlüssel der Konsole |
| Konsole zum ID-Server und Relay | Remote Desktop im Browser | Ein Nachweis, den nur dieser Prozess erbringen kann, siehe [Die Brücke für den Browser](#the-browsers-bridge) |
| Client zu Client | Die Remote-Sitzung | Von den beiden Clients Ende-zu-Ende verschlüsselt; das Relay kopiert nur Bytes |
| Geräte zum CDAP-Gateway (21122) | CDAP-Agents und Bridges | Das Passwort eines Kontos, ein API-Schlüssel oder ein Geräte-Token, optionales TLS, siehe [CDAP-Geräte](/docs/console/cdap#how-a-device-signs-in) |
| Agents zur MeshCentral-Schicht | MeshAgent | Das Agent-Zertifikat und die Prüfung des Web-Zertifikats, siehe [MeshAgent-Geräte](/docs/console/meshagent#certificates) |

## Geräteidentität {#device-identity}

Beim ersten Start erzeugt der Server ein Ed25519-Schlüsselpaar: `id_ed25519` enthält den privaten Schlüssel in Base64 und wird mit dem Modus 0600 geschrieben, `id_ed25519.pub` enthält den öffentlichen Schlüssel. Die Clients bekommen den öffentlichen Schlüssel als Wert **Schlüssel** und prüfen damit, dass sie mit diesem Server sprechen.

- Bittet ein Client um eine Verbindung zu einem Gerät, signiert der Server das Paar aus ID und öffentlichem Schlüssel dieses Geräts (die Nachricht `IdPk`) mit seinem Schlüssel. Der Client prüft die Signatur mit dem öffentlichen Schlüssel des Servers und weiß so, dass der Schlüssel des Geräts von diesem Server kommt.
- Eine Geräte-ID ist an die UUID und den öffentlichen Schlüssel gebunden, mit denen sie sich zuerst registriert hat, im Speicher und in der Datenbank. Eine Registrierung mit einer anderen UUID wird mit `UUID_MISMATCH` abgelehnt, eine mit einem anderen Schlüssel mit `NOT_SUPPORT`. So kann keine andere Installation eine ID übernehmen.
- Der Beitrittsmodus entscheidet, ob eine neue ID überhaupt aufgenommen wird; siehe [Warten auf Beitritt](/docs/console/enrollment#enrollment-modes). Ein gesperrtes oder gelöschtes Gerät kann sich nicht registrieren, und weder diese Geräte noch ein Gerät, das auf Freigabe wartet, können eine Sitzung starten.

## Die Verbindung zum ID-Server {#the-id-server-connection}

Über TCP beginnt der ID-Server mit einem Schlüsselaustausch, den RustDesk-Clients ab 1.2 verstehen:

1. Der Server erzeugt einen Curve25519-Schlüssel nur für diese Verbindung und schickt ihn, signiert mit seinem langlebigen Ed25519-Schlüssel (96 Byte: die Signatur und der Schlüssel).
2. Der Client prüft die Signatur, verschlüsselt einen frischen symmetrischen Schlüssel mit NaCl box an den Schlüssel des Servers und schickt ihn zusammen mit seinem eigenen öffentlichen Schlüssel.
3. Ab dann ist jede Nachricht mit NaCl secretbox (XSalsa20 und Poly1305) verschlüsselt. Die Nonce ist ein Zähler, der pro Nachricht um eins steigt.

Mit Schlüsselaustausch Version 1, den der Server anbietet und NeoDesk Desktop ab 1.6.0-rc.4, NeoDesk Companion ab 0.0.18 und RustDesk-Clients ab 1.5.0 wählen, hat jede Richtung einen eigenen Schlüssel, abgeleitet aus dem symmetrischen Schlüssel und beiden Verbindungsschlüsseln mit BLAKE2b mit Schlüssel (keyed BLAKE2b). So wird kein Paar aus Schlüssel und Nonce in beide Richtungen benutzt. Der Server signiert die Version, die er anbietet, also kann niemand dazwischen einen Client auf das alte Verfahren herunterhandeln. Ein Client, der Version 0 wählt, bekommt wie bisher einen Schlüssel für beide Richtungen. **Ältester Schlüsselaustausch** unter **Einstellungen**, **Gerätestandards**, **Beitrittsregeln** weist Clients unter einer Version ab; siehe [Warten auf Beitritt](/docs/console/enrollment).

Schlüsselaustausch Version 2 verbindet X25519 mit ML-KEM-768 (FIPS 203) wie in X-Wing, also bleibt eine aufgezeichnete Verbindung geschlossen, solange nicht beide gebrochen sind. Der Server legt einen ML-KEM-Schlüssel nur für diese Verbindung in die Parameter, die er signiert; ein Client, der ihn kennt, antwortet mit einem Chiffrat und mit nichts aus Version 1. Die Signaturen sind weiter Ed25519: Sie schützen eine Verbindung, während sie aufgebaut wird, und daran ändert ein späterer Quantencomputer nichts. NeoDesks eigene Apps und der Browser haben Version 2, RustDesk nicht. Die genauen Bytes stehen in [`docs/hybrid-encryption.md`](https://github.com/neo-stk/neodesk/blob/main/docs/hybrid-encryption.md).

Weil der Curve25519-Schlüssel zur Verbindung gehört, öffnet ein geleaktes `id_ed25519` keine aufgezeichneten Verbindungen. Ein Client, der zuerst etwas anderes als den Schlüsselaustausch schickt, wird ohne Verschlüsselung bedient. Nachrichten über UDP werden nie verschlüsselt.

### TLS {#tls}

Mit `TLS_SIGNAL=Y` und `TLS_RELAY=Y` und einem Zertifikat in `TLS_CERT` und `TLS_KEY` nehmen die TCP-Ports auch TLS an. Eine TLS-Verbindung beginnt mit dem Byte `0x16`, mit dem keine RustDesk-Nachricht beginnt, deshalb bedient ein Port beide Arten; die WebSocket-Ports nehmen dann nur noch TLS an. Jeder TLS-Listener im Server und in der Konsole verlangt TLS 1.2 oder neuer. Über TLS 1.2 bieten der HTTPS-Listener der Konsole und der Listener der Client-API nur die ECDHE-Suiten an (AES-GCM, ChaCha20-Poly1305 und AES-CBC mit SHA-1), keinen RSA-Schlüsselaustausch und keine CBC-SHA256-Suiten, deshalb können sich sehr alte Clients wie altes Java oder Windows XP nicht verbinden.

### WebSocket-Origins {#websocket-origins}

Die WebSockets des ID-Servers und des Relays akzeptieren die Origins in `WS_ALLOWED_ORIGINS`. Ohne diese Einstellung akzeptieren sie einen Browser nur von `localhost`, `127.0.0.1` oder `::1`, außerdem jeden Client, der kein `Origin` schickt, so wie native RustDesk-Clients.

## Sitzungen zwischen Geräten {#sessions-between-devices}

- **Wer eine starten darf.** Für jede Verbindungsanfrage ermittelt der ID-Server, welches registrierte Gerät fragt, oder er lehnt ab. Die Reihenfolge der Prüfungen steht unter [Wer eine Sitzung starten darf](/docs/development/rustdesk-compatibility#who-may-start-a-session).
- **Das Relay.** Der ID-Server hält die UUID jeder Relay-Sitzung, die er autorisiert, zusammen mit den beiden Geräten fest, bevor eines davon das Relay erreicht. Das Relay führt nur diese UUIDs zusammen, jede einmal; eine benutzte UUID kann erst nach ihrem Ablauf wieder autorisiert werden. Diese Tickets liegen nur im Speicher des Prozesses, deshalb können ID-Server und Relay nicht getrennt laufen. Nach dem Zusammenführen kopiert das Relay Bytes zwischen den beiden Enden, ohne sie zu lesen, und schließt ein Paar, das 30 Sekunden lang still ist.
- **Die Sitzung.** Die beiden Clients verschlüsseln die Sitzung untereinander; das Relay hat keinen Schlüssel dafür. Mit Schlüsselaustausch Version 1 oder 2 auf beiden Seiten hat jede Richtung ihren eigenen Schlüssel, wie bei der Verbindung zum ID-Server. Zwei NeoDesk-Apps, oder der Browser und eine NeoDesk-App, nutzen Version 2.
- **Die Identität des Geräts.** Die steuernde App prüft die ID und den Schlüssel des Geräts, die der Server signiert hat. Ist ein Server-Schlüssel eingetragen und scheitert diese Prüfung, beendet NeoDesk Desktop die Verbindung, statt ohne Verschlüsselung weiterzumachen. Ein normales RustDesk-Gerät, dessen neuen Schlüssel sein Server noch nicht übernommen hat, bekommt einen abgewiesenen Versuch: Es registriert seinen Schlüssel neu, und der nächste Versuch ist verschlüsselt.
- **Keine unverschlüsselten Sitzungen.** Eine installierte NeoDesk-App (NeoDesk Desktop ab 1.6.0-rc.4, NeoDesk Companion ab 0.0.18) weist jede Verbindung ab, die sich nicht verschlüsseln lässt, und sagt der steuernden Seite, warum. Dazu gehört der direkte Zugriff über die IP-Adresse, der nie verschlüsselt ist; er erreicht eine installierte App also nicht. Eine NeoDesk-App, die ohne Installation läuft, nimmt eine solche Verbindung weiter an, nachdem NeoDesk Desktop die bedienende Person gefragt hat.
- **NeoDesk Viewer**, der im Browser läuft. Er drückt auf dem Gerät nie von sich aus Strg+C, und Dateien kommen nur dann vom Gerät, wenn der Operator sie dorthin kopiert.

### Die Brücke für den Browser {#the-browsers-bridge}

Remote Desktop im Browser erreicht den ID-Server über die Konsole, die im selben Prozess eine TCP-Verbindung zum ID-Server öffnet. Ihr erster Frame ist ein Nachweis: ein Geheimnis aus 32 Byte, das der Server beim Start erzeugt und nur im Speicher hält, plus die ID des angemeldeten Kontos. Eine Verbindung, die mit dem Nachweis beginnt und von einer Adresse in `PANEL_SIGNAL_PROXY_CIDRS` kommt (standardmäßig Loopback), darf Sitzungen ohne registriertes Gerät starten. Die Konsole hat nämlich das Konto oder den Gast-Link schon geprüft, als der Browser den WebSocket geöffnet hat, und sie prüft jedes Gerät, das der Browser anfragt. Eine Verbindung von einer Loopback-Adresse ohne den Nachweis wird wie jeder andere Client behandelt.

## Konten und Anmeldung {#accounts-and-sign-in}

### Passwörter {#passwords}

Neue Passwort-Hashes sind PBKDF2 mit HMAC-SHA256, 600.000 Iterationen, einem zufälligen Salt aus 16 Byte und einem Ergebnis aus 32 Byte, gespeichert als `pbkdf2-sha256$<iterations>$<salt>$<hash>`. Der API-Server und die Konsole erzeugen sie auf dieselbe Weise, ebenso der Befehl `reset-password`. bcrypt-Hashes und eine ältere PBKDF2-Form aus früheren Versionen lassen sich weiterhin prüfen. Eine Anmeldung über den API-Server ersetzt einen solchen Hash durch einen neuen; die Konsole prüft jede Form und ersetzt keine. Ein neues Passwort muss 8 bis 128 Zeichen haben, und der Server prüft das auf jedem Weg, der eins setzt.

Die Passwörter der Richtlinie für unbeaufsichtigten Zugriff eines Geräts sind bcrypt-Hashes.

### Zwei-Faktor-Codes {#two-factor-codes}

Die Codes folgen RFC 6238: HMAC-SHA1, 6 Ziffern, Schritte von 30 Sekunden, mit einem Geheimnis aus 20 Byte. Die Konsole akzeptiert nur den Code des aktuellen Schritts und lehnt einen Code aus einem Schritt ab, mit dem sich das Konto schon angemeldet hat. Der API-Server, über den sich RustDesk-Clients anmelden, akzeptiert auch die Codes des Schritts davor und danach. Die 8 Wiederherstellungscodes werden einmal angezeigt und als bcrypt-Hashes gespeichert, und jeder funktioniert einmal.

### Vertrauenswürdige Geräte {#trusted-devices}

Bei einer Verbindung, die nach einem Zwei-Faktor-Code fragt, kann die anrufende Seite **Diesem Computer vertrauen** anhaken. Der Computer behält dann einen Schlüssel für sie und lässt eine spätere Verbindung von ihr den Code überspringen: Die anrufende Seite signiert diese Sitzung mit dem Schlüssel, und die Signatur gilt nur für die eine Sitzung, ein mitgeschnittener Login ist auf einer anderen also wertlos. Die Funktion ist aus, bis **Vertrauenswürdige Computer** eingeschaltet wird, und sowohl die steuernde als auch die gesteuerte App brauchen 1.7.1 oder neuer. Ein mit einer früheren Version eingerichtetes Vertrauen wird nicht übernommen und muss nach dem Update einmal neu eingerichtet werden.

Ein Vertrauen gehört der Person, die es gegeben hat. Unter Linux und macOS behält die angemeldete Person ihre eigene Liste, zwei Personen an einem Computer werden also beim ersten Verbinden jeweils nach dem Code gefragt, und das Vertrauen der einen zählt in der Sitzung der anderen nicht; am Anmeldefenster, wo niemand angemeldet ist, wird immer nach dem Code gefragt. Den Computer unter **Vertrauenswürdige Computer verwalten** zu entfernen oder ihn auf der anderen Seite zu vergessen beendet das Vertrauen, ebenso ein geändertes dauerhaftes Passwort, das alle auf einmal beendet.

NeoDesk Headless hat keine angemeldete Person, bietet und zählt ein Vertrauen also wie Windows; ein geändertes dauerhaftes Passwort beendet dort alle.

### Passkeys {#passkeys}

Passkeys und Sicherheitsschlüssel sind WebAuthn-Anmeldedaten, die mit der Bibliothek [go-webauthn](https://github.com/go-webauthn/webauthn) geprüft werden. Die Konsole speichert zu jedem den öffentlichen Schlüssel, den Signaturzähler und die Flags; der private Schlüssel verlässt den Authenticator nie. Jede Zeremonie besteht aus zwei Anfragen: Die Konsole gibt eine Challenge aus 32 Zufallsbytes aus und hält sie in der Sitzung fest, zusammen damit, wofür sie gilt (Passkey hinzufügen, anmelden, zweiter Schritt, Aktion bestätigen), für welches Konto und unter welcher Adresse der Seite; die Antwort des Browsers wird einmal dagegen geprüft, und die Challenge verfällt, wie auch immer das ausgeht. Eine Zeremonie läuft nach fünf Minuten ab.

- **Wiederholung.** Eine Antwort signiert die Challenge ihrer eigenen Zeremonie. Eine mitgeschnittene Antwort, die erneut geschickt wird, findet keine oder eine andere Challenge und wird abgelehnt. Ein Signaturzähler, der zurückgeht, zeigt, dass die Anmeldedaten kopiert wurden; die Antwort wird abgelehnt. Synchronisierte Passkeys halten den Zähler bei 0, die Prüfung greift also bei Sicherheitsschlüsseln und anderen Authenticatoren, die zählen.
- **Herkunft und Relying Party.** Der Browser schreibt die Herkunft der Seite in das, was der Authenticator signiert, und die Konsole nimmt nur die Herkunft der Seite an, die gefragt hat, unter dem Hostnamen, an den die Passkeys gebunden sind: die Adresse der Konsole, wenn eine gesetzt ist (**Konsolenadresse**, `PANEL_PUBLIC_URL`, `PUBLIC_URL`), sonst der Host der Seite. Der Hash dieses Hostnamens muss in den Daten des Authenticators stimmen, und jede gespeicherte Anmeldung merkt sich den Hostnamen, für den sie erstellt wurde. Eine Phishing-Seite unter einer anderen Adresse bekommt vom Browser keine Antwort für diese Konsole, und eine Antwort für eine andere Seite lässt sich hier nicht prüfen. Eine Antwort aus der Konsole im Frame einer anderen Seite wird abgelehnt. Passkeys brauchen HTTPS und einen Hostnamen; unter einer IP-Adresse oder über einfaches HTTP außerhalb von `localhost` bietet die Konsole keine an.
- **Prüfung der Person.** Die Anmeldung ohne Passwort verlangt, dass der Authenticator die Person prüft (PIN, Fingerabdruck, Gesicht). Als zweiter Faktor nach dem Passwort reicht eine Berührung.
- **Konten.** Eine Anmeldung ohne Benutzernamen findet das Konto über ein zufälliges 32-Byte-Benutzerkennzeichen, das die Konsole ihm gegeben hat, nie über seine Datenbank-ID, und die Anmeldedaten müssen zu diesem Konto gehören. Ein zweiter Schritt oder eine Bestätigung nimmt nur die Anmeldedaten des eigenen Kontos an. Eine Anmeldung mit Passkey wird für ein deaktiviertes Konto, ein Konto nach seinem Enddatum und während einer Sperre abgelehnt, wie eine Anmeldung mit Passwort.
- **Bestätigungen.** Wo eine angemeldete Person eine Aktion mit einem zweiten Faktor bestätigt, ergibt eine Passkey-Antwort einen Nachweis aus 32 Zufallsbytes, den der Schlüssel-Wert-Speicher des Clusters zwei Minuten lang an das Konto gebunden aufbewahrt. Er geht dorthin, wo sonst der Code der Authenticator-App hingeht, und wird bei der ersten Nutzung verbraucht.
- **Hinzufügen.** Einen Passkey hinzuzufügen verlangt das Passwort des Kontos oder, bei einem Konto ohne Passwort, eine Anmeldung in den letzten zehn Minuten, damit ein gestohlenes Sitzungscookie allein keinen dauerhaften Zugang anlegen kann. Die Person bekommt eine Mail, wenn ein Passkey hinzugefügt oder entfernt wird. Die Passwortanmeldung der Desktop-App und die API lehnen ein Konto ab, dessen zweiter Faktor ein Passkey ist, weil sie nicht danach fragen können; die Desktop-App meldet sich dann über den Browser an.

### SAML {#saml}

SAML-Antworten prüft die Bibliothek [crewjam/saml](https://github.com/crewjam/saml) mit ihrem Code für XML-Signaturen, [goxmldsig](https://github.com/russellhaering/goxmldsig). Die Konsole nimmt die Signaturzertifikate des Identitätsanbieters aus den Metadaten, die ein Admin importiert hat, und aus nichts sonst.

- **Signaturen.** Die Assertion selbst muss eine gültige Signatur mit einem dieser Zertifikate tragen. Eine Antwort, die um eine unsignierte Assertion herum signiert ist, wird abgelehnt, ebenso eine Assertion mit einem anderen Schlüssel oder eine, die nach dem Signieren geändert wurde. Die Konsole signiert ihre eigenen Anfragen mit einem eigenen RSA-Schlüssel (SHA-256), der beim ersten Gebrauch entsteht und in der Datenbank liegt.
- **Assertion Wrapping.** Die Person wird aus der Assertion gelesen, die die Signatur abdeckt. Eine Antwort, die neben der signierten eine zweite, unsignierte Assertion für jemand anderen trägt, meldet diese Person nicht an.
- **Replay.** Jede Anmeldung beginnt in der Konsole mit einer Anfrage-ID. Sie liegt im Key-Value-Speicher des Clusters unter einem Zufallswert in einem Cookie des Browsers, der sie begonnen hat, und wird beim ersten Gebrauch entnommen. Eine Antwort muss diese Anfrage-ID nennen und innerhalb von 10 Minuten ankommen. Die ID der Assertion kommt in eine Replay-Liste im selben Speicher, sodass eine mitgeschnittene Antwort, erneut an irgendeine Instanz geschickt, abgelehnt wird. Antworten, die der Identitätsanbieter von sich aus beginnt, werden abgelehnt.
- **Herkunft und Zielgruppe.** Die Antwort muss an die ACS-Adresse dieser Konsole gerichtet sein und ihre Entity ID als Audience nennen, sodass eine Antwort für einen anderen Dienst hier niemanden anmeldet. Das Cookie, das eine Antwort mit ihrer Anfrage verbindet, ist `Secure` und `SameSite=None`, beschränkt auf `/api/auth/saml`, weil die Antwort als Formular von der Seite des Anbieters kommt; deshalb braucht SAML HTTPS. Die ACS-Adresse ist die einzige Route, die ein Formular von einer anderen Seite annimmt, und das nur, weil die Antwort wie oben geprüft wird.
- **Konten.** SAML übernimmt nie ein Konto anderer Art mit demselben Namen, und ein deaktiviertes Konto bleibt deaktiviert. Ohne **Bei der ersten Anmeldung ein Konto anlegen** melden sich nur vorhandene SAML-Konten an.
- **Metadaten.** Die Konsole lädt Metadaten nur von der Adresse, die ein Admin gespeichert hat, nie vom Server selbst oder von einer Cloud-Metadatenadresse, ohne Weiterleitungen, höchstens 1 MB. Sie aktualisiert sie nicht von selbst; ein neues Zertifikat des Anbieters gilt erst, wenn ein Admin erneut speichert.
- **Anmeldung mit Passwort aus.** Nur ein Super-Admin kann die Anmeldung mit Passwort ausschalten, und erst nachdem Single Sign-on in seiner eigenen Sitzung funktioniert hat, damit ein Tippfehler nicht alle aussperrt. Der Weg zurück ist der Befehl des Servers, der eine Shell auf dem Server braucht; er schreibt einen Audit-Eintrag und schickt den Super-Admins eine Mail, sodass auch eine stille Änderung durch jemanden mit Serverzugang auffällt. Kein Konto behält ein Passwort, solange sie aus ist.

### SCIM-Tokens {#scim}

Ein SCIM-Token ist ein API-Token mit dem Bereich SCIM. Es erreicht `/scim/v2` und sonst nichts, kein anderes Token erreicht `/scim/v2`, und es handelt als das Konto, das es erstellt hat, mit der Regel der Benutzerseite, welche Konten dieses Konto ändern darf.

Was jemand mit einem gestohlenen SCIM-Token tun kann, bis es widerrufen ist oder abläuft:

- Single-Sign-on-Konten anlegen. Sie haben kein Passwort, also meldet sich niemand an ihnen an, ohne dass der Identitätsanbieter für denselben Benutzernamen bürgt. Ihre Rolle ist die SAML-Standardrolle oder Betrachter.
- Adresse, Name und externe ID von Single-Sign-on-Konten ändern, sie deaktivieren (das beendet ihre Sitzungen und widerruft ihre API-Tokens) und löschen, im Rahmen dessen, was das Konto des Tokens darf. Das SCIM-Token eines Super-Admins erreicht jedes Single-Sign-on-Konto außer dem letzten Super-Admin, der sich anmelden kann.
- Benutzergruppen, die SCIM angelegt hat, anlegen, umbenennen und löschen und Single-Sign-on-Konten hineinlegen. Hat ein Admin einer solchen Gruppe Regeln für den Konsolenzugriff oder Zugriff auf Gerätegruppen gegeben, bekommt diesen Zugriff, wen das Token hineinlegt. Auf diesem Weg kann ein gestohlenes Token den Zugriff von jemandem erhöhen; dafür braucht es zusätzlich ein Konto beim Identitätsanbieter.

Was es nicht kann: sich anmelden, eine Rolle setzen oder ändern, Passwort- oder Verzeichniskonten oder von Admins angelegte Gruppen anfassen, außerhalb von `/scim/v2` etwas lesen oder ändern oder Tokens erstellen. Jede Änderung steht im Audit-Log unter dem Konto des Tokens, mit der Adresse, von der sie kam.

Um den Schaden zu begrenzen: Erstelle das Token mit dem Konto mit der niedrigsten Rolle, die die zu verwaltenden Konten abdeckt, trag die Adressen des Identitätsanbieters unter **Erlaubte Adressen** ein, wenn er feste hat, halte die Laufzeit kurz, und gib Zugriffsregeln, auf die es ankommt, lieber Gruppen, die ein Admin angelegt hat, als Gruppen von SCIM.

### Tokens {#tokens}

- **API-Tokens.** Der API-Server signiert seine Tokens mit HMAC-SHA256 (JWT). Das Geheimnis ist `JWT_SECRET` oder eins, das der Server beim ersten Start erzeugt hat (32 zufällige Bytes) und in der Datenbank hält. Ein Token gilt `JWT_EXPIRY_HOURS` Stunden lang, standardmäßig 24.
- **Anmelde-Tokens der Clients.** Ein RustDesk-Client, der sich anmeldet, bekommt einen Token aus 32 zufälligen Bytes in Hex. Der Server hält nur dessen SHA-256-Hash. Der Token gilt `CLIENT_SESSION_EXPIRY_DAYS` Tage (7), jede Nutzung verlängert ihn, und er endet spätestens `CLIENT_SESSION_MAX_DAYS` Tage (30) nach der Anmeldung. Er gehört zum Konto und weist nie ein Gerät nach.
- **Geräte-Tokens.** Der Server gibt einem Gerät einen Token aus 32 zufälligen Bytes in Hex, wenn er es aufnimmt: bei einer freigegebenen Registrierung, einem Beitritt über eine Einladung, einer Agent-Vorlage oder einer Registrierung, die mit dem eigenen Schlüssel des Geräts signiert ist. Der Token ist an die Geräte-ID gebunden und wird als SHA-256-Hash mit seinen ersten 8 Zeichen gespeichert, im Namen keines Kontos. Das Löschen eines Kontos beendet deshalb keinen Geräte-Token. Er läuft nicht nach Zeit ab; das Löschen oder Sperren des Geräts, eine Änderung seiner ID oder ein neu ausgegebener Token beenden ihn. Eine signierte Registrierung gilt fünf Minuten vor und nach der Uhrzeit des Servers. Ein Gerät, dessen Uhr weiter abweicht, wird deshalb abgelehnt, bis seine Uhr stimmt.
- **API-Schlüssel.** Skripte schicken einen Schlüssel im Header `X-API-Key`; der Server nimmt ihn nirgends sonst an, damit er nicht über die URL in Logs und Proxys landet. Der eigene Schlüssel des Servers besteht aus 32 zufälligen Bytes in Hex und wird beim ersten Start mit dem Modus 0600 nach `.api_key` geschrieben, wenn noch keiner existiert. Die Datenbank hält API-Schlüssel als SHA-256-Hashes und speichert außerdem den eigenen Schlüssel des Servers unverändert in `server_config`.

### Client-Adressen hinter einem Proxy {#client-addresses-behind-a-proxy}

Rate Limits, Kontosperren und die Logs nutzen die Adresse des Clients. API und Konsole lesen sie nur dann aus `X-Forwarded-For`, wenn die Verbindung von einem Proxy kommt, dem sie vertrauen (`TRUST_PROXY`, und für die API `TRUSTED_PROXIES`). Dann nehmen sie den Eintrag ganz rechts, der kein vertrauenswürdiger Proxy ist. Einträge weiter links hat der Client selbst geschrieben, und sie zählen nie.

### Die Sitzung in der Konsole {#the-console-session}

Das Cookie heißt `nd.sid`, oder `neodesk.sid`, wenn die Konsole für HTTPS eingerichtet ist. Sein Wert ist eine zufällige ID aus 24 Byte mit einem HMAC-SHA256 darüber, das mit dem Sitzungsgeheimnis als Schlüssel gebildet wird. Die Sitzung selbst ist eine Zeile in `panel_sessions`; das Cookie enthält nichts anderes. Das Cookie ist `HttpOnly` und `SameSite=Lax`. Es ist `Secure`, wenn die Konsole HTTPS ausliefert, und auch dann, wenn eine Anfrage über HTTPS durch einen Reverse Proxy kam, dem die Konsole vertraut (`TRUST_PROXY`) und der das in `X-Forwarded-Proto` meldet. Eine Sitzung endet, wenn sie zu lange untätig war oder ihre absolute Lebensdauer abgelaufen ist; die Standardwerte stehen unter [Härtung](/docs/operations/security#sign-in).

Schreibende Anfragen an die API der Konsole brauchen einen CSRF-Token, abgesehen von der Client- und der Geräte-API. Der Token besteht aus 64 zufälligen Bytes, kommt im Header `X-CSRF-Token` zurück und wird gegen ein Cookie geprüft, das den Token und den SHA-256 aus dem Token gefolgt vom Sitzungsgeheimnis enthält.

Das Sitzungsgeheimnis ist `SESSION_SECRET`, sonst die Datei `.session_secret` im Datenordner der Konsole. Gibt es keins von beiden, erzeugt die Konsole 32 zufällige Bytes und speichert sie dort mit dem Modus 0600.

## Beitritts- und Support-Codes {#join-and-support-codes}

[Computer hinzufügen](/docs/console/add-a-computer) und [Schnellhilfe](/docs/console/quick-support) geben Links heraus, die einen Code tragen.

- Ein Code besteht aus 8 Zeichen eines Alphabets ohne 0, 1, I, L, O und U, das sind etwa 39 Bit. Der Server hält nur seinen SHA-256-Hash, in `server_config`, mit Art, Ablaufzeit und verbleibenden Nutzungen.
- Jede Route, die einen Code annimmt (die Seitendaten, der Download des Pakets, die Linux-Skripte und das Einlösen), zählt gegen ein gemeinsames Limit von 20 Anfragen pro Minute und Adresse. Falsche, abgelaufene, benutzte und widerrufene Codes bekommen alle dieselbe Antwort.
- Ein Beitrittscode gilt 7 Tage, sofern sein Ersteller keine andere Laufzeit gewählt hat (höchstens 30 Tage), und so oft, wie beim Erstellen festgelegt. Sein Einlösen gibt das Gerät frei, egal welcher Beitrittsmodus gilt, und gibt dem Client die Adressen des Servers, seinen Schlüssel und einen Geräte-Token.
- Ein Support-Code gilt eine Stunde lang und einmal. Sein Einlösen gibt NeoDesk Companion einen Sitzungs-Token, als Hash gespeichert, der nur die Routen dieser Sitzung öffnet. Die Person am Computer muss die Sitzung auf ihrem Bildschirm erlauben. Die App übergibt dann ihr Sitzungspasswort an den Server, der es nur im Speicher hält und einmal an das Konto weitergibt, das die Sitzung angelegt hat. Die Sitzung endet, wenn die App geschlossen wird, der Supporter sie beendet oder die App sich 3 Minuten lang nicht meldet.
- Die Seiten und der Client warnen, wenn die Konsole über einfaches HTTP läuft.

## Geheimnisse, die der Server speichert {#secrets-the-server-stores}

| Geheimnis | Wo | Wie |
|---|---|---|
| Der private Schlüssel des Servers | `id_ed25519` | Base64, Dateimodus 0600 |
| Der API-Schlüssel des Servers | `.api_key` und `server_config` | Im Klartext, Dateimodus 0600 |
| Das erste Admin-Passwort, wenn der Server es selbst erzeugt hat | `.admin_credentials` | Im Klartext, Dateimodus 0600 |
| Das Sitzungsgeheimnis | `SESSION_SECRET` oder `.session_secret` | Im Klartext, Dateimodus 0600 |
| Das Geheimnis, das API-Tokens signiert | `JWT_SECRET` oder `server_config` | Im Klartext |
| Anmelde-Tokens der Clients, Geräte-Tokens, Sitzungs-Tokens der Schnellhilfe | Datenbank | SHA-256-Hashes |
| Beitritts-, Support- und Kopplungscodes | `server_config` | SHA-256-Hashes |
| Sitzungspasswörter der Schnellhilfe | Nur im Speicher | Einmal an den Supporter gegeben, dann vergessen |
| Die Telemetrie-Schlüssel | Datenbank, Tabelle `server_private`, in keiner Sicherung außer der des Docker-Verwalters unter SQLite | Private X25519-Schlüssel, AES-256-GCM mit dem Schlüssel in `.device_vault_key`. Alle 7 Tage ein neuer, der abgelöste verschwindet nach weiteren 14; siehe [Das Envelope](/docs/development/architecture#the-envelope) |
| Der Schlüssel der Gerätegeheimnisse | `.device_vault_key`, neben `id_ed25519` | 32 zufällige Bytes als Hex, Dateimodus 0600; beim ersten Start angelegt, in keiner Sicherung außer der des Docker-Verwalters |
| Gerätepasswörter, die eine Organisation speichert | Datenbank | AES-256-GCM mit dem Schlüssel in `.device_vault_key`, für Organisation und Gerät versiegelt. Zeilen von vor 3.6.0-rc.5, versiegelt mit einem Schlüssel aus `ORG_PEER_VAULT_KEY` oder sonst aus dem Geheimnis, das API-Tokens signiert, ziehen beim nächsten Start auf den neuen Schlüssel um |
| Gespeicherte Anmeldedaten (Kontoname und Passwort) | Datenbank | AES-256-GCM mit dem Schlüssel in `.device_vault_key`, für Gerät und Feld versiegelt; siehe [Gespeicherte Anmeldung](/docs/console/saved-sign-in) |
| Passwörter von RDP- und VNC-Zielen | Datenbank | AES-256-GCM, mit einem Schlüssel aus `REMOTE_TARGET_VAULT_KEY`; ohne diesen Schlüssel speichert der Server keine |
| Zwei-Faktor-Geheimnisse | Datenbank | Im Klartext |
| Das LDAP-Bind-Passwort und das OIDC-Client-Secret | `server_config` | Im Klartext; die API antwortet stattdessen mit einer Maske |

Die Datenbank selbst ist nicht verschlüsselt. Behandle sie, die env-Datei und jedes Backup als geheim; siehe [Backup und Wiederherstellung](/docs/operations/backup).

## Audit-Trail {#audit-trail}

Die Ereignisse des Servers (Anmeldungen, abgelehnte Registrierungen, erlaubte und verweigerte Sitzungen, Änderungen an Geräten, Konten und Einstellungen) und das eigene Audit-Protokoll der Konsole bleiben 90 Tage in der Datenbank, oder so lange, wie die Aufbewahrung unter **Einstellungen**, **Integrationen und E-Mail**, **Protokoll-Weiterleitung** sagt. Jeder Eintrag des Audit-Protokolls ist in eine Hash-Kette versiegelt, die `neodesk audit verify` prüft, und kann beim Schreiben an ein SIEM gehen; siehe [Aktivität und Audit-Protokoll](/docs/console/activity#hash-chain) und [Weiterleitung an ein SIEM](/docs/operations/siem-forwarding). Jedes Ereignis des Servers nennt das Konto oder den API-Schlüssel, der gehandelt hat. Wo kein Konto gehandelt hat, etwa bei einer Anmeldung oder bei einem Gerät, nennt es die Adresse des Clients. `AUDIT_LOG_FILE` hängt die Ereignisse des Servers außerdem an eine Datei an.

## Releases {#releases}

Jedes Release hat ein Manifest seiner Binaries und ihrer SHA-256-Summen, signiert mit einem Ed25519-Schlüssel, dessen öffentliche Hälfte in den Server einkompiliert ist. Der Updater und die Installer lehnen ein Release ohne gültige Signatur ab und prüfen die SHA-256-Summe jedes Binarys (die Installer überspringen beides nur mit `--skip-verify` oder `-SkipVerify`), und `neodesk-server verify-release` prüft ein heruntergeladenes Binary von Hand. Derselbe Schlüssel signiert die Releases des Clients: Der Release-Cache nutzt eins nur, wenn seine `SHA256SUMS` eine gültige Signatur tragen, und prüft jedes Paket dagegen. Siehe [Was ein Release enthält](/docs/development/releasing#what-a-release-holds).

## Verbleibende Lücken {#gaps-that-remain}

- Wer in die Datenbank schreiben kann, kann den Audit-Trail ändern; nichts verkettet oder signiert die Einträge.
- Zwei-Faktor-Geheimnisse, das LDAP-Bind-Passwort und das OIDC-Client-Secret werden unverschlüsselt gespeichert.
- Nachrichten an den ID-Server über UDP werden nie verschlüsselt. Solange TLS ausgeschaltet ist, gilt das auch für TCP-Nachrichten von Clients, die den Schlüsselaustausch auslassen.
- Die Konsole spricht auf ihrem Port, von Haus aus 3375, einfaches HTTP, außer sie liefert selbst HTTPS aus oder sitzt hinter einem Reverse Proxy mit TLS.
