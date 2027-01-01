---
title: Single Sign-on mit SAML
description: Anmeldung an der Konsole über einen SAML-2.0-Anbieter wie Entra ID, Okta oder Keycloak, mit Rollen aus Gruppen, und Passwort-Anmeldung ausschalten.
order: 5.5
icon: badge
---

Mit eingeschaltetem SAML bekommt die Anmeldeseite einen Knopf, der Personen zu deinem SAML-2.0-Identitätsanbieter schickt, etwa Entra ID, Okta, Keycloak, ADFS oder SimpleSAMLphp. Nach der Anmeldung dort kommen sie angemeldet in die Konsole zurück. Die erste Anmeldung kann ihr Konto anlegen. SAML läuft neben [OIDC](/docs/people/oidc) und [LDAP](/docs/people/ldap); jedes hat eigene Einstellungen.

Sobald Single Sign-on funktioniert, kann ein Super-Admin die [Anmeldung mit Passwort für alle ausschalten](#turn-off-password-sign-in).

## Was die Konsole braucht {#what-the-console-needs}

Die Konsole muss unter einer HTTPS-Adresse erreichbar sein. Der Identitätsanbieter schickt den Browser mit einem Formular von seiner eigenen Seite dorthin zurück, und das Cookie, das die Antwort mit der begonnenen Anmeldung verbindet, behält der Browser nur über HTTPS. Über reines HTTP endet an jeder Adresse außer `localhost` jede Anmeldung mit „Die Anmeldung über deine Organisation wurde nicht angenommen.“ Die Einstellungsseite warnt, wenn die Adresse der Konsole kein HTTPS ist. Siehe [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls).

Die SAML-Adressen der Konsole entstehen aus ihrer Adresse: **Konsolenadresse** in den OIDC-Einstellungen, sonst `PANEL_PUBLIC_URL` oder `PUBLIC_URL`. SAML lässt sich nur einschalten, wenn eins davon gesetzt ist. Sonst sagt die Seite: „Trage oben bei OpenID Connect „Konsolenadresse“ ein und speichere, bevor du SAML einschaltest.“ Setz es, bevor du die Konsole beim Anbieter einträgst, damit sich die Adressen später nicht ändern.

## Wo du es einstellst {#where-it-is-set}

Öffne **Einstellungen**, **Anmeldung**, **Single Sign-on**. SAML ist der Teil unter OIDC, danach folgt **Anmeldung mit Passwort**. Beides gibt es für Konten mit der Berechtigung **Servereinstellungen ändern**: standardmäßig Super-Admin, Administrator und Serveradministrator. Serveradministratoren können die Einstellungen lesen; speichern kann nur ein Super-Admin oder Administrator.

## Die Konsole beim Anbieter eintragen {#register-the-console-at-the-provider}

**Diese Konsole** zeigt die drei Adressen, die der Anbieter braucht, jede mit einem Knopf zum Kopieren:

| Adresse | Wie der Anbieter sie nennt |
| --- | --- |
| **Entity ID** | Bezeichner, Audience URI, SP Entity ID. Sie lautet `https://desk.example.com/api/auth/saml/metadata`. |
| **Assertion Consumer Service (ACS)** | Antwort-URL, Single-Sign-on-URL, ACS-URL. Sie lautet `https://desk.example.com/api/auth/saml/acs`, Bindung HTTP-POST. |
| **Adresse der Metadaten** | Dieselbe Adresse wie die Entity ID. Anbieter, die Metadaten eines Dienstanbieters importieren, lesen die beiden anderen daraus, mit dem Zertifikat der Konsole. |

Beim Anbieter:

1. Leg eine SAML-Anwendung für die Konsole mit der Entity ID und der ACS-Adresse an, oder importiere die Adresse der Metadaten.
2. Lass den Anbieter die Assertion signieren. Nur die Antwort darum herum zu signieren reicht nicht: Die Konsole lehnt eine Assertion ohne eigene Signatur ab.
3. Schick den Benutzernamen der Person mit, entweder als NameID (eine persistente oder E-Mail-NameID, keine transiente, die sich bei jeder Anmeldung ändert; eine persistente muss der Anbieter vergeben, sie darf kein Feld sein, das Personen selbst ändern können) oder als Attribut.
4. Schick E-Mail-Adresse, Namen und Gruppen als Attribute, wenn du sie in der Konsole haben willst.
5. Kopier die Adresse der Metadaten des Anbieters oder lade seine Metadaten-Datei herunter.

Die Konsole signiert ihre Anmeldeanfragen mit einem eigenen Schlüssel und Zertifikat, die beim ersten Lesen ihrer Metadaten entstehen und in der Datenbank liegen. Der Anbieter darf die Assertions auch an dieses Zertifikat verschlüsseln; die Konsole liest verschlüsselte und unverschlüsselte.

Eine Anmeldung beginnt immer in der Konsole. Eine Anmeldung, die der Anbieter von sich aus beginnt (IdP-initiiert, etwa eine Kachel in einem Portal), wird abgelehnt.

## Einstellungen {#settings}

| Einstellung | Bedeutung |
| --- | --- |
| **Anmeldung mit SAML** | Schaltet SAML ein. Das geht nur mit importierten Metadaten des Anbieters und gesetzter Adresse der Konsole. |
| **Name auf dem Knopf** | Der Knopf auf der Anmeldeseite heißt **Mit** … **anmelden** mit diesem Namen, etwa deiner Firma. Ohne Namen heißt er **Mit SSO anmelden**. |
| **Symbol auf dem Knopf** | Ein Symbol vor dem Namen auf dem Knopf: eine SVG-, PNG- oder WebP-Datei mit höchstens 64 kB. Es funktioniert wie bei OIDC, siehe [Symbol auf dem Knopf](/docs/people/oidc#button-icon). Gespeichert wird es mit **Speichern**. |
| **Metadaten des Identitätsanbieters** | **Von einer Adresse**: Die Konsole lädt die Metadaten beim Speichern. **Aus einer Datei**: Wähl die Metadaten-XML-Datei. Die Konsole zeigt die Entity ID des Anbieters, seine Anmeldeadresse und seine Signaturzertifikate mit ihrem Ablaufdatum. Wechselt der Anbieter sein Zertifikat, speichere erneut (bei einer Adresse) oder importiere die neue Datei. |
| **Attribut für den Benutzernamen** | Das Attribut mit dem Benutzernamen. Leer: die NameID. Benutzernamen werden kleingeschrieben gespeichert. |
| **Attribut für die E-Mail-Adresse** | Standard `email`. Wird bei jeder Anmeldung am Konto gespeichert. |
| **Attribut für den Namen** | Standard `displayName`. Wird bei jeder Anmeldung am Konto gespeichert. |
| **Attribut für die Gruppen** | Standard `groups`. Das Attribut mit den Gruppen der Person, ein Wert pro Gruppe. |
| **Standardrolle** | Die Rolle ohne passende Gruppe. Dieselbe Auswahl wie bei OIDC. |
| **Gruppen zu Rollen** | Gruppen und die Rolle, die jede gibt, wie bei OIDC. |
| **Bei der ersten Anmeldung ein Konto anlegen** | Standardmäßig aus: Nur wer hier schon ein SAML-Konto hat, kann sich anmelden. An: Die erste Anmeldung legt das Konto an. |

Die Adresse der Metadaten darf in einem privaten Netz liegen, wo Anbieter oft stehen, und ihr Name darf Buchstaben wie ü enthalten. Vom Server selbst oder von einer Cloud-Metadatenadresse lädt die Konsole nie, folgt keinen Weiterleitungen und liest höchstens 1 MB.

Rollen aus Gruppen folgen denselben Regeln wie bei OIDC: Die Rolle einer passenden Gruppe zählt, auch wenn die **Standardrolle** mehr Rechte hat, und mit ausgefüllter Zuordnung wird die Rolle bei jeder Anmeldung neu gesetzt. Siehe [Rollen aus Gruppen](/docs/people/oidc#roles-from-groups). Gruppennamen müssen Zeichen für Zeichen passen. Entra ID schickt Objekt-IDs der Gruppen, solange du es nicht auf Namen umstellst.

::: warning
**Super-Admin** und **Administrator** haben jede Berechtigung. Steht eine davon in der **Standardrolle**, bekommt jeder, den dein Anbieter durchlässt, die volle Kontrolle über den Server.
:::

## Welches Konto eine Person bekommt {#which-account-a-person-gets}

Bei der ersten Anmeldung findet der Benutzername das Konto. Die Konsole verknüpft es dann über die eigene ID des Anbieters, eine persistente NameID, mit der Person und findet es ab dann darüber, auch nach einem neuen Namen oder einer neuen Adresse. Jemand anderes mit demselben Benutzernamen wird abgelehnt. Wie du eine Verknüpfung löst, steht bei OpenID Connect unter [Welches Konto eine Person bekommt](/docs/people/oidc#which-account-a-person-gets).

## Testen {#test-it}

**Anmeldung testen** schickt dich zum Anbieter und zurück und zeigt unter **Letzter Test**, ob die Konsole die Antwort angenommen hat, welchen Benutzernamen und welche Rolle die Person bekäme, und jedes Attribut, das der Anbieter geschickt hat, damit du die Attributnamen wählen kannst. Der Test meldet niemanden an und legt kein Konto an: Du bleibst als du selbst angemeldet. Er geht auch, solange **Anmeldung mit SAML** noch aus ist, sodass du vor dem Einschalten testen kannst.

![Letzter Test: Der Identitätsanbieter wurde angenommen, grace würde sich als Operator anmelden, darunter die Tabelle der Attribute, die Keycloak geschickt hat](shot:saml-test-result)

Speichere die Einstellungen vorher; der Test nutzt die gespeicherten. Das Ergebnis bleibt 30 Minuten stehen.

Schlägt der Test fehl, zeigt er den Grund, aus dem die Konsole die Antwort abgelehnt hat.

## Was Personen sehen {#what-people-see}

Die Anmeldeseite zeigt unter dem Passwortformular „oder“ und den Knopf **Mit** … **anmelden** mit dem Namen auf dem Knopf. Nach dem Anbieter landen Personen angemeldet auf der Seite, die sie öffnen wollten. SAML-Konten tragen auf der Benutzerseite das Kennzeichen **SSO** und können sich nicht mit Passwort anmelden. Nach einem zweiten Faktor fragt die Konsole sie nicht: Darum kümmert sich der Anbieter.

![Die Anmeldeseite mit dem Passwortformular, der Anmeldung mit Passkey und darunter der SAML-Schaltfläche Mit Fernhill IT anmelden](shot:saml-sign-in)

Die Anmeldung muss innerhalb von 10 Minuten nach dem Klick fertig sein, im selben Browser.

| Meldung auf der Anmeldeseite | Bedeutung |
| --- | --- |
| Die Anmeldung über deine Organisation wurde nicht angenommen. Versuch es noch einmal oder bitte einen Admin, die SAML-Einstellungen zu prüfen. | Die Antwort wurde abgelehnt: nicht signiert, für eine andere Entity ID, zu spät, schon benutzt oder für eine Anmeldung, die ein anderer Browser begonnen hat. Das Log des Servers nennt den Grund. |
| Du hast noch kein Konto in dieser Konsole. Bitte einen Admin, eins anzulegen oder Single Sign-on Konten anlegen zu lassen. | **Bei der ersten Anmeldung ein Konto anlegen** ist aus, und es gibt kein SAML-Konto mit diesem Namen. |
| Die Anmeldung über deine Organisation ist auf diesem Server ausgeschaltet. | **Anmeldung mit SAML** ist aus. |
| Dieser Name gehört zu einem Konto, das sich mit einem Passwort oder über das Verzeichnis anmeldet, daher kann Single Sign-On dich nicht anmelden. Wende dich an einen Administrator. | Es gibt schon ein Passwort-, Verzeichnis- oder OIDC-Konto mit demselben Namen. SAML übernimmt so ein Konto nie. |
| Dieses Konto ist deaktiviert. Wende dich an einen Administrator. | Das Konto ist auf der Benutzerseite deaktiviert. |

In NeoDesk Desktop nutzen SAML-Konten **Mit NeoDesk anmelden**: Das öffnet die Konsole im Browser, die Person meldet sich dort über den Anbieter an und klickt auf **Erlauben**. Siehe [Über den Browser anmelden](/docs/getting-started/connect-a-client#sign-in-through-the-browser). Das eigene Passwortformular von NeoDesk Desktop lehnt SAML-Konten ab.

## Anmeldung mit Passwort ausschalten {#turn-off-password-sign-in}

Sobald Single Sign-on funktioniert, kann ein Super-Admin die Anmeldung mit Passwort für alle ausschalten, unter **Einstellungen**, **Anmeldung**, **Single Sign-on**, **Anmeldung mit Passwort**. Dann meldet sich niemand mehr mit Passwort an, weder in der Konsole noch in NeoDesk Desktop noch über die Anmeldung der API. Verzeichniskonten (LDAP) gehören dazu, weil sie sich auch mit Passwort anmelden. Angemeldet wird über den Identitätsanbieter, mit SAML oder OIDC, oder mit einem [Passkey](/docs/people/passkeys), der weiter funktioniert, solange du Passkeys nicht eigens ausschaltest. Wer schon angemeldet ist, bleibt angemeldet, und API-Tokens funktionieren weiter.

Der Knopf ist nur offen, wenn alles davon zutrifft:

- Du bist Super-Admin.
- SAML oder OIDC ist an.
- Single Sign-on hat in deiner aktuellen Sitzung bei dir funktioniert: ein bestandener **Anmeldung testen** in den letzten 30 Minuten, oder du hast dich über den Anbieter angemeldet.

Sonst sagt die Seite, was fehlt. Vor dem Schalter zeigt die Seite den Weg zurück: den Befehl unten. Die Konsole fragt nach, bevor sie die Anmeldung mit Passwort ausschaltet, und nennt den Befehl dabei noch einmal.

![Einstellungen, Anmeldung, Single Sign-on, Anmeldung mit Passwort: der Hinweis, dass nur jemand mit einer Shell auf dem Server alle wieder hereinholt, der Befehl neodesk-server password-sign-in on und der Knopf zum Ausschalten](shot:settings-password-sign-in)

Kein Konto behält die Anmeldung mit Passwort, solange sie aus ist; ein Notfallkonto gibt es nicht. Passwörter bleiben gespeichert und funktionieren wieder, sobald die Anmeldung mit Passwort wieder an ist. `reset-password` setzt weiter ein Passwort, aber anmelden kann man sich damit erst, wenn die Anmeldung mit Passwort wieder an ist.

### Wenn der Identitätsanbieter ausfällt {#way-back-in}

**Anmeldung mit Passwort wieder einschalten** in der Konsole geht für jeden mit der Berechtigung **Servereinstellungen ändern**, der noch angemeldet ist oder sich mit einem Passkey anmeldet. Kann sich niemand mehr anmelden, holt nur jemand mit einer Shell auf dem Server alle wieder herein: Der eigene Befehl des Servers schaltet die Anmeldung mit Passwort wieder ein, schreibt einen Audit-Eintrag und schickt jedem Super-Admin mit E-Mail-Adresse eine Mail. Er braucht root oder sudo unter Linux, die Docker-Gruppe oder sudo bei Docker, eine PowerShell als Administrator unter Windows und Rechte für `kubectl exec` bei Kubernetes.

Docker, mit dem Skript oder der Compose-Datei installiert (im Ordner mit der Compose-Datei ausführen, beim Skript `/opt/neodesk/docker`):

```bash
cd /opt/neodesk/docker
sudo docker compose exec -e DB_TYPE= -u neodesk neodesk neodesk-server password-sign-in on
```

Linux:

```bash
sudo -u neodesk env NEODESK_ENV_FILE=/opt/NeoDeskConsole/.env /opt/neodesk/neodesk-server password-sign-in on
```

Windows, in PowerShell als Administrator:

```powershell
$env:NEODESK_ENV_FILE = 'C:\NeoDeskConsole\.env'
& C:\NeoDesk\neodesk-server.exe password-sign-in on
```

Kubernetes:

```bash
kubectl -n neodesk exec deploy/neodesk -- neodesk-server password-sign-in on
```

Er gibt `Password sign-in is on again. The super admins get a mail about it once the console runs.` aus. Die Änderung gilt sofort; die Mail geht innerhalb einer Minute raus. `password-sign-in status` zeigt, ob sie an oder aus ist. Der Befehl kann die Anmeldung mit Passwort nur einschalten; zum Ausschalten braucht es die Konsole und ein funktionierendes Single Sign-on.

## Kommandozeile {#command-line}

```bash
neodesk settings saml
neodesk settings saml-set --metadata-url <metadata-address> --enabled true --display-name Example
neodesk settings saml-set --data @saml.json
neodesk settings saml-test
neodesk settings password-signin
neodesk settings password-signin-set --off false
```

Setz die Metadaten-Adresse des Identitätsanbieters für `<metadata-address>` ein. Eine Metadaten-Datei gibst du als `metadata_xml` in `--data` mit. `saml-test` zeigt deinen letzten Test; der Test selbst läuft im Browser. Zum Ausschalten der Anmeldung mit Passwort braucht es ein Single Sign-on in deiner eigenen Browsersitzung, mit einem API-Token geht es also nicht; das Wiedereinschalten geht. Beide Setzer brauchen ein volles API-Token. Siehe [API-Tokens](/docs/command-line/api-tokens).

## Audit-Log {#audit-log}

| Eintrag | Wann |
| --- | --- |
| SAML-Einstellungen geändert | Jemand hat die SAML-Einstellungen gespeichert |
| SAML-Testanmeldung | Ein Test ist durchgegangen, mit dem Benutzernamen, den er ergab |
| Anmeldung mit Passwort ausgeschaltet | Ein Super-Admin hat die Anmeldung mit Passwort für alle ausgeschaltet |
| Anmeldung mit Passwort wieder eingeschaltet | Jemand hat sie in der Konsole eingeschaltet, oder der Befehl des Servers („from the server's command line“, mit Systembenutzer und Host) |

Eine SAML-Anmeldung schreibt den üblichen Eintrag **Anmeldung** mit „User logged in via SAML“. Eine abgelehnte Antwort schreibt eine fehlgeschlagene Anmeldung. Jeder Super-Admin mit E-Mail-Adresse bekommt eine Sicherheitsmail, wenn die Anmeldung mit Passwort aus- oder eingeschaltet wird.

Wie die Konsole eine Antwort prüft und wogegen das schützt, steht im [Sicherheitsmodell](/docs/development/security-model#saml).
