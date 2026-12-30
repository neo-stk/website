---
title: Bereitstellung mit SCIM
description: Lass Entra ID, Okta oder einen anderen Identitätsanbieter Single-Sign-on-Konten und ihre Gruppen über SCIM 2.0 anlegen, ändern, deaktivieren und löschen.
order: 5.7
icon: groups
---

Mit SCIM hält dein Identitätsanbieter die Single-Sign-on-Konten der Konsole im Gleichschritt mit seinem eigenen Verzeichnis: Er legt ein Konto an, wenn jemand die App bekommt, ändert Name und Adresse, wenn sie sich ändern, deaktiviert das Konto, wenn die Person geht, und hält Benutzergruppen und ihre Mitglieder aktuell. Angemeldet wird weiter über [SAML](/docs/people/saml) oder [OIDC](/docs/people/oidc); SCIM kümmert sich nur um die Konten.

Die Konsole spricht SCIM 2.0 unter `/scim/v2` auf ihrer Adresse, zum Beispiel `https://desk.example.com/scim/v2`. Der Anbieter erreicht sie mit einem API-Token, das für SCIM erstellt wurde.

## Ein SCIM-Token erstellen {#make-a-scim-token}

1. Öffne das Kontomenü unten in der schmalen Leiste des Menüs und wähle **API-Tokens**.
2. Wähle **Neues Token**.
3. Unter **Name** sagst du, wofür das Token ist, etwa „Entra-ID-Bereitstellung“.
4. Unter **Wofür** wählst du **SCIM-Bereitstellung**. Zugriff und Berechtigungen verschwinden: Ein SCIM-Token bekommt, was die Bereitstellung braucht, und funktioniert nur unter `/scim/v2`.
5. Unter **Läuft ab** wählst du, wie lange es gilt, höchstens ein Jahr. Trag dir eine Erinnerung ein: Die Bereitstellung hört auf, wenn das Token abläuft.
6. Unter **Erlaubte Adressen** kannst du die Adressen des Anbieters eintragen. Lass das Feld leer, wenn der Anbieter keine festen veröffentlicht.
7. Wähle **Token erstellen** und kopiere das Token. Es wird nur einmal gezeigt.

**SCIM-Bereitstellung** neben der Liste zeigt die SCIM-Adresse für den Anbieter, mit einem Knopf zum Kopieren.

Das Token handelt als dein Konto. Dein Konto braucht die Berechtigungen, Konten zu sehen, anzulegen, zu ändern und zu löschen (**Benutzer anzeigen**, **Benutzer erstellen**, **Benutzer bearbeiten**, **Benutzer löschen**), die Super-Admin, Administrator und Globaler Administrator standardmäßig haben. Das Token ändert nur Konten, deren Rolle dein Konto vergeben darf, wie auf der Benutzerseite: Das SCIM-Token eines Globalen Administrators kann keinen Serveradministrator deaktivieren. Für Gruppen gilt dasselbe: Eine Änderung, die ein Konto aufnimmt oder entfernt, das dein Konto nicht ändern darf, wird mit 403 abgelehnt, ebenso eine, die dich selbst aufnimmt oder entfernt. Sind Administratoren in den Gruppen, die dein Anbieter schickt, erstelle das Token mit einem Super-Admin-Konto. Jede Änderung steht im Audit-Log unter deinem Konto, bei einer Gruppe mit den Namen derer, die dazukamen und gingen.

Ein SCIM-Token erreicht nichts außer `/scim/v2`, und kein anderes Token erreicht `/scim/v2`. Wird dein Konto deaktiviert oder gelöscht, funktionieren seine Tokens nicht mehr, und die Bereitstellung damit auch nicht.

## Den Anbieter einrichten {#set-up-the-provider}

Der Anbieter muss die Konsole über HTTPS von dort erreichen, wo er läuft. Entra ID und Okta stellen aus ihrer Cloud bereit, die Konsole braucht für sie also eine öffentliche HTTPS-Adresse.

**Entra ID**: Öffne in der Unternehmensanwendung der Konsole **Bereitstellung**, setz den **Bereitstellungsmodus** auf **Automatisch**, trag die SCIM-Adresse als **Mandanten-URL** und das Token als **Geheimes Token** ein und wähle **Verbindung testen**. Mit den Standard-Attributzuordnungen wird `userPrincipalName` zum Benutzernamen, `mail` zur Adresse und `displayName` zum Namen, und `active` folgt, ob die Person die App noch hat.

**Okta**: Schalte in der App der Konsole die SCIM-Bereitstellung ein, trag die SCIM-Adresse als **SCIM connector base URL** ein, `userName` als **Unique identifier field for users**, wähl **HTTP Header** als Authentifizierung mit dem Token und hak **Push New Users**, **Push Profile Updates** und **Push Groups** an.

Andere Anbieter funktionieren genauso: eine SCIM-2.0-Basisadresse und ein Bearer-Token.

