---
title: Installation auf Kubernetes
description: NeoDesk auf Kubernetes mit Helm-Chart oder Manifesten, als ein Replikat oder mehrere mit gemeinsamem PostgreSQL, Valkey und Volume.
order: 8
icon: deployed_code
seoTitle: NeoDesk auf Kubernetes mit mehreren Replikaten
related: /docs/operations/postgresql, /docs/operations/ports, /docs/operations/updating
---

Das NeoDesk-Repository enthält ein Helm-Chart in `deploy/helm/neodesk` und dasselbe Setup als einfache Manifeste in `deploy/kubernetes`. Jeder Pod startet dasselbe Image wie die Docker-Installation: ID-Server, Relay, API und Web-Konsole in einem Prozess.

Ein Replikat braucht nur ein Volume und läuft wie Docker mit SQLite. Mehrere Replikate teilen sich eine Installation und brauchen:

- PostgreSQL für die Daten. Siehe [PostgreSQL](/docs/operations/postgresql).
- Valkey 8 oder Redis 7 für das, was die Replikate im Betrieb teilen: Relay-Tickets, welcher Pod welches Gerät hält, Live-Ereignisse, Anmeldeschritte.
- Ein Volume, auf das alle Pods schreiben können (`ReadWriteMany`: NFS, CephFS, EFS, Azure Files), für Uploads, Chat-Dateien, Backups und das Schlüsselpaar.
- Eine öffentliche Adresse über einen `LoadBalancer`-Service für alle Client-Ports.

Das Release-Image unterstützt mehrere Replikate.

## Mit Helm installieren

Ein Replikat:

```bash
git clone https://github.com/neo-stk/neodesk.git
helm install neodesk neodesk/deploy/helm/neodesk -n neodesk --create-namespace \
  --set publicHost=<server-address>
```

`<server-address>` ist der Name oder die Adresse, die Clients als ID-Server und Relay nutzen. Lass sie auf die Adresse des Services `neodesk` zeigen.

Drei Replikate, mit `<server-address>` wie oben, `<db-passwort>` als Passwort des PostgreSQL-Benutzers und `<valkey-passwort>` als das des Valkey-Benutzers:

```bash
helm install neodesk neodesk/deploy/helm/neodesk -n neodesk --create-namespace \
  --set publicHost=<server-address> \
  --set replicaCount=3 \
  --set postgresql.url='postgres://neodesk:<db-passwort>@db:5432/neodesk?sslmode=require' \
  --set valkey.url='rediss://default:<valkey-passwort>@valkey:6379/0' \
  --set persistence.accessMode=ReadWriteMany
```

Das Chart lehnt mehr als ein Replikat ab, wenn PostgreSQL, Valkey oder ein `ReadWriteMany`-Volume fehlt, und sagt, was fehlt. Der Server prüft dasselbe beim Start: Eine zweite Instanz mit SQLite oder ohne Valkey hält an und nennt die fehlende Einstellung.

Danach holst du den öffentlichen Schlüssel des Servers für die Key-Einstellung der Clients und das Passwort des ersten Admins:

```bash
kubectl -n neodesk exec deploy/neodesk -- cat /opt/neodesk/data/id_ed25519.pub
kubectl -n neodesk exec deploy/neodesk -- neodesk-show-admin-credentials
```

Die Web-Konsole läuft auf Port 3375 des Services `neodesk-web`. Mit `ingress.enabled=true` und `ingress.host` machst du sie erreichbar, zum Ausprobieren reicht `kubectl -n neodesk port-forward svc/neodesk-web 3375`.

## Was das Chart anlegt

| Teil | Was es tut |
|---|---|
| Deployment | Verteilt Replikate nach Möglichkeit auf verschiedene Nodes |
| Service `neodesk` | `LoadBalancer` mit TCP 21114 (`service.clientAPI`, standardmäßig an), 21115 bis 21119 und 21121, UDP 21116 und optional TCP 21122 (`service.cdap`), mit `externalTrafficPolicy: Local`, damit der Server die Adressen der Clients sieht |
| Service `neodesk-web` | Konsole und API im Cluster, für einen Ingress |
| Secret | Zufällige Werte für `API_KEY`, `SESSION_SECRET`, `JWT_SECRET`, `REMOTE_TARGET_VAULT_KEY` und das Cluster-Secret, die Updates überstehen. Oder ein eigenes Secret mit `secrets.existingSecret` |
| Volume | Ein Claim für die Dateien von Server und Konsole, der beim Entfernen des Releases bleibt |
| Probes | Bereit, wenn `/api/health` mit 200 antwortet. Lebendig, solange der Signal-Port Verbindungen annimmt |
| PodDisruptionBudget | Mindestens ein Replikat während Node-Wartungen |

