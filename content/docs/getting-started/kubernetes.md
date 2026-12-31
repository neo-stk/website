---
title: Install on Kubernetes
description: Run NeoDesk on Kubernetes with the Helm chart or plain manifests, as one replica or several that share PostgreSQL, Valkey and one volume.
order: 8
icon: deployed_code
seoTitle: Run NeoDesk on Kubernetes with several replicas
related: /docs/operations/postgresql, /docs/operations/ports, /docs/operations/updating
---

The NeoDesk repository has a Helm chart in `deploy/helm/neodesk` and the same setup as plain manifests in `deploy/kubernetes`. Each pod runs the same image as the Docker install: signal, relay, API and web console in one process.

One replica needs nothing beyond a volume and runs on SQLite, as Docker does. Several replicas share one installation and need:

- PostgreSQL for the data. See [PostgreSQL](/docs/operations/postgresql).
- Valkey 8 or Redis 7 for what the replicas share while they run: relay tickets, which pod holds which device, live events, sign-in steps.
- A volume all pods can write (`ReadWriteMany`: NFS, CephFS, EFS, Azure Files) for uploads, chat files, backups and the key pair.
- One public address, from a `LoadBalancer` Service, for every client port.

The release image supports multiple replicas.

## Install with Helm

One replica:

```bash
git clone https://github.com/neo-stk/neodesk.git
helm install neodesk neodesk/deploy/helm/neodesk -n neodesk --create-namespace \
  --set publicHost=<server-address>
```

`<server-address>` is the name or address clients use for the ID server and relay. Point it at the address the `neodesk` Service gets.

Three replicas, with `<server-address>` as above, `<db-password>` the PostgreSQL user's password and `<valkey-password>` the Valkey user's:

```bash
helm install neodesk neodesk/deploy/helm/neodesk -n neodesk --create-namespace \
  --set publicHost=<server-address> \
  --set replicaCount=3 \
  --set postgresql.url='postgres://neodesk:<db-password>@db:5432/neodesk?sslmode=require' \
  --set valkey.url='rediss://default:<valkey-password>@valkey:6379/0' \
  --set persistence.accessMode=ReadWriteMany
```

The chart refuses more than one replica when PostgreSQL, Valkey or a `ReadWriteMany` volume is missing, and says which. The server checks the same at its start: a second instance on SQLite or without Valkey stops and names what to set.

Then get the server's public key for the clients' Key setting, and the first admin's password:

```bash
kubectl -n neodesk exec deploy/neodesk -- cat /opt/neodesk/data/id_ed25519.pub
kubectl -n neodesk exec deploy/neodesk -- neodesk-show-admin-credentials
```

The web console runs on port 3375 of the `neodesk-web` Service. Set `ingress.enabled=true` and `ingress.host` to publish it, or `kubectl -n neodesk port-forward svc/neodesk-web 3375` to try it.

## What the chart sets up

| Part | What it does |
|---|---|
| Deployment | Spreads replicas over nodes where possible |
| Service `neodesk` | `LoadBalancer` with TCP 21114 (`service.clientAPI`, on by default), 21115 to 21119 and 21121, UDP 21116 and optionally TCP 21122 (`service.cdap`), with `externalTrafficPolicy: Local` so the server sees the clients' addresses |
| Service `neodesk-web` | The console and the API inside the cluster, for an Ingress |
| Secret | Random `API_KEY`, `SESSION_SECRET`, `JWT_SECRET`, `REMOTE_TARGET_VAULT_KEY` and cluster secret, kept across upgrades. Or bring your own with `secrets.existingSecret` |
| Volume | One claim for the server's and the console's files, kept when the release is removed |
| Probes | Ready when `/api/health` answers 200. Alive while the signal port accepts connections |
| PodDisruptionBudget | At least one replica during node drains |

Optional: `keyPair.existingSecret` brings an existing key pair (from a server you move to Kubernetes, so clients keep their Key setting), `tls.existingSecret` mounts a certificate for signal, relay and API, `valkey.enabled=true` starts a Valkey without persistence or password for tests, and `autoscaling.enabled=true` adds a HorizontalPodAutoscaler.

Allow TCP 21124 between pods. Keep it internal. With `secrets.existingSecret`, supply the keys above, including the same `NEODESK_CLUSTER_SECRET` on all pods. For several replicas include `DATABASE_URL` and `VALKEY_URL` (fallback `REDIS_URL`). The latter accepts `redis://`, `rediss://`, `valkey://` and `valkeys://`.

The chart sets these variables directly, ahead of the Secret:

- `POD_NAME` and `POD_IP` identify each pod. Without `POD_NAME` the server uses the host name, and without `POD_IP` it uses the first non-loopback IPv4 address.
- `valkey.keyPrefix` sets `NEODESK_KEY_PREFIX` (default `neodesk:`).
- Set `shutdownGraceSeconds` to a number of seconds, for example `30` (default `30`). The chart adds the `s` when setting `NEODESK_SHUTDOWN_GRACE`. Outside Helm, `NEODESK_SHUTDOWN_GRACE` also accepts a nonnegative Go duration.

