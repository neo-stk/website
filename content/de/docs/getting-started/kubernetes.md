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

Mehrere Replikate brauchen ein Server-Image, das sie unterstützt. Solange das in keinem Release steckt, nimm `image.tag=dev`.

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

Die Web-Konsole läuft auf Port 3375 des Services `neodesk-web`. Mit `ingress.enabled=true` und `ingress.host` machst du sie erreichbar, zum Ausprobieren reicht `kubectl port-forward svc/neodesk-web 3375`.

## Was das Chart anlegt

| Teil | Was es tut |
|---|---|
| Deployment | Die Replikate, bei Updates eins nach dem anderen, wo möglich auf verschiedenen Nodes |
| Service `neodesk` | `LoadBalancer` mit den Ports 21115 bis 21119 (21116 über TCP und UDP) und 21121, mit `externalTrafficPolicy: Local`, damit der Server die Adressen der Clients sieht |
| Service `neodesk-web` | Konsole und API im Cluster, für einen Ingress |
| Secret | Zufällige Werte für `API_KEY`, `SESSION_SECRET`, `JWT_SECRET`, `REMOTE_TARGET_VAULT_KEY` und das Cluster-Secret, die Updates überstehen. Oder ein eigenes Secret mit `secrets.existingSecret` |
| Volume | Ein Claim für die Dateien von Server und Konsole, der beim Entfernen des Releases bleibt |
| Probes | Bereit, wenn `/api/health` mit 200 antwortet. Lebendig, solange der Signal-Port Verbindungen annimmt |
| PodDisruptionBudget | Mindestens ein Replikat während Node-Wartungen |

Optional: `keyPair.existingSecret` übernimmt ein vorhandenes Schlüsselpaar (von einem Server, den du nach Kubernetes umziehst, damit die Clients ihre Key-Einstellung behalten), `tls.existingSecret` bindet ein Zertifikat für Signal, Relay und API ein, `valkey.enabled=true` startet zum Testen ein Valkey ohne Persistenz und Passwort, und `autoscaling.enabled=true` legt einen HorizontalPodAutoscaler an.

## Wie die Replikate die Arbeit teilen

Jeder Client-Port antwortet auf jedem Replikat, der Load Balancer kann einen Client also zu jedem schicken:

- Ein Gerät meldet sich bei dem Pod an, den es erreicht. Die anderen finden es in Valkey und reichen Nachrichten an diesen Pod weiter.
- Die beiden Verbindungen einer Relay-Sitzung können bei verschiedenen Pods ankommen. Die zweite wird an den Pod weitergereicht, bei dem die erste wartet, so treffen sich beide Seiten. Clients bekommen immer dieselbe Relay-Adresse.
- Eine Anfrage der Konsole an ein CDAP-Gerät oder einen MeshCentral-Agenten läuft auf dem Pod, der die Verbindung des Geräts hält, auch Terminal und Dateibrowser.
- Hintergrundaufgaben (Aufräumen, Alarme, geplante Backups, Mails zu Hilfeanfragen) laufen immer nur auf einem Pod. Hält der an, übernimmt ein anderer.
- Einstellungen, die auf einem Pod gespeichert werden, lesen die anderen innerhalb einer Sekunde neu.

## Updates und Neustarts

Update mit einem neuen Image-Tag, wobei `<tag>` `latest`, `dev` oder die Version eines Releases ist:

```bash
helm upgrade neodesk neodesk/deploy/helm/neodesk -n neodesk --reuse-values --set image.tag=<tag>
```

Kubernetes ersetzt einen Pod nach dem anderen, die übrigen arbeiten weiter. Der erste neue Pod aktualisiert die Datenbank, während er eine Sperre hält. Im Cluster sind die Update- und Neustart-Schaltflächen der Konsole aus und sagen das auch. Alle Pods startest du mit `kubectl -n neodesk rollout restart deployment/neodesk` neu.

### Update von 4.0.0-rc.1 oder älter {#updating-from-400-rc1-or-older}

Dieses Update ist ein einmaliger vollständiger Neustart. Sobald der erste neue
Pod die Datenbank geändert hat, scheitern Pods der älteren Version an der
Abrechnung, der Telemetrie, den Relay-Einstellungen und den
Verbindungsrichtlinien. Halte deshalb alle an, bevor die neue Version startet:

```bash
kubectl -n neodesk scale deployment/neodesk --replicas=0
kubectl -n neodesk get pods
```

Warte, bis die Liste keinen `neodesk`-Pod mehr zeigt, dann führe das Update wie
oben aus, mit der neuen Version anstelle von `<tag>`, und skaliere wieder auf
die Zahl deiner Replikate, anstelle von `<replicas>`:

```bash
helm upgrade neodesk neodesk/deploy/helm/neodesk -n neodesk --reuse-values --set image.tag=<tag>
kubectl -n neodesk scale deployment/neodesk --replicas=<replicas>
```

Remote-Sitzungen brechen ab, solange kein Pod läuft, und die Clients verbinden
sich neu, sobald die neuen Pods bereit sind. Spätere Updates ersetzen wieder
einen Pod nach dem anderen.

Ein Pod, der anhält, meldet sich zuerst als nicht bereit, nimmt keine neuen Sitzungen an und gibt laufenden Relay-Sitzungen `shutdownGraceSeconds` Zeit (standardmäßig 30). Sitzungen, deren Verbindungen sich auf diesem Pod treffen, enden danach; die Clients verbinden sich innerhalb von Sekunden über die anderen Pods neu. Sitzungen auf anderen Pods laufen weiter.

## Wenn Valkey ausfällt

Laufende Sitzungen laufen weiter. Alle Pods melden sich als nicht bereit, mit dem Grund unter `/api/health`. Der Load Balancer schickt dann keine neuen Verbindungen mehr, und neue Sitzungen scheitern, bis Valkey wieder antwortet. Die Pods erholen sich von selbst und starten nicht neu. Nimm im Betrieb ein Valkey mit Replikat oder ein verwaltetes.

## Ohne Helm

`deploy/kubernetes/neodesk.yaml` ist das Chart, gerendert für drei Replikate mit einem vorhandenen Secret. Seine README nennt das Secret, das du anlegen musst, und die beiden Hostnamen, die du vor `kubectl apply` änderst. Es entspricht immer dem Chart.