Optional: `keyPair.existingSecret` übernimmt ein vorhandenes Schlüsselpaar (von einem Server, den du nach Kubernetes umziehst, damit die Clients ihre Key-Einstellung behalten), `tls.existingSecret` bindet ein Zertifikat für Signal, Relay und API ein, `valkey.enabled=true` startet zum Testen ein Valkey ohne Persistenz und Passwort, und `autoscaling.enabled=true` legt einen HorizontalPodAutoscaler an.

Gib TCP 21124 nur zwischen den Pods frei. Hinterlege bei `secrets.existingSecret` die oben genannten Schlüssel. Alle Pods brauchen denselben Wert für `NEODESK_CLUSTER_SECRET`. Für mehrere Replikate gehören auch `DATABASE_URL` und `VALKEY_URL` (ersatzweise `REDIS_URL`) ins Secret. Die Valkey-Adresse darf mit `redis://`, `rediss://`, `valkey://` oder `valkeys://` beginnen.

Diese Variablen setzt das Chart direkt. Sie haben Vorrang vor den Werten im Secret:

- `POD_NAME` und `POD_IP` kennzeichnen den Pod. Ohne `POD_NAME` nutzt der Server den Hostnamen, ohne `POD_IP` die erste IPv4-Adresse außerhalb von Loopback.
- `valkey.keyPrefix` setzt `NEODESK_KEY_PREFIX` (Standard `neodesk:`).
- Gib `shutdownGraceSeconds` als Sekundenzahl an, zum Beispiel `30` (Standard `30`). Das Chart ergänzt das `s` für `NEODESK_SHUTDOWN_GRACE`. Außerhalb von Helm akzeptiert `NEODESK_SHUTDOWN_GRACE` auch eine nichtnegative Go-Zeitdauer.

`NEODESK_CLUSTER_PORT` ändert den internen TCP-Port (1 bis 65535). Gib bei einer Änderung diesen Port zwischen den Pods frei.

## Wie die Replikate die Arbeit teilen

Jeder Client-Port antwortet auf jedem Replikat, der Load Balancer kann einen Client also zu jedem schicken:

- Ein Gerät meldet sich bei dem Pod an, den es erreicht. Die anderen finden es in Valkey und reichen Nachrichten an diesen Pod weiter.
- Die beiden Verbindungen einer Relay-Sitzung können bei verschiedenen Pods ankommen. Die zweite wird an den Pod weitergereicht, bei dem die erste wartet, so treffen sich beide Seiten. Clients bekommen immer dieselbe Relay-Adresse.
- Eine Anfrage der Konsole an ein CDAP-Gerät oder einen MeshCentral-Agenten läuft auf dem Pod, der die Verbindung des Geräts hält, auch Terminal und Dateibrowser.
- Hintergrundaufgaben (Aufräumen, Alarme, geplante Backups, Mails zu Hilfeanfragen) laufen immer nur auf einem Pod. Hält der an, übernimmt ein anderer.
- Einstellungen, die auf einem Pod gespeichert werden, lesen die anderen innerhalb einer Sekunde neu.

## Updates und Neustarts

