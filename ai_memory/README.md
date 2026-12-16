# AI Memory module

This folder contains Member 3's Hindsight Cloud memory helpers. The code stores
project knowledge, deployment incidents and fixes, and deployment outcomes in
the configured bank. It does not create a bank. Importing the package does not
connect to Hindsight; a request is made only when you call a store or recall
function.

## Files

- `requirements.txt` lists the official Hindsight Python SDK (`hindsight-client`)
  and `python-dotenv`, which reads local settings from `.env`.
- `.env.example` shows the setting names without containing a credential.
- `.gitignore` excludes local secrets and generated Python files.
- `hindsight_memory/client.py` reads the key and creates the SDK client. It
  defaults to bank ID `deployment-memory`; set `HINDSIGHT_BANK_ID` if the bank's
  actual ID differs.
- `hindsight_memory/memory.py` contains the storage and retrieval functions.
- `hindsight_memory/__init__.py` makes those functions easy to import.
- `tests/test_memory.py` tests behavior with a mocked SDK client; it makes no
  network calls.

## Bank identifier

The official Python SDK accepts a bank's ID through the `bank_id` argument to
`retain` and `recall`. The ID is the identifier used when creating the bank; it
is not necessarily its display name. The SDK docs identify an invalid `bank_id`
as a 404 error. They cannot confirm which bank exists in your account without an
API request, so the module defaults to `deployment-memory` and allows you to
override it with `HINDSIGHT_BANK_ID` in `.env`.

## Local setup

From the project root, create and activate a virtual environment, then install
the dependencies:

```powershell
py -m venv ai_memory\.venv
ai_memory\.venv\Scripts\Activate.ps1
py -m pip install -r ai_memory\requirements.txt
```

Copy `ai_memory/.env.example` to `ai_memory/.env` and enter your Hindsight Cloud
API key in `HINDSIGHT_API_KEY`. Keep `.env` private; never paste the key into
Python files, screenshots, logs, or source control. `HINDSIGHT_BASE_URL` defaults
to `https://api.hindsight.ai`; `HINDSIGHT_BANK_ID` defaults to
`deployment-memory`.

## Example calls for Members 2 and 4

Run scripts from the project root so Python can import `ai_memory` as below.
These examples contact Hindsight and can consume credits when executed.

```python
from ai_memory.hindsight_memory import (
    recall_deployment_incidents,
    recall_deployment_outcomes,
    recall_project_knowledge,
    store_deployment_incident,
    store_deployment_outcome,
    store_project_knowledge,
)

# Member 2: remember or search project facts and decisions.
store_project_knowledge(
    "The backend health endpoint is /health.", project_id="team-byte"
)
facts = recall_project_knowledge("What is the backend health endpoint?")

# Member 4: record and search deployment events for troubleshooting.
store_deployment_incident(
    "The staging deploy failed because the database URL was missing.",
    fix="Added DATABASE_URL to the staging environment configuration.",
    project_id="team-byte",
    metadata={"environment": "staging", "release": "v1.2"},
)
store_deployment_outcome(
    "success",
    "Deploy completed after setting DATABASE_URL; health check passed.",
    project_id="team-byte",
    metadata={"environment": "staging", "release": "v1.2"},
)
incidents = recall_deployment_incidents("Why did the staging deploy fail?")
outcomes = recall_deployment_outcomes("Did the staging deploy succeed?")
```

Storage functions accept optional `project_id` and `metadata`. The module adds a
`category` label (`project_knowledge`, `deployment_incident`, `deployment_fix`,
or `deployment_outcome`). Incident and fix records share a generated
`incident_id`; the fix also repeats the incident description. Outcomes store
their `success` or `failure` status as metadata and include the supplied notes
in their text. The official SDK documents metadata on `retain`; custom metadata
filtering on `recall` is not documented, so recall helpers search using category
wording.

Blank required text and project IDs, non-string fixes, and statuses other than
`success` or `failure` raise `ValueError` before an API call. SDK failures raise
`MemoryServiceError` with a general message. The SDK's underlying exception text
is suppressed so credentials and request details are not echoed to callers.

## Run offline tests

With dependencies installed, run this from the project root. SDK calls are
mocked; the tests make no Hindsight API calls and use no credits:

```powershell
py -m unittest discover -s ai_memory/tests -v
```

The tests check validation, metadata, incident/fix linkage, recall arguments,
and safe error handling. They do not verify API key validity, bank access, or a
live connection. SDK methods follow the official [Hindsight Cloud Python SDK
guide](https://docs.hindsight.ai/cloud/python-sdk/).