Nutze in SCIM denselben Benutzernamen, den der Anbieter bei der Anmeldung schickt. Bei SAML muss das **Attribut für den Benutzernamen** (oder die NameID) denselben Wert liefern wie `userName` in SCIM, bei OIDC der Claim für den Benutzernamen. Schickt ein OIDC-Anbieter keinen Benutzernamen, entscheidet die E-Mail-Adresse (siehe [Welches Konto eine Person bekommt](/docs/people/oidc#which-account-a-person-gets)).

## Was SCIM sieht und tut {#what-scim-sees-and-does}

SCIM sieht nur Single-Sign-on-Konten: Konten, die SAML, OIDC oder SCIM selbst angelegt hat. Passwort- und Verzeichniskonten (LDAP) werden nie aufgelistet, geändert oder übernommen. Einen `userName`, den eines davon hat, lehnt SCIM als vergeben ab.

| Der Anbieter | Die Konsole |
| --- | --- |
| legt einen Benutzer an | legt ein Konto mit diesem Benutzernamen in Kleinbuchstaben, der Adresse und dem Namen an, mit dem Kennzeichen **SSO** und ohne Passwort. Seine Rolle ist die SAML-**Standardrolle**, wenn SAML eingerichtet ist, sonst Betrachter; eine Gruppenzuordnung der Anmeldung setzt sie ab dann. |
| ändert einen Benutzer | speichert die neue Adresse, den Namen und die externe ID. Der Benutzername kann sich nicht ändern: Der Name des Kontos ist sein Schlüssel bei der Anmeldung und im Verlauf, eine Umbenennung wird also abgelehnt. |
| deaktiviert einen Benutzer | deaktiviert das Konto wie **Konto deaktivieren…** auf der Benutzerseite: Seine Konsolensitzungen und Anmeldungen in NeoDesk Desktop enden sofort, und seine API-Tokens werden widerrufen. |
| aktiviert einen Benutzer wieder | aktiviert das Konto wieder. Widerrufene Tokens bleiben widerrufen. |
| löscht einen Benutzer | löscht das Konto wie **Löschen…** auf der Benutzerseite, ohne etwas zu übergeben. |
| legt eine Gruppe an | legt eine Benutzergruppe mit diesem Namen und der Notiz „Provisioned by SCIM“ an. |
| ändert die Mitglieder einer Gruppe | fügt Mitglieder hinzu und entfernt sie; über SCIM können nur Single-Sign-on-Konten Mitglied sein. Mitglieder, die ein Admin hinzugefügt hat und die keine Single-Sign-on-Konten sind, bleiben. |
| benennt eine Gruppe um oder löscht sie | benennt sie um oder löscht sie mit ihren Mitgliedschaften und ihren Regeln für den Konsolenzugriff. |

Die E-Mail-Adresse des Kontos ist die, die dein Anbieter als primär markiert, sonst die Arbeitsadresse, sonst die erste. Sie bleibt, wenn dein Anbieter eine andere Adresse hinzufügt, ändert oder entfernt. Ohne Anzeigenamen bekommt das Konto den vollen Namen der Person.

Der letzte Super-Admin, der sich anmelden kann, wird nie deaktiviert oder gelöscht. Benutzergruppen, die ein Admin angelegt hat, gehören nicht SCIM: SCIM sieht und ändert sie nicht. Gruppennamen sind unter allen Benutzergruppen eindeutig.

Benutzergruppen, die SCIM angelegt hat, funktionieren wie die anderen: Du kannst ihnen [Regeln für den Konsolenzugriff](/docs/people/permissions) und Zugriff auf Gerätegruppen geben. SCIM entscheidet dann, wer diesen Zugriff bekommt, über die Mitgliedschaft in der Gruppe.

Die Konsole unterstützt, was Entra ID und Okta nutzen: Filter der Form `attribute eq "value"` auf `userName`, `externalId`, `id`, `emails` und `displayName`, Seiten mit `startIndex` und `count` (höchstens 200), PATCH mit `add`, `replace` und `remove` sowie `excludedAttributes=members` für Gruppen. Bulk-Anfragen, Sortierung, ETags und Passwortänderungen werden nicht unterstützt; `/scim/v2/ServiceProviderConfig` sagt das.

## Audit-Log {#audit-log}

| Eintrag | Wann |
| --- | --- |
| Konto per SCIM angelegt | Der Anbieter hat ein Konto angelegt |
| Konto per SCIM geändert | Der Anbieter hat Adresse, Name oder externe ID geändert |
| Benutzergruppe per SCIM angelegt | Der Anbieter hat eine Gruppe angelegt |
| Benutzergruppe per SCIM geändert | Der Anbieter hat eine Gruppe umbenannt oder ihre Mitglieder geändert |
| Benutzergruppe per SCIM gelöscht | Der Anbieter hat eine Gruppe gelöscht |

Deaktivieren, Reaktivieren und Löschen schreiben die üblichen Einträge **Konto deaktiviert**, **Konto aktiviert** und **Benutzer gelöscht**. Alle stehen unter dem Konto, das das Token erstellt hat. Ein SCIM-Token zu erstellen schreibt **API-Token erstellt** mit „SCIM provisioning“.

Was ein gestohlenes SCIM-Token kann und was nicht, steht im [Sicherheitsmodell](/docs/development/security-model#scim).
