---
title: Single Sign-on mit OIDC
description: Personen über einen OpenID-Connect-Identitätsanbieter an der Konsole anmelden lassen und ihnen Rollen aus den Gruppen geben, die der Anbieter schickt.
order: 5
---

Ist Single Sign-on eingeschaltet, bekommt die Anmeldeseite eine Schaltfläche, die Personen zu deinem OpenID-Connect-Identitätsanbieter schickt, etwa Keycloak, Okta, Azure AD oder Google. Nachdem sie sich dort angemeldet haben, kommen sie angemeldet zur Konsole zurück. Die erste Anmeldung legt ihr Konto an. Für einen SAML-2.0-Anbieter siehe [Single Sign-on mit SAML](/docs/people/saml); dort steht auch, wie du die Anmeldung mit Passwort ausschaltest, sobald Single Sign-on funktioniert.

## Wo du es einstellst {#where-it-is-set}

Öffne **Einstellungen**, **Anmeldung**, **Single Sign-on**. Sie ist für Konten mit der Berechtigung **Servereinstellungen ändern** da: standardmäßig Super-Admin, Administrator und Serveradministrator. Serveradministratoren können die Einstellungen lesen; speichern kann nur ein Super-Admin oder Administrator.

Die Seite hat vier Teile, **Single Sign-on**, **Identitätsanbieter**, **Konten** und **Rollen**, mit Links zu ihnen oben und einem Filter für die Einstellungen.

![Einstellungen, Anmeldung, Single Sign-on, oben mit dem Schalter, dem Hinweis, dass Single Sign-on aus ist, und den ersten Feldern des Identitätsanbieters](shot:settings-sso)

Die Einstellungen liegen in der Datenbank des Servers und gelten ohne Neustart ab der nächsten Anmeldung. Wer schon angemeldet ist, bleibt angemeldet.

## NeoDesk beim Anbieter registrieren {#register-neodesk-at-the-provider}

1. Lege bei deinem Anbieter eine OpenID-Connect-Anwendung an, die sich mit dem Authorization Code Flow anmeldet.
2. Trage diese Weiterleitungsadresse ein, mit der Adresse, unter der Personen die Konsole öffnen:

   ```text
   https://desk.example.com/api/auth/oidc/callback
   ```

   Sie muss genau mit **Weiterleitungs-URL (Callback)** in NeoDesk übereinstimmen. Der Pfad `/api/oidc/callback` funktioniert auch.
3. Kopiere die Client-ID und das Client-Secret.
4. Willst du Rollen aus Gruppen, lass den Anbieter die Gruppen der Person in einen Claim schreiben, standardmäßig `groups`.

Öffne die Konsole zum Anmelden unter genau dieser Adresse. Der Browser trägt vom Beginn bis zum Ende der Anmeldung ein Cookie mit. Eine Anmeldung, die unter einer anderen Adresse beginnt, etwa unter der IP-Adresse des Servers, scheitert deshalb mit „Ungültiger OIDC-Rückruf. Bitte versuche es erneut.“ Hinter einem Reverse Proxy nimmst du die öffentliche Adresse (siehe [Reverse Proxy und TLS](/docs/operations/reverse-proxy-tls)).

## Einstellungen {#settings}

**Single Sign-on einschalten** schaltet Single Sign-on ein und aus. Die übrigen Felder sind immer zu sehen. Beim Einschalten füllt die Konsole **Weiterleitungs-URL (Callback)** und **Konsolenadresse** mit der Adresse, die du gerade nutzt, wenn die Felder leer sind. **Automatische Discovery**, die Endpoints und **Erlaubte private OIDC-Netzwerke** liegen unter **Erweiterte Optionen**, die Claims unter **Claims**.

