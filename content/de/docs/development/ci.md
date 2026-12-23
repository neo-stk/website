---
title: CI-Workflows
description: Die GitHub-Actions-Workflows des Repositorys: wann jeder läuft, was er prüft oder veröffentlicht und was zu tun ist, wenn einer fehlschlägt.
order: 6
---

Die Workflows liegen in `.github/workflows`. Ihre Namen stehen hier so, wie GitHub Actions sie anzeigt. Die Release-Workflows beschreibt [Branches, Versionen und Releases](/docs/development/releasing#release-workflows); diese Seite listet sie nur auf.

## Prüfungen bei Pull Requests {#checks-on-pushes-and-pull-requests}

| Workflow | Läuft | Was er macht |
|----------|-------|--------------|
| CI | Bei jedem Pull Request, jede Nacht auf `main` oder von Hand | Die Prüfungen des ganzen Repositorys, ein Job pro Teil. Siehe [die Jobs von CI](#jobs-of-ci). |
| Installer CI | Bei Pull Requests und Pushes auf `main`, die `install/`, `docker/`, die Testskripte der Installer, `neodesk-server/cli`, die Übergabe der Kommandozeile an `neodesk-setup` und NeoDesk Desktop, den Updater, `release-notes/` oder den Release-Workflow ändern | Prüft, dass die Skripte im Wurzelverzeichnis des Repositorys in git ausführbar sind, parst jeden Bash-Installer und lässt ShellCheck darüber laufen, führt die Testskripte der Installer aus, parst `install/neodesk.ps1` unter Windows, führt die Go-Tests der Befehle und Pakete aus, die die Installer nutzen, ruft bei jedem Bash-Installer den `--help`-Pfad auf und validiert die drei Compose-Dateien in `install/`. Auf dem Runner installiert, aktualisiert (auch mit dem alten Verwalter von 3.6.0-rc.4) und entfernt er eine native Installation und aktualisiert eine Docker-Installation von 3.6.0-rc.4 auf das Image des Checkouts und stellt ihre Sicherung wieder her. Zwei Smoke-Jobs bauen das Image des Checkouts und starten es mit seinen eigenen Compose-Dateien: einer mit gehärtetem Bind-Mount, einer, der `/api/health` auf 21121 und `/health` auf dem Port der Konsole prüft und im Container `neodesk-server check` ausführt. Außerdem testet er `scripts/docker-latest.sh`, das entscheidet, wann die Docker-Images `latest` bekommen. Siehe [die Tests der Installer](/docs/development/installers#tests). |
| CLA | Bei jedem Pull Request | Bittet die Autoren, die Beitragsvereinbarung (Contributor License Agreement) zu unterschreiben, und schlägt fehl, bis sie es getan haben. |

Ein neuerer Push auf einen Pull Request bricht den vorigen Lauf von CI und Installer CI ab. Ein abgebrochener Lauf ist also kein Fehlschlag.

### Die Jobs von CI {#jobs-of-ci}

Ein Pull Request startet nur die Jobs, die seine Dateien brauchen; geänderte Markdown-Dateien brauchen keinen. Die anderen Jobs werden übersprungen. **CI passed** fasst den Lauf zusammen und ist die eine Prüfung, die grün sein muss.

| Job | Läuft, wenn sich das ändert | Was er macht |
|-----|-----------------------------|--------------|
| repo checks | immer | gitleaks über die Dateien, die Prüfung auf sensible Pfade, die Prüfungen `check-port-docs`, `check-pairing-i18n` und `check-js` von repotool (siehe [Prüfungen des Repositorys](/docs/development/tests-and-checks#repository-checks)), die Prüfung auf Sicherheitsregressionen mit eigenem Test, `bump-version --verify` und ob der Go-Protobuf-Code zu den `.proto`-Dateien passt. |
| kubernetes manifests | immer | Prüft das Helm-Chart mit `helm lint` und ob die Manifeste in `deploy/kubernetes` dem gerenderten Chart entsprechen. |
| go vet and mesh interop | `neodesk-server/`, die Routen der Web-App | `go vet`, auch für macOS und FreeBSD, `govulncheck` und die Mesh-Interop-Tests. |
| go test | wie oben | Die Go-Tests auf SQLite und auf PostgreSQL, je vier Runner. |
| shared state | wie oben | Die Tests mehrerer Serverprozesse, die sich ein Valkey oder Redis teilen. |
| web | `web-ui/`, `neodesk-server/` | Zwei Jobs: `lint`, `npm audit` (schlägt bei einem Befund mit hoher oder kritischer Stufe fehl), `check` und `build` im einen, die Unit-Tests im anderen. |
| build the server | immer wenn ein Go-, Web- oder Konsolen-Job läuft | Baut die Web-App, prüft die Sprachdateien mit `i18n-check`, bettet die Web-App ein und baut den Server, den die nächsten drei Jobs testen. |
| contract | woraus der Server oder die Web-App gebaut wird, `.github/test-stack/` | Vergleicht die Antworten eines laufenden Servers mit den aufgezeichneten, für jede Rolle. |
| e2e | wie oben | Die Playwright-Tests in Chromium und Firefox, in sechs Teilen. |
| e2e on a new install | wie oben | Geht die Ersteinrichtung eines Servers ohne Daten durch. |
| CDAP SDK examples and bridges | `sdks/`, `bridges/`, `neodesk-server/cdap/` | Baut das Node.js-SDK und lässt dann das Beispiel jedes SDK und jede Bridge mit ihrer Beispielkonfiguration gegen das Gateway laufen (`go test ./cdap/`). |
| contrib | `contrib/`, die Metriken des Servers, das Wazuh-Inhaltspaket | Führt `check.sh` jedes betroffenen Ordners in `contrib/` aus. |
| Wazuh, Wazuh cluster | der Wazuh-Client und was er nutzt | Testet die Verbindung gegen Wazuhs eigene Container, einmal pro unterstützter Version. |
| source archive | die Skripte des Archivs, `web-ui/kit`, `docker/Dockerfile` | Baut den Server aus dem Quellarchiv des Releases, ohne git. |
| vm-image | `appliance/`, der Updater, `install/neodesk.sh` | Baut das VM-Image, startet es und aktualisiert es. |

Der nächtliche Lauf führt jeden Job aus, die Go-Tests mit dem Race-Detector und zwölf Runnern pro Datenbank. Schlägt er fehl, öffnet er das Issue „Nightly CI failed“ oder kommentiert es. So startest du CI von Hand auf einem Branch: `gh workflow run ci.yml --ref <branch>`, mit `-f mode=pr` in der schnellen Form.

Startest du Installer CI von Hand mit einem Image-Tag, laufen die beiden Smoke-Jobs stattdessen mit diesem veröffentlichten Image und den Compose-Dateien des Commits, aus dem es gebaut wurde. Der Port der Konsole ist 3375 bei einem Image ab 3.6.0-rc.5 und 5000 bei einem älteren.

## Release-Workflows {#release-workflows}

| Workflow | Wann |
|----------|------|
| Version Bump | Bei jedem Push auf `main`, außer bei den Bump-Commits selbst |
| Release Go server | Ein `v*`-Tag, ein Push auf `main`, der den Server oder die Web-App ändert, oder von Hand. Bei einem Tag startet er auch VM image und VM release images, die die VM-Images bauen. |
| Build & Release Go Server | Pushes auf `main`, `v*`-Tags oder von Hand; behält seine Builds nur als Dateien des Laufs |
| Build & Publish Docker Images | Von Version Bump nach jedem Bump auf `main` gestartet, ein gepushter `v*`-Tag oder von Hand |

## Geplante Workflows {#scheduled-workflows}

| Workflow | Wann | Was er macht |
|----------|------|--------------|
| CI | Jede Nacht | Jeder Job in voller Form, siehe [die Jobs von CI](#jobs-of-ci). |
| CodeQL | Montags oder von Hand | Code-Scanning für JavaScript und TypeScript, Go, Python, Rust und die Workflows. |
| RustDesk Upstream Watch | Montag, Mittwoch und Freitag oder von Hand | Sucht nach neuen stabilen Releases des RustDesk-Clients und -Servers, öffnet für jedes ein Issue mit dem Label „Next Updates“ zur Prüfung und committet die zuletzt gesehenen Tags in `config/rustdesk-upstream-watch.json` auf `main`. Siehe [Die Upstream-Überwachung](/docs/development/rustdesk-compatibility#the-upstream-watch). |
| Remote Gateway Supply Chain | Montags, bei Pull Requests, die `remote-gateway/` ändern, oder von Hand | Prüft den gepinnten Upstream-Quellcode des Remote-Gateways, seine Prüfsummen und Lizenzen und führt die Go-Sicherheitstests des Gateways aus. |
| Remote Gateway Dependency Update | Montags oder von Hand | Öffnet einen Pull Request auf `main`, wenn es vom gepinnten Gateway-Quellcode eine neuere Version gibt. |
| Wazuh next | Montags oder von Hand | Probiert den Wazuh-Client gegen die neuesten Images von Wazuh 5 und schreibt die Unterschiede in ein Issue. |

Dependabot öffnet jede Woche gruppierte Update-Pull-Requests für die npm-Pakete der Web-App, die Go-Module und die GitHub Actions.

## Was ein Push auf main startet {#what-one-push-to-main-starts}

Ein Push auf `main` startet Version Bump, Build & Release Go Server und, wenn seine Pfade passen, Installer CI und Release Go server. CI läuft nicht noch einmal: Der Pull Request wurde getestet. Der Bump-Commit wird mit dem eigenen Token des Workflows gepusht, und ein solcher Push startet keinen Workflow. Deshalb startet Version Bump den Build der Docker-Images für `main` selbst, mit dem Tag `dev`.

Ein Push kann also mehrere Läufe zeigen, und wenn mehrere davon fehlschlagen, haben die Ursachen oft nichts miteinander zu tun. Sieh dir jeden Lauf einzeln an.

## Häufige Fehler {#common-failures}

**repo checks: `install/neodesk.sh: expected X, got Y`.** Eine Datei nennt eine andere Version als `VERSION`. In `neodesk-server`:

```bash
go run ./cmd/repotool bump-version --sync
go run ./cmd/repotool bump-version --verify
```

**repo checks: „leaks found“ oder „sensitive pattern“.** gitleaks hat etwas gefunden, das wie ein Geheimnis aussieht, oder die Prüfung auf sensible Pfade hat eine private Adresse oder einen Home-Ordner eines Build-Rechners gefunden. Entferne es; nimm in Beispielen Adressen wie `203.0.113.10`.

**web: Die Installation schlägt fehl.** npm 10, das mit Node.js 22 kommt, kann den Abhängigkeitsbaum der Web-App nicht auflösen. Installiere mit npm 11:

```bash
npx -y npm@11.6.2 ci
```

**web: `npm audit`.** Ein Paket hat einen Sicherheitshinweis mit hoher oder kritischer Stufe. Aktualisiere es oder pinne eine korrigierte Version mit `overrides` in `web-ui/package.json`.

**Installer CI: Ein Skript ist in git nicht ausführbar.** `./script.sh` würde in einem frischen Clone fehlschlagen. Behebe es mit diesem Befehl und setze für `<script>` den Pfad des Skripts ein:

```bash
git update-index --chmod=+x <script>
```

**Version Bump: Der Push schlägt fehl.** Ein anderer Push war schneller. Der Workflow macht einen Rebase und versucht es fünfmal. Lässt sich der Bump nicht sauber rebasen, starte den Job noch einmal, sobald der andere Push durch ist.

**Build & Publish Docker Images: Die GHCR-Prüfung schlägt fehl.** Die Registry hat auch nach drei Versuchen keine Zugangsdaten für den Push herausgegeben. Das ist ein Problem bei GitHub und kein Build-Fehler; starte den Workflow später noch einmal.

**Release Go server: Das Release eines Tags hat keine Assets.** Starte **Release Go server** für den Tag mit dem Kanal `stable`.

**Ein Tag ohne Docker-Images.** Der Push des Tags startet den Image-Build, aber GitHub startet keinen, wenn mehr als drei Tags auf einmal gepusht werden. Läufe von Tags kommen nacheinander dran, und GitHub bricht einen wartenden Lauf ab, wenn hinter ihm der Lauf eines anderen Tags ankommt. Starte **Build & Publish Docker Images** von Hand auf dem Tag mit dem Image-Tag `latest`, siehe [Bei einem v*-Tag](/docs/development/releasing#on-a-v-tag).

## Die Prüfungen lokal ausführen {#run-the-checks-locally}

Die Befehle hinter den Pflichtprüfungen, vom Wurzelordner des Checkouts aus:

```bash
(cd neodesk-server && go run ./cmd/repotool bump-version --verify)
(cd neodesk-server && go vet ./... && go test -race -count=1 -timeout 30m ./...)
(cd web-ui && npx -y npm@11.6.2 ci && npm run lint && npm run check && npm test && npm run build)
gitleaks detect --source . --config .github/gitleaks.toml
bash scripts/check-no-sensitive-paths.sh
bash scripts/check-security-regressions.sh
```

CI führt jede Prüfung auf GitHub aus. Vor einem Pull Request reicht es deshalb, die Tests der Teile auszuführen, die du geändert hast, siehe [Tests und Prüfungen](/docs/development/tests-and-checks). Das [lokale Gate](/docs/development/tests-and-checks#the-local-gate) führt die meisten davon aus, ohne das Lint der Web-App, und ergänzt Prüfungen für Docker, Trivy und Python.
