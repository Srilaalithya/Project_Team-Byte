"""Store and retrieve project knowledge and deployment history."""

from typing import Any, Mapping
from uuid import uuid4

from .client import get_bank_id, make_client


class MemoryServiceError(RuntimeError):
    """Safe error raised when a Hindsight operation fails."""


def _required_text(value: str, field_name: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{field_name} must be a non-empty string")
    return value.strip()


def _metadata(category: str, project_id: str | None,
              metadata: Mapping[str, Any] | None) -> dict[str, Any]:
    if metadata is not None and not isinstance(metadata, Mapping):
        raise ValueError("metadata must be a mapping of names to values")
    combined = dict(metadata or {})
    combined["category"] = category
    if project_id is not None:
        combined["project_id"] = _required_text(project_id, "project_id")
    return combined


def _call(operation: str, method: str, **kwargs: Any) -> Any:
    """Run one SDK operation, replacing SDK errors with a credential-safe message."""
    client = None
    try:
        client = make_client()
        return getattr(client, method)(**kwargs)
    except Exception:
        # SDK exception text may contain request details. Suppress it to ensure
        # credentials or other sensitive data never appear in app-facing errors.
        raise MemoryServiceError(
            f"Hindsight {operation} failed. Check the API key, bank ID, network, "
            "and service status; sensitive details were omitted."
        ) from None
    finally:
        if client is not None:
            try:
                client.close()
            except Exception:
                # Do not replace a successful operation or expose SDK details
                # because closing the connection failed.
                pass


def _retain(content: str, category: str, context: str,
            project_id: str | None = None,
            metadata: Mapping[str, Any] | None = None) -> Any:
    return _call(
        "retain",
        "retain",
        bank_id=get_bank_id(),
        content=content,
        context=context,
        metadata=_metadata(category, project_id, metadata),
    )


def _recall(query: str, category: str) -> Any:
    clean_query = _required_text(query, "query")
    return _call(
        "recall",
        "recall",
        bank_id=get_bank_id(),
        query=f"{category.replace('_', ' ')}: {clean_query}",
    )


def store_project_knowledge(content: str, project_id: str | None = None,
                            metadata: Mapping[str, Any] | None = None) -> Any:
    """Store a project fact, decision, or technical note."""
    clean_content = _required_text(content, "content")
    return _retain(clean_content, "project_knowledge", "Project knowledge",
                   project_id, metadata)


def store_deployment_incident(description: str, fix: str = "",
                              project_id: str | None = None,
                              metadata: Mapping[str, Any] | None = None) -> Any:
    """Store an incident and optionally a fix linked by a shared incident ID.

    The fix record repeats the incident description and carries the same
    incident_id metadata, allowing recall to associate the two records.
    """
    incident = _required_text(description, "description")
    clean_fix = fix.strip() if isinstance(fix, str) else None
    if clean_fix is None:
        raise ValueError("fix must be a string")

    incident_id = str(uuid4())
    if metadata is not None and not isinstance(metadata, Mapping):
        raise ValueError("metadata must be a mapping of names to values")
    incident_metadata = dict(metadata or {})
    incident_metadata["incident_id"] = incident_id
    result = _retain(
        incident, "deployment_incident", "Deployment incident",
        project_id, incident_metadata,
    )
    if clean_fix:
        fix_metadata = dict(metadata or {})
        fix_metadata["incident_id"] = incident_id
        fix_content = f"Fix for incident {incident_id}: {clean_fix}\nIncident: {incident}"
        _retain(
            fix_content, "deployment_fix", "Fix for deployment incident",
            project_id, fix_metadata,
        )
    return result


def store_deployment_outcome(status: str, notes: str,
                             project_id: str | None = None,
                             metadata: Mapping[str, Any] | None = None) -> Any:
    """Store a deployment success/failure outcome and key notes."""
    normalized_status = _required_text(status, "status").lower()
    if normalized_status not in {"success", "failure"}:
        raise ValueError("status must be either 'success' or 'failure'")
    clean_notes = _required_text(notes, "notes")
    if metadata is not None and not isinstance(metadata, Mapping):
        raise ValueError("metadata must be a mapping of names to values")
    content = f"Deployment outcome: {normalized_status}. Key notes: {clean_notes}"
    outcome_metadata = dict(metadata or {})
    outcome_metadata["status"] = normalized_status
    return _retain(
        content, "deployment_outcome", f"Deployment outcome ({normalized_status})",
        project_id, outcome_metadata,
    )


def recall_project_knowledge(query: str) -> Any:
    """Search for project facts, decisions, and technical notes."""
    return _recall(query, "project_knowledge")


def recall_deployment_incidents(query: str) -> Any:
    """Search for deployment incidents and recorded fixes."""
    return _recall(query, "deployment_incident deployment_fix")


def recall_deployment_outcomes(query: str) -> Any:
    """Search for deployment success/failure outcomes and their notes."""
    return _recall(query, "deployment_outcome")