`NEODESK_CLUSTER_PORT` changes the internal TCP port (1 to 65535). Allow that port between pods if you change it.

## How the replicas share the work

Every client port answers on every replica, so the load balancer can send a client to any of them:

- A device registers with whichever pod it reaches. The others find it in Valkey and pass messages for it to that pod.
- A relay session's two connections may reach different pods. The second one is passed to the pod where the first waits, so both sides of a session meet. Clients always get the same relay address.
- A console request for a CDAP device or a MeshCentral agent runs on the pod that holds the device's connection, terminal and file browser included.
- Background work (cleanups, alerts, scheduled backups, help request mail) runs on one pod at a time. If that pod stops, another takes over.
- Settings saved on one pod are read again by the others within a second.

## Upgrades and restarts

With SQLite, without Valkey or Redis, or with a volume that only one pod can mount, the server is away for a moment on every upgrade and restart: the chart stops the old pod before it starts the new one. The chart of 4.3.6 or older doesn't, so [stop the old pod yourself](#updating-from-400-rc1-or-older) as long as you use that one.

Set `image.tag` to a different release tag for each upgrade. Reusing the same tag leaves the Deployment unchanged and `IfNotPresent` can reuse a cached image. For a cluster newer than 4.0.0-rc.1, replace `{{VERSION}}` with the release you want:

```bash
tag={{VERSION}}
helm upgrade neodesk neodesk/deploy/helm/neodesk -n neodesk --reuse-values --set-string image.tag="${tag:?}" &&
kubectl -n neodesk rollout status deployment/neodesk
```

You should see `deployment "neodesk" successfully rolled out`. Kubernetes replaces one pod at a time and keeps the others serving. The first new pod updates the database while it holds a lock. In a cluster the console's own update and restart buttons are off and say so; restart all pods with `kubectl -n neodesk rollout restart deployment/neodesk`.

### When to stop all pods first {#updating-from-400-rc1-or-older}

Plan for downtime on the single-pod installs above and on any upgrade from 4.0.0-rc.1 or older. Those older pods cannot use the updated database. Use the account and Kubernetes context that manage this release.

1. Back up the database and the persistent volume together first. Then check the namespace, record the current revision and replica count, and verify the chart path and target tag. Replace `{{VERSION}}` with the release you want:

   ```bash
   tag={{VERSION}}
   helm -n neodesk status neodesk &&
   replicas=$(kubectl -n neodesk get deployment neodesk -o jsonpath='{.spec.replicas}') &&
   test "$replicas" -gt 0 &&
   test -f neodesk/deploy/helm/neodesk/Chart.yaml &&
   echo "replicas=$replicas tag=$tag"
   ```

   You should see the release status with its revision, followed by `replicas=1 tag={{VERSION}}` (or your replica count). If any check fails, fix the context, path or tag before continuing.

2. Scale the deployment to zero and check the pods of this release:

   ```bash
   kubectl -n neodesk scale deployment/neodesk --replicas=0 &&
   kubectl -n neodesk get pods -l app.kubernetes.io/instance=neodesk,app.kubernetes.io/component=server
   ```

   Wait until the list shows `No resources found in neodesk namespace.` (run the `get pods` command again until no pod remains). Remote sessions drop while no pod runs.

3. Upgrade the release, scale back to the saved replica count and wait for the rollout. For a restart without an upgrade, skip the `helm upgrade` line:

   ```bash
   helm upgrade neodesk neodesk/deploy/helm/neodesk -n neodesk --reuse-values --set-string image.tag="${tag:?}" &&
   kubectl -n neodesk scale deployment/neodesk --replicas="${replicas:?}" &&
   kubectl -n neodesk rollout status deployment/neodesk
   ```

   You should see `deployment "neodesk" successfully rolled out`, and clients reconnect once the new pods are ready.

   If Helm fails before applying any changes, scale the unchanged deployment back to the saved count (`kubectl -n neodesk scale deployment/neodesk --replicas="${replicas:?}"`). If the new pod already started, check the database migration before reverting with `helm rollback`; restore the matching database and volume backup if the old version cannot read it. With one replica, `helm rollback` to a release made with the chart of 4.3.6 or older doesn't work: that chart starts the old version beside the running one, which the server refuses. Run `helm upgrade` with the new chart and the older `image.tag` instead.

A stopping pod first reports not ready, takes no new sessions and gives running relay sessions `shutdownGraceSeconds` (30 by default) to end. Sessions whose connections meet on that pod end after that grace; the clients reconnect through the other pods within seconds. Sessions on other pods keep running.

## When Valkey goes away

Running sessions keep running. Every pod reports not ready, with the reason on `/api/health`, so the load balancer stops sending new connections and new sessions fail until Valkey answers again. The pods recover by themselves; they don't restart. Use a Valkey with a replica (or a managed one) in production.

## Without Helm

`deploy/kubernetes/neodesk.yaml` is the chart rendered for three replicas with an existing Secret. Its README lists the Secret to create and the two host names to change before `kubectl apply`. It always matches the chart.