| Einstellung | Bedeutung |
| --- | --- |
| **Text der Schaltfläche** | Der Name des Anbieters auf der Anmeldeschaltfläche. |
| **Symbol auf dem Knopf** | Ein Symbol vor dem Text auf der Anmeldeschaltfläche, etwa das Logo des Anbieters. Siehe [Symbol auf dem Knopf](#button-icon). |
| **Aussteller-URL** | Die Issuer-Adresse des Anbieters. Ist Automatische Discovery an, findet der Server daraus die übrigen Adressen. |
| **Erlaubte private OIDC-Netzwerke** | Unter **Erweiterte Optionen**. Adressen oder Bereiche für einen Anbieter in einem privaten Netz, eine pro Zeile, etwa `10.20.0.0/16`; **Netz hinzufügen** fügt eine Zeile hinzu. Ohne sie kontaktiert der Server keine Anbieter unter privaten Adressen. Nur private Bereiche werden angenommen, und Anbieter auf dem Server selbst werden nie kontaktiert. |
| **Client-ID**, **Client-Secret** | Vom Anbieter. Ein gespeichertes Secret erscheint als Punkte; lass sie stehen, um es zu behalten. |
| **Weiterleitungs-URL (Callback)** | Die beim Anbieter registrierte Weiterleitungsadresse. Sie muss http oder https nutzen und auf `/api/auth/oidc/callback` oder `/api/oidc/callback` enden. |
| **Konsolenadresse** | Die Adresse, unter der Personen die Konsole öffnen. Der Server schickt den Browser dorthin, um die Anmeldung abzuschließen. Ist sie leer, gilt `PANEL_PUBLIC_URL` oder `PUBLIC_URL` aus der Umgebung. |
| **Scopes** | Standard `openid profile email`. |
| **PKCE verwenden (empfohlen)** | Ergänzt die Anmeldung um PKCE. An bei einem Single Sign-on, das noch nie gespeichert wurde; ein gespeichertes behält den Wert, mit dem es gespeichert wurde. |
| **Automatische Discovery** | Unter **Erweiterte Optionen**. Standardmäßig an. Ausgeschaltet erscheinen **Autorisierungs-Endpoint**, **Token-Endpoint** und **UserInfo-Endpoint**, die du von Hand ausfüllst. |
| **Benutzer automatisch erstellen** | Standardmäßig an: Die erste Anmeldung legt ein Konto an. Aus: Nur wer hier schon ein Single-Sign-on-Konto hat, kann sich anmelden. |
| **Single Sign-on bevorzugen** | Die Anmeldeseite geht direkt zum Anbieter (siehe unten). Standardmäßig aus. |
| **Benutzername-Claim** | Unter **Claims**. Der Claim, der zum Kontonamen wird. Standard `preferred_username`. |
| **E-Mail-Claim** | Standard `email`. Wird bei jeder Anmeldung mit dem Konto gespeichert und in der Spalte **E-Mail** der Seite Personen angezeigt. Schickt der Anbieter keinen Benutzername-Claim, entscheidet eine bestätigte Adresse, welches Konto die Person bekommt (siehe [Welches Konto eine Person bekommt](#which-account-a-person-gets)). |
| **Anzeigename-Claim** | Standard `name`. Wird bei jeder Anmeldung mit dem Konto gespeichert. |
| **Gruppen-Claim** | Der Claim mit den Gruppen der Person. Standard `groups`. |
| **Standardrolle** | Unter **Rollen**. Zur Wahl stehen alle Rollen des Servers, von **Super-Admin** bis **Pro-Lizenz (nur Client-API)**; siehe die [Rollentabelle](/docs/people/users-and-roles#roles). |
| **Gruppen zu Rollen** | Gruppen und die Rolle, die jede davon gibt (siehe unten). |

Damit du mit eingeschaltetem Single Sign-on speichern kannst, braucht der Server eine Client-ID, eine Weiterleitungs-URL und entweder eine Aussteller-URL oder sowohl den Autorisierungs- als auch den Token-Endpoint.

::: warning
**Super-Admin** und **Administrator** haben jede Berechtigung. Steht eine davon unter **Standardrolle**, bekommt jede Person, die dein Anbieter durchlässt, die volle Kontrolle über den Server.
:::

## Rollen aus Gruppen {#roles-from-groups}

Klicke unter **Gruppen zu Rollen** für jede Gruppe auf **Gruppe hinzufügen**. Trage die Gruppe in das Feld der neuen Zeile ein (**Gruppe 1**, **Gruppe 2** und so weiter), genau so, wie der Anbieter sie schickt, auch in Groß- und Kleinschreibung, und wähle daneben die Rolle, die ihre Mitglieder bekommen (**Rolle für Gruppe 1**, **Rolle für Gruppe 2** und so weiter). Zur Wahl stehen dieselben Rollen wie unter **Standardrolle**. Der Gruppen-Claim kann eine Liste sein oder ein Text, in dem die Namen durch Leerzeichen oder Kommas getrennt sind.

Stehen Gruppen in der Zuordnung, kommt die Rolle aus den Gruppen: Eine Person bekommt die Rolle der Gruppe, die passt, auch wenn die **Standardrolle** mehr Rechte hat. Die **Standardrolle** zählt nur, wenn keine Gruppe der Person in der Zuordnung steht. Passen mehrere Gruppen, gewinnt die Rolle mit den meisten Rechten: Super-Admin und Administrator, dann Serveradministrator und Globaler Administrator, dann Remote-Operator, dann Betrachter. Gastlink-Aussteller und Pro-Lizenz stehen hier unter Betrachter, eine Gruppe mit einer davon entscheidet also nur, wenn keine andere passt. Geben zwei passende Gruppen gleichrangige Rollen, etwa Serveradministrator und Globaler Administrator, gewinnt die Gruppe, die in der Zuordnung zuerst steht, die in der oberen Zeile, egal in welcher Reihenfolge der Anbieter die Gruppen nennt. Ein neues Konto bekommt die Rolle, die dabei herauskommt.

Der Server speichert die Zuordnung als Text, als Einträge `group=role`, getrennt durch `|`, mit dem Namen der Rolle aus der [Rollentabelle](/docs/people/users-and-roles#roles). In dieser Form nimmt die API sie an.

Ist eine Zuordnung ausgefüllt, wird die Rolle bei jeder Anmeldung neu gesetzt. Wessen Gruppen zu keinem Eintrag der Zuordnung passen, bekommt die **Standardrolle**. Wer beim Anbieter aus einer Gruppe entfernt wird, verliert deshalb bei der nächsten Anmeldung die Rolle dieser Gruppe. Eine Rolle, die du auf der Seite **Personen** wählst, gilt nur bis dahin. Ohne Zuordnung gilt die **Standardrolle** nur für neue Konten, und eine Rolle, die du auf der Seite Personen wählst, bleibt.

## Welches Konto eine Person bekommt {#which-account-a-person-gets}

Ein Konto gehört zu einer Person. Bei der ersten Anmeldung verknüpft der Server das Konto über die eigene ID des Anbieters mit der Person und findet es ab dann über diese Verknüpfung. Name und Adresse beim Anbieter dürfen sich ändern, die Person behält ihr Konto. Jemand anderes, dessen Name oder Adresse zu einem verknüpften Konto passt, wird abgelehnt: „Ein Administrator muss dein Konto bestätigen, bevor du dich anmelden kannst.“

Bei einem Konto ohne Verknüpfung entscheiden Name oder Adresse.

Schickt der Anbieter den **Benutzername-Claim**, entscheidet dieser Name.

Manche Anbieter schicken keinen, zum Beispiel Google. Dann entscheidet die E-Mail-Adresse, sofern der Anbieter sie als bestätigt meldet. Die Person bekommt das Single-Sign-on-Konto mit dieser Adresse, egal wie das Konto heißt. Ein neues Konto heißt wie die ganze Adresse.

Der Server speichert die Adresse bei jeder Anmeldung mit dem Konto. Solange ein Konto keine hat, wird seine Anmeldung abgelehnt: „Ein Administrator muss dein Konto bestätigen, bevor du dich anmelden kannst.“ Zum Bestätigen öffne das Konto auf der Seite Personen und trage unter **E-Mail** die Adresse der Person ein. Ist der Mailversand eingerichtet, gilt die Änderung, sobald der Link in der Mail an die neue Adresse geöffnet wurde.

### Wenn eine Verknüpfung weg muss {#clear-a-link}

- **Der Anbieter hat eine Person neu angelegt,** sie hat dort also eine neue ID: Öffne die Seite des Kontos, wähle **Single-Sign-on-Verknüpfung lösen…** und bestätige. Die nächste Person, deren Name oder Adresse passt, bekommt das Konto, und alle seine Sitzungen enden.
- **Jemand anderes bekommt das Konto:** Trage dort die E-Mail-Adresse dieser Person ein. Die Person davor wird abgemeldet, und die neue wird bei der nächsten Anmeldung verknüpft.
- **Eine neue Person hat den Benutzernamen eines früheren Kollegen:** Lösche das alte Konto oder gib der Person beim Anbieter einen anderen Namen. Solange das alte Konto da ist, wird sie abgelehnt.
- **Der Anbieter hat allen eine neue ID gegeben,** etwa nach dem Wechsel zu einem anderen Anbieter: Löse alle Verknüpfungen auf dem Server.

Auf dem Server nehmen die Befehle unten statt `<account> <address>` auch diese Optionen: `--clear-link <account>` für ein Konto, `--clear-link --all --dry-run`, um zu sehen, wen es betrifft, und `--clear-link --all` für alle Konten.

Mehrere Server an einer Datenbank brauchen dieselben Einstellungen für Single Sign-on, auch dieselbe Client-ID, denn die Verknüpfung gilt für diesen Anbieter und diesen Client.

### Konten mit derselben Adresse und der Befehl auf dem Server {#sign-on-address-command}

Mit [SCIM](/docs/people/scim) kann eine Person zwei Konten mit derselben Adresse haben: eins, das SCIM angelegt hat, und eins aus Single Sign-on. Sie meldet sich dann an dem aus Single Sign-on an. Ist eines der beiden deaktiviert, wird die Anmeldung abgelehnt. Behalte das Konto aus SCIM, denn darüber deaktiviert der Anbieter die Person. Zwei Konten aus Single Sign-on mit derselben Adresse werden ebenfalls abgelehnt.

Kann sich niemand anmelden, der das tun könnte, oder läuft der Server ohne seine Konsole, trage die Adresse auf dem Server ein.

Docker, mit dem Skript oder mit der Compose-Datei installiert (im Ordner mit der Compose-Datei, beim Skript `/opt/neodesk/docker`), mit dem Namen des Kontos für `<account>` und der E-Mail-Adresse der Person für `<address>`:

```bash
cd /opt/neodesk/docker
sudo docker compose exec -e DB_TYPE= -u neodesk neodesk neodesk-server signon-address <account> <address>
```

Linux:

```bash
sudo -u neodesk env NEODESK_ENV_FILE=/opt/NeoDeskConsole/.env /opt/neodesk/neodesk-server signon-address <account> <address>
```

Windows, in PowerShell als Administrator, mit denselben Angaben für `<account>` und `<address>`:

```powershell
$env:NEODESK_ENV_FILE = 'C:\NeoDeskConsole\.env'
& C:\NeoDesk\neodesk-server.exe signon-address <account> <address>
```

Kubernetes:

```bash
kubectl -n neodesk exec deploy/neodesk -- neodesk-server signon-address <account> <address>
```

Ohne `<address>` zeigt der Befehl die gespeicherte Adresse. Er funktioniert für Konten aus OpenID Connect und SCIM und beendet die Konsolensitzungen und App-Anmeldungen von `<account>`.

Die [Übersicht](/docs/console/overview#needs-attention) und das Log des Servers bei seinem Start sagen, wie viele Konten noch eine Adresse brauchen, sobald sich die erste Person anmelden wollte.

Haben viele Konten keine Adresse, etwa nach einem Update von einer Version vor 3.6.0, trage die Adressen einer ganzen Mail-Domain auf einmal ein. Beginne mit den Personen aus anderen Domains, einzeln mit dem Befehl oben. Führ dann denselben Befehl mit `--domain <domain> --dry-run` anstelle von Konto und Adresse aus. Er zeigt die Liste und ändert nichts. Ohne `--dry-run` trägt er die Adressen ein.

Jedes Konto ohne Adresse bekommt seinen Namen und die Domain, zum Beispiel `anna@example.com`. Eine falsche lässt sich nur Konto für Konto ändern. Hat noch kein Konto eine Adresse in der Domain, andere aber schon, ändert der Befehl nichts, falls die Domain vertippt ist. Stimmt sie, hänge `--new-domain` an.

## Was Personen sehen {#what-people-see}

Die Anmeldeseite zeigt das Passwortformular, dann „oder“ und eine Schaltfläche **Mit … anmelden**, in der statt der Punkte der **Text der Schaltfläche** steht; ohne ihn heißt sie **Mit SSO anmelden**. Nach dem Anbieter landen Personen angemeldet auf der Seite, die sie öffnen wollten. Konten, die so entstehen, haben auf der Seite Personen den Tag **SSO** und können sich nicht mit einem Passwort anmelden. Die Konsole fragt sie nicht nach einem [Zwei-Faktor-Code](/docs/people/two-factor).

Mit **Single Sign-on bevorzugen** zeigt die Anmeldeseite „Single Sign-on wird geöffnet…“ und geht von selbst zum Anbieter, außer:

- wenn die Adresse `/login?autoLaunch=0` ist,
- direkt nach einem fehlgeschlagenen Single Sign-on,
- bei Besuchern von einer privaten Netzwerkadresse (10.x, 172.16.x bis 172.31.x, 192.168.x, 127.x und die entsprechenden IPv6-Adressen).

Hinter einem Reverse Proxy sieht die Konsole die Adresse des Proxys, es sei denn, sie ist so eingestellt, dass sie dem Proxy vertraut. Steht der Proxy auf demselben Rechner oder in einem privaten Netz, zählen dann alle als lokal, und die Seite geht nie von selbst zum Anbieter. Wie du das einstellst, steht unter [Dem Proxy vertrauen](/docs/operations/reverse-proxy-tls#trusting-the-proxy). Wie die Konsole dich einordnet, siehst du, wenn du `/api/auth/oidc/status` unter der Adresse der Konsole öffnest. Damit die Seite von selbst zum Anbieter geht, müssen `enabled` und `prefer_sso` auf `true` stehen und `local_bypass` auf `false`.

**Single Sign-on bevorzugen** ändert nur die Anmeldeseite. Die Anmeldung mit Passwort funktioniert weiter.

Um eine einzelne Person von der Anmeldung per Single Sign-on abzuhalten, deaktiviere ihr Konto auf der Seite Personen (siehe [Konto deaktivieren](/docs/people/users-and-roles#disable-an-account)). Löschen reicht nicht, solange **Benutzer automatisch erstellen** eingeschaltet ist, denn die nächste Anmeldung legt ein neues Konto an.

## Symbol auf dem Knopf {#button-icon}

**Symbol auf dem Knopf** setzt ein Symbol vor den Text auf der Anmeldeschaltfläche. Wähl eine SVG-, PNG- oder WebP-Datei mit höchstens 64 kB. Die Schaltfläche zeigt es 24 Pixel hoch, ein quadratisches Bild passt also am besten. Die Zeile zeigt die Schaltfläche so, wie sie mit dem Symbol aussehen wird, und **Symbol entfernen** nimmt das Symbol wieder weg. Gespeichert wird es mit **Änderungen speichern**, wie die übrigen Einstellungen. Ohne Symbol zeigt die Schaltfläche nur ihren Text.

Die Konsole hält das Bild selbst, die Anmeldeseite lädt also nichts vom Anbieter. Sie prüft, was die Datei enthält, nicht ihren Namen: Alles, was keiner der drei Bildtypen ist, lehnt sie ab, ebenso ein SVG mit einem Skript oder einem Event-Handler. Das Symbol erscheint nur auf der Anmeldeseite der Konsole, nicht in NeoDesk Desktop. In der API heißt die Einstellung `button_icon`, eine `data:`-URL mit Base64-Daten; ein leerer Wert entfernt das Symbol.

Der SAML-Knopf hat ein eigenes **Symbol auf dem Knopf**, in den SAML-Einstellungen.

## Single Sign-on im Client {#single-sign-on-in-the-client alias=single-sign-on-in-the-rustdesk-client}

Am einfachsten kommen Single-Sign-on-Konten mit **Mit NeoDesk anmelden** in NeoDesk Desktop: Es öffnet die Konsole im Browser, die Person meldet sich dort über den Anbieter an und klickt auf **Erlauben**. Beim Anbieter ist dafür nichts weiter nötig; siehe [Über den Browser anmelden](/docs/getting-started/connect-a-client#sign-in-through-the-browser).

Ist Single Sign-on eingeschaltet, bietet der Server dem Client außerdem den Anbieter selbst an, benannt nach dem **Text der Schaltfläche** oder, ohne ihn, SSO. In NeoDesk Desktop steht er unter dem Passwortformular; **Mit NeoDesk anmelden** bleibt vorn. Lautet der **Text der Schaltfläche** `NeoDesk`, zeigt der Client den Anbieter als `NeoDesk SSO`, damit sich die beiden nicht verwechseln lassen. Der Client öffnet den Anbieter im Browser des Computers. Nach der Anmeldung dort zeigt der Browser „Sign-in successful“ und „You can close this window and return to RustDesk.“, und der Client ist angemeldet.

Der Client nutzt dieselben Einstellungen, dieselbe **Weiterleitungs-URL** und dieselben Konten wie die Konsole, du registrierst beim Anbieter also nichts weiter. Er braucht Folgendes:

- Der Client hat diesen Server als API-Server (siehe [Einen RustDesk-Client verbinden](/docs/getting-started/connect-a-client)).
- Die **Weiterleitungs-URL** lässt sich auf dem Computer öffnen, auf dem der Client läuft. Wartet der Client nach der Anmeldung beim Anbieter weiter, prüfe, ob der Browser diese Adresse erreicht hat und „Sign-in successful“ zeigt.
- Die Anmeldung im Browser ist innerhalb von 10 Minuten abgeschlossen.

Eine abgelehnte Anmeldung zeigt im Browser „Sign-in failed“ mit dem Grund, etwa „Your account was not found and auto-provisioning is disabled.“ Nach einem Single Sign-on fragt der Client nicht nach einem Zwei-Faktor-Code. Ein Single-Sign-on-Konto kann sich im Client nicht mit einem Passwort anmelden.

## Beispiel mit einem allgemeinen Anbieter {#example-with-a-generic-provider}

| Einstellung | Wert |
| --- | --- |
| **Text der Schaltfläche** | `Example ID` |
| **Aussteller-URL** | `https://sso.example.com` |
| **Client-ID** | `neodesk` |
| **Weiterleitungs-URL (Callback)** | `https://desk.example.com/api/auth/oidc/callback` |
| **Konsolenadresse** | `https://desk.example.com` |
| **PKCE verwenden (empfohlen)** | An |
| **Standardrolle** | **Betrachter** |

**Gruppen zu Rollen** für einen Anbieter, der diese Namen in `groups` schickt:

| Gruppe | Rolle für die Gruppe |
| --- | --- |
| `neodesk-admins` | **Globaler Administrator** |
| `neodesk-operators` | **Remote-Operator** |

## Testen {#test-it}

1. Klicke auf **Discovery testen**. Der Server holt das Discovery-Dokument der **Aussteller-URL** und listet die gefundenen Endpoints auf. Client-ID und Secret prüft er nicht.
2. Klicke auf **Änderungen speichern** und bestätige.
3. Bleib angemeldet, öffne die Anmeldeseite in einem privaten Browserfenster und klicke auf die neue Schaltfläche.

| Meldung auf der Anmeldeseite | Bedeutung |
| --- | --- |
| Der Zugriff wurde vom Identitätsanbieter verweigert. | Der Anbieter hat abgelehnt, oder die Person hat abgebrochen. |
| Ihr Konto wurde nicht gefunden und die automatische Registrierung ist deaktiviert. | **Benutzer automatisch erstellen** ist aus, und es gibt kein Single-Sign-on-Konto mit diesem Namen. |
| OIDC-Authentifizierung fehlgeschlagen. Bitte versuchen Sie es erneut. | Der Server konnte die Anmeldung beim Anbieter nicht abschließen, zum Beispiel wegen eines falschen Client-Secrets, oder weil der Anbieter länger als 15 Sekunden für die Antwort auf die Token-Anfrage des Servers gebraucht hat. |
| Ungültiger OIDC-Rückruf. Bitte versuche es erneut. | Der Callback gehört nicht zu einer Anmeldung, die dieser Browser begonnen hat, oder die Anmeldung beim Anbieter hat länger als 10 Minuten gedauert. |
| Bei der Anmeldung per Single Sign-on ist ein Fehler aufgetreten. | Der Server konnte die Anmeldung nicht beginnen oder nicht abschließen, zum Beispiel weil er den Anbieter nicht erreicht. |
| Dieser Name gehört zu einem Konto, das sich mit einem Passwort oder über das Verzeichnis anmeldet, daher kann Single Sign-On Sie nicht anmelden. Wenden Sie sich an einen Administrator. | Es gibt schon ein Passwort- oder Verzeichniskonto mit demselben Namen. Single Sign-on übernimmt ein solches Konto nie. |
| Dieses Konto ist deaktiviert. Wenden Sie sich an einen Administrator. | Das Konto ist auf der Seite Personen deaktiviert. |
| Ein Administrator muss dein Konto bestätigen, bevor du dich anmelden kannst. | Das Konto hat keine E-Mail-Adresse oder eine andere, oder zwei Konten aus Single Sign-on haben sie, oder das Konto ist mit einer anderen Person verknüpft. Welches es ist, steht im Log des Servers. Siehe [Welches Konto eine Person bekommt](#which-account-a-person-gets). |

Schickt der Anbieter den Browser zurück, wartet die Konsole bis zu 30 Sekunden, bis der Server die Anmeldung beim Anbieter abgeschlossen hat. Kommt in dieser Zeit keine Antwort, zeigt der Browser eine Seite, auf der nur „OIDC callback proxy failed“ steht. Versuch es noch einmal; passiert das immer wieder, antwortet der Anbieter zu langsam.