Bei SQLite, ohne Valkey oder Redis oder mit einem Volume, das nur ein Pod einbinden kann, ist der Server bei jedem Update und Neustart kurz weg: Das Chart stoppt den alten Pod, bevor es den neuen startet. Das Chart von 4.3.6 oder älter tut das nicht. Solange du es verwendest, [stoppe den alten Pod selbst](#updating-from-400-rc1-or-older).

Setze `image.tag` bei jedem Update auf die konkrete neue Release-Version. Derselbe Tag ändert das Deployment nicht und `IfNotPresent` kann ein lokal gespeichertes Image wiederverwenden. Ersetze bei einem Cluster mit einer neueren Version als 4.0.0-rc.1 `{{VERSION}}` durch die gewünschte Version:

```bash
tag={{VERSION}}
helm upgrade neodesk neodesk/deploy/helm/neodesk -n neodesk --reuse-values --set-string image.tag="${tag:?}" &&
kubectl -n neodesk rollout status deployment/neodesk
```

Du solltest `deployment "neodesk" successfully rolled out` sehen. Kubernetes ersetzt einen Pod nach dem anderen, die übrigen arbeiten weiter. Der erste neue Pod aktualisiert die Datenbank, während er eine Sperre hält. Im Cluster sind die Update- und Neustart-Schaltflächen der Konsole aus und sagen das auch. Alle Pods startest du mit `kubectl -n neodesk rollout restart deployment/neodesk` neu.

### Wann du zuerst alle Pods stoppen musst {#updating-from-400-rc1-or-older}

Plane bei den oben genannten Installationen mit einem Pod und bei jedem Update von 4.0.0-rc.1 oder älter eine Unterbrechung ein. Die älteren Pods können die aktualisierte Datenbank nicht nutzen. Verwende das Konto und den Kubernetes-Kontext dieser Installation.

1. Sichere zuerst Datenbank und Volume zusammen. Prüfe dann Namespace, Chart-Pfad und Image-Tag und notiere die aktuelle Anzahl der Replikate sowie die Revision. Das Beispiel aktualisiert auf `{{VERSION}}`; setze die gewünschte Version ein:

   ```bash
   tag={{VERSION}}
   helm -n neodesk status neodesk &&
   replicas=$(kubectl -n neodesk get deployment neodesk -o jsonpath='{.spec.replicas}') &&
   test "$replicas" -gt 0 &&
   test -f neodesk/deploy/helm/neodesk/Chart.yaml &&
   echo "replicas=$replicas tag=$tag"
   ```

   Du solltest den Status des Releases mit der Revision sehen, gefolgt von `replicas=1 tag={{VERSION}}` (oder deiner Replikat-Zahl). Schlägt eine Prüfung fehl, korrigiere Kontext, Pfad oder Tag, bevor du weitermachst.

2. Skaliere das Deployment auf null und prüfe die Pods dieses Releases:

   ```bash
   kubectl -n neodesk scale deployment/neodesk --replicas=0 &&
   kubectl -n neodesk get pods -l app.kubernetes.io/instance=neodesk,app.kubernetes.io/component=server
   ```

   Warte, bis die Ausgabe `No resources found in neodesk namespace.` zeigt (führe den `get pods`-Befehl erneut aus, bis kein Pod mehr läuft). Remote-Sitzungen brechen ab, solange kein Pod läuft.

3. Führe das Update aus, skaliere wieder auf die gemerkte Anzahl Replikate und warte auf den Rollout. Für einen Neustart ohne Update lässt du die `helm upgrade`-Zeile weg:

   ```bash
   helm upgrade neodesk neodesk/deploy/helm/neodesk -n neodesk --reuse-values --set-string image.tag="${tag:?}" &&
   kubectl -n neodesk scale deployment/neodesk --replicas="${replicas:?}" &&
   kubectl -n neodesk rollout status deployment/neodesk
   ```

   Du solltest `deployment "neodesk" successfully rolled out` sehen, und die Clients verbinden sich neu, sobald die neuen Pods bereit sind.

   Scheitert Helm vor der ersten Änderung, skaliere das unveränderte Deployment wieder auf die bisherige Anzahl (`kubectl -n neodesk scale deployment/neodesk --replicas="${replicas:?}"`). Ist der neue Pod schon gestartet, prüfe vor der Rückkehr zur alten Version per `helm rollback` die Datenbankmigration; spiele das passende Backup von Datenbank und Volume ein, falls die alte Version die Datenbank nicht mehr lesen kann. Mit einem Replikat funktioniert `helm rollback` auf ein Release mit dem Chart von 4.3.6 oder älter nicht: Dieses Chart startet die alte Version neben der laufenden, und das lässt der Server nicht zu. Nimm stattdessen `helm upgrade` mit dem neuen Chart und dem älteren `image.tag`.

Ein Pod, der anhält, meldet sich zuerst als nicht bereit, nimmt keine neuen Sitzungen an und gibt laufenden Relay-Sitzungen `shutdownGraceSeconds` Zeit (standardmäßig 30). Sitzungen, deren Verbindungen sich auf diesem Pod treffen, enden danach; die Clients verbinden sich innerhalb von Sekunden über die anderen Pods neu. Sitzungen auf anderen Pods laufen weiter.

## Wenn Valkey ausfällt

Laufende Sitzungen laufen weiter. Alle Pods melden sich als nicht bereit, mit dem Grund unter `/api/health`. Der Load Balancer schickt dann keine neuen Verbindungen mehr, und neue Sitzungen scheitern, bis Valkey wieder antwortet. Die Pods erholen sich von selbst und starten nicht neu. Nimm im Betrieb ein Valkey mit Replikat oder ein verwaltetes.

## Ohne Helm

`deploy/kubernetes/neodesk.yaml` ist das Chart, gerendert für drei Replikate mit einem vorhandenen Secret. Seine README nennt das Secret, das du anlegen musst, und die beiden Hostnamen, die du vor `kubectl apply` änderst. Es entspricht immer dem Chart.
