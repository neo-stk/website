---
title: neodesk fleet
description: 26 Befehle. Flottenaufgaben, Workflows, Compliance und Ressourcen.
order: 26
quoted: true
---

Flottenaufgaben, Workflows, Compliance und Ressourcen.

Die Befehle stehen hier auf Englisch, so wie die Kommandozeile sie mit `neodesk fleet --help` zeigt. Die Flags, die jeder Befehl kennt, stehen in der [Befehlsreferenz](/docs/command-line/reference#flags-for-every-command).

## neodesk fleet availability

Show whether the fleet tools are on.

```text quoted
neodesk fleet availability [flags]
```

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/availability`.

## neodesk fleet compliance

List the compliance state of devices.

```text quoted
neodesk fleet compliance [flags]
```

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/compliance`.

## neodesk fleet compliance-device

Show the compliance of one device.

```text quoted
neodesk fleet compliance-device <device_id> [flags]
```

| Argument | What it is |
|---|---|
| `<device_id>` | The device ID |

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/compliance/{device_id}`.

## neodesk fleet organizations

List the organizations whose fleet resources you manage.

```text quoted
neodesk fleet organizations [flags]
```

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/organizations`.

## neodesk fleet remediate

Fix what a device fails in its compliance checks.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet remediate <device_id> [flags]
```

| Argument | What it is |
|---|---|
| `<device_id>` | The device ID |

Needs org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/panel/fleet/compliance/{device_id}/remediate`.

## neodesk fleet resource-create

Add a fleet resource to an organization.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet resource-create <org_id> [flags]
```

| Argument | What it is |
|---|---|
| `<org_id>` | The organization ID |

Needs org.manage_devices; changes something: needs a token with read and write access. Calls `POST /api/panel/fleet/resources/{org_id}`.

## neodesk fleet resource-delete

Delete a fleet resource.

```text quoted
neodesk fleet resource-delete <org_id> <resource_id> [flags]
```

| Argument | What it is |
|---|---|
| `<org_id>` | The organization ID |
| `<resource_id>` | The resource id |

Needs org.manage_devices; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/fleet/resources/{org_id}/{resource_id}`.

## neodesk fleet resource-set

Change a fleet resource.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet resource-set <org_id> <resource_id> [flags]
```

| Argument | What it is |
|---|---|
| `<org_id>` | The organization ID |
| `<resource_id>` | The resource id |

Needs org.manage_devices; changes something: needs a token with read and write access. Calls `PUT /api/panel/fleet/resources/{org_id}/{resource_id}`.

## neodesk fleet resources

List an organization's fleet resources.

```text quoted
neodesk fleet resources <org_id> [flags]
```

| Argument | What it is |
|---|---|
| `<org_id>` | The organization ID |

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/resources/{org_id}`.

## neodesk fleet scan

Check the compliance of a device now.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet scan <device_id> [flags]
```

| Argument | What it is |
|---|---|
| `<device_id>` | The device ID |

Needs org.manage_devices; changes something: needs a token with read and write access. Calls `POST /api/panel/fleet/compliance/{device_id}/scan`.

## neodesk fleet task

Show one fleet task.

```text quoted
neodesk fleet task <task_id> [flags]
```

| Argument | What it is |
|---|---|
| `<task_id>` | The task id |

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/tasks/{task_id}`.

## neodesk fleet task-cancel

Cancel the run of a fleet task.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet task-cancel <task_id> [flags]
```

| Argument | What it is |
|---|---|
| `<task_id>` | The task id |

Needs org.manage_devices; changes something: needs a token with read and write access. Calls `POST /api/panel/fleet/tasks/{task_id}/cancel`.

## neodesk fleet task-create

Make a fleet task.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet task-create [flags]
```

Needs org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/panel/fleet/tasks`.

## neodesk fleet task-delete

Delete a fleet task.

```text quoted
neodesk fleet task-delete <task_id> [flags]
```

| Argument | What it is |
|---|---|
| `<task_id>` | The task id |

Needs org.manage_devices; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/fleet/tasks/{task_id}`.

## neodesk fleet task-output

Show what a fleet task printed.

```text quoted
neodesk fleet task-output <task_id> [flags]
```

| Argument | What it is |
|---|---|
| `<task_id>` | The task id |

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/tasks/{task_id}/output`.

## neodesk fleet task-retry

Run a fleet task again.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet task-retry <task_id> [flags]
```

| Argument | What it is |
|---|---|
| `<task_id>` | The task id |

Needs org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/panel/fleet/tasks/{task_id}/retry`.

## neodesk fleet task-run

Run a fleet task now, outside its schedule.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet task-run <task_id> [flags]
```

| Argument | What it is |
|---|---|
| `<task_id>` | The task id |

Needs org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/panel/fleet/tasks/{task_id}/run`.

## neodesk fleet task-set

Change a fleet task.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet task-set <task_id> [flags]
```

| Argument | What it is |
|---|---|
| `<task_id>` | The task id |

Needs org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `PUT /api/panel/fleet/tasks/{task_id}`.

## neodesk fleet tasks

List fleet tasks.

```text quoted
neodesk fleet tasks [flags]
```

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/tasks`.

## neodesk fleet workflow

Show one workflow.

```text quoted
neodesk fleet workflow <workflow_id> [flags]
```

| Argument | What it is |
|---|---|
| `<workflow_id>` | The workflow id |

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/workflows/{workflow_id}`.

## neodesk fleet workflow-create

Make a workflow.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet workflow-create [flags]
```

Needs org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/panel/fleet/workflows`.

## neodesk fleet workflow-delete

Delete a workflow.

```text quoted
neodesk fleet workflow-delete <workflow_id> [flags]
```

| Argument | What it is |
|---|---|
| `<workflow_id>` | The workflow id |

Needs org.manage_devices; changes something: needs a token with read and write access; deletes or ends something for good, so it asks first unless --yes is given. Calls `DELETE /api/panel/fleet/workflows/{workflow_id}`.

## neodesk fleet workflow-history

List the runs of a workflow.

```text quoted
neodesk fleet workflow-history <workflow_id> [flags]
```

| Argument | What it is |
|---|---|
| `<workflow_id>` | The workflow id |

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/workflows/{workflow_id}/history`.

## neodesk fleet workflow-run

Run a workflow.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet workflow-run <workflow_id> [flags]
```

| Argument | What it is |
|---|---|
| `<workflow_id>` | The workflow id |

Needs org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `POST /api/panel/fleet/workflows/{workflow_id}/execute`.

## neodesk fleet workflow-set

Change a workflow.

Give the request body with -f key=value (text), -F key=json (numbers, true or false, lists) or --data JSON (or --data @file.json). The answer to a wrong body names what is missing.

```text quoted
neodesk fleet workflow-set <workflow_id> [flags]
```

| Argument | What it is |
|---|---|
| `<workflow_id>` | The workflow id |

Needs org.manage_devices; changes something: needs a token with read and write access; runs something on a device or the server. Calls `PUT /api/panel/fleet/workflows/{workflow_id}`.

## neodesk fleet workflows

List workflows.

```text quoted
neodesk fleet workflows [flags]
```

Needs org.manage_devices; only reads. Calls `GET /api/panel/fleet/workflows`.
