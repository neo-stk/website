---
title: CI workflows
description: The GitHub Actions workflows of the repository, when each one runs, what it checks or publishes, and what to do when one fails.
order: 6
icon: autorenew
---

The workflows are in `.github/workflows`. Their names here are the ones GitHub Actions shows. The release workflows are described in [Branches, versions and releases](/docs/development/releasing#release-workflows); this page lists them only.

## Checks on pull requests {#checks-on-pushes-and-pull-requests}

| Workflow | Runs | What it does |
|----------|------|--------------|
| CI | Every pull request, every night on `main`, or by hand | The checks of the whole repository, one job per part. See [the jobs of CI](#jobs-of-ci). |
| Installer CI | Pull requests and pushes to `main` that change `install/`, `docker/`, the installers' test scripts, `neodesk-server/cli`, the command line's hand-over to `neodesk-setup` and NeoDesk Desktop, the updater, `release-notes/` or the release workflow | Checks that the scripts at the root of the repository are executable in git, parses every Bash installer and runs ShellCheck on it, runs the installer test scripts, parses `install/neodesk.ps1` on Windows, runs the Go tests of the commands and packages the installers use, runs the `--help` path of each Bash installer, and validates the three compose files in `install/`. On the runner it installs, updates (also with the old manager of 3.6.0-rc.4) and uninstalls a native install, and updates a Docker install of 3.6.0-rc.4 to the image of the checkout and restores its backup. Two smoke jobs build the image of the checkout and start it with its own compose files: one with a hardened bind mount, one that checks `/api/health` on 21121 and `/health` on the console's port and runs `neodesk-server check` inside the container. It also tests `scripts/docker-latest.sh`, which decides when the Docker images take `latest`. See [the installers' tests](/docs/development/installers#tests). |
| CLA | Every pull request | Asks the authors to sign the Contributor License Agreement and fails until they have. |

A newer push to a pull request cancels the CI and Installer CI run before it, so a cancelled run is not a failure.

### The jobs of CI {#jobs-of-ci}

A pull request runs only the jobs its files need; changed Markdown files need none. The other jobs are skipped. **CI passed** sums the run up and is the one check that has to be green.

| Job | Runs when these change | What it does |
|-----|------------------------|--------------|
| repo checks | always | gitleaks over the files, the sensitive path check, the repotool checks `check-port-docs`, `check-pairing-i18n` and `check-js` (see [Repository checks](/docs/development/tests-and-checks#repository-checks)), the security regression check with its own test, `bump-version --verify`, and whether the Go protobuf code matches the `.proto` files. |
| kubernetes manifests | always | Lints the Helm chart and checks that the manifests in `deploy/kubernetes` are the rendered chart. |
| go vet and mesh interop | `neodesk-server/`, the web app's routes | `go vet`, also for macOS and FreeBSD, `govulncheck` and the mesh interop tests. |
| go test | as above | The Go tests on SQLite and on PostgreSQL, four runners each. |
| shared state | as above | The tests of several server processes that share a Valkey or Redis. |
| web | `web-ui/`, `neodesk-server/` | Two jobs: `lint`, `npm audit` (fails on a high or critical finding), `check` and `build` in one, the unit tests in the other. |
| build the server | whenever a Go, web or console job runs | Builds the web app, checks the language files with `i18n-check`, embeds the web app and builds the server the next three jobs test. |
| contract | what the server or the web app is built from, `.github/test-stack/` | Compares the answers of a running server with the recorded ones, for every role. |
| e2e | as above | The Playwright tests in Chromium and Firefox, in six parts. |
| e2e on a new install | as above | Walks through the setup guide of a server without data. |
| CDAP SDK examples and bridges | `sdks/`, `bridges/`, `neodesk-server/cdap/` | Builds the Node.js SDK, then runs each SDK's example and each bridge with its example config against the gateway (`go test ./cdap/`). |
| contrib | `contrib/`, the server's metrics, the Wazuh content pack | Runs `check.sh` of each folder in `contrib/` that is affected. |
| Wazuh, Wazuh cluster | the Wazuh client and what it uses | Tests the connection against Wazuh's own containers, once per supported version. |
| source archive | the archive's scripts, `web-ui/kit`, `docker/Dockerfile` | Builds the server from the release's source archive, without git. |
| vm-image | `appliance/`, the updater, `install/neodesk.sh` | Builds the VM image, starts it and updates it. |

The nightly run does every job, with the race detector in the Go tests and twelve runners per database. When it fails, it opens the issue "Nightly CI failed", or comments on it. To run CI by hand on a branch: `gh workflow run ci.yml --ref <branch>`, with `-f mode=pr` for the quick form.

Started by hand with an image tag, Installer CI runs the two smoke jobs on that published image instead, with the compose files of the commit it was built from. The console's port is 3375 for an image of 3.6.0-rc.5 or later and 5000 for an older one.

## Release workflows

| Workflow | When |
|----------|------|
| Version Bump | Every push to `main`, except the bump commits themselves |
| Release Go server | A `v*` tag, a push to `main` that changes the server or the web app, or by hand. On a tag it also starts VM image and VM release images, which build the VM images. |
| Build & Release Go Server | Pushes to `main`, `v*` tags, or by hand; keeps its builds as files of the run only |
| Build & Publish Docker Images | Started by Version Bump after each bump on `main`, a pushed `v*` tag, or by hand |

## Scheduled workflows

| Workflow | When | What it does |
|----------|------|--------------|
| CI | Every night | Every job in full, see [the jobs of CI](#jobs-of-ci). |
| CodeQL | Mondays, or by hand | Code scanning for JavaScript and TypeScript, Go, Python, Rust and the workflows. |
| RustDesk Upstream Watch | Monday, Wednesday and Friday, or by hand | Looks for new stable releases of the RustDesk client and server, opens an issue with the label "Next Updates" for each to review, and commits the last seen tags in `config/rustdesk-upstream-watch.json` to `main`. See [The upstream watch](/docs/development/rustdesk-compatibility#the-upstream-watch). |
| Remote Gateway Supply Chain | Mondays, pull requests that touch `remote-gateway/`, or by hand | Checks the pinned upstream source of the remote gateway, its checksums and licenses, and runs the gateway's Go security tests. |
| Remote Gateway Dependency Update | Mondays, or by hand | Opens a pull request into `main` when the pinned gateway source has a newer version. |
| Wazuh next | Mondays, or by hand | Tries the Wazuh client against the newest Wazuh 5 images and writes what differs into one issue. |

Dependabot opens grouped update pull requests every week for the web app's npm packages, the Go modules and the GitHub Actions.

## What one push to main starts

A push to `main` starts Version Bump, Build & Release Go Server and, when its paths match, Installer CI and Release Go server. CI does not run again: the pull request was tested. The bump commit is pushed with the workflow's own token, which starts no workflow, so Version Bump starts the Docker image build for `main` itself, with the tag `dev`.

So one push can show several runs, and when several of them fail, the causes are often unrelated. Look at each run on its own.

## Common failures

**repo checks: `install/neodesk.sh: expected X, got Y`.** A file names another version than `VERSION`. In `neodesk-server`:

```bash
go run ./cmd/repotool bump-version --sync
go run ./cmd/repotool bump-version --verify
```

**repo checks: leaks found, or a sensitive pattern.** gitleaks found something that looks like a secret, or the sensitive path check found a private address or a home folder of a build machine. Remove it; in examples use addresses such as `203.0.113.10`.

**web: the install fails.** npm 10, which comes with Node.js 22, can't resolve the web app's dependency tree. Install with npm 11:

```bash
npx -y npm@11.6.2 ci
```

**web: `npm audit`.** A package has a high or critical advisory. Update it, or pin a fixed version with `overrides` in `web-ui/package.json`.

**Installer CI: a script is not executable in git.** `./script.sh` would fail in a fresh clone. Fix it with this, with the script's path in place of `<script>`:

```bash
git update-index --chmod=+x <script>
```

**Version Bump: the push fails.** Another push came first. The workflow rebases and tries five times; when the bump does not rebase cleanly, run the job again once the other push is through.

**Build & Publish Docker Images: the GHCR check fails.** The registry did not hand out push credentials after three tries. That is a GitHub problem, not a build error; run the workflow again later.

**Release Go server: no assets on a tag's release.** Run **Release Go server** for the tag with the channel `stable`.

**A tag without Docker images.** The tag push starts the image build; GitHub starts none for more than three tags pushed at once. Runs of tags take turns, and GitHub cancels a waiting run when another tag's run comes in behind it. Run **Build & Publish Docker Images** by hand on the tag with the tag `latest`, see [On a v* tag](/docs/development/releasing#on-a-v-tag).

## Run the checks locally

The commands behind the required checks, from the root of the checkout:

```bash
(cd neodesk-server && go run ./cmd/repotool bump-version --verify)
(cd neodesk-server && go vet ./... && go test -race -count=1 -timeout 30m ./...)
(cd web-ui && npx -y npm@11.6.2 ci && npm run lint && npm run check && npm test && npm run build)
gitleaks detect --source . --config .github/gitleaks.toml
bash scripts/check-no-sensitive-paths.sh
bash scripts/check-security-regressions.sh
```

CI runs every check on GitHub, so before a pull request it is enough to run the tests of the parts you changed, see [Tests and checks](/docs/development/tests-and-checks). The [local gate](/docs/development/tests-and-checks#the-local-gate) runs most of these, without the web app's lint, and adds Docker, Trivy and Python checks.
