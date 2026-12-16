"""Offline unit tests for the Hindsight wrapper; every SDK call is mocked."""

import unittest
from unittest.mock import Mock, patch

from ai_memory.hindsight_memory import (
    MemoryServiceError,
    recall_project_knowledge,
    store_deployment_incident,
    store_deployment_outcome,
    store_project_knowledge,
)


class MemoryTests(unittest.TestCase):
    def setUp(self):
        self.client = Mock()
        self.client.retain.return_value = "stored"
        self.client.recall.return_value = "recalled"
        self.client_factory = patch(
            "ai_memory.hindsight_memory.memory.make_client",
            return_value=self.client,
        )
        self.make_client = self.client_factory.start()
        self.addCleanup(self.client_factory.stop)
        self.bank_patch = patch(
            "ai_memory.hindsight_memory.memory.get_bank_id",
            return_value="deployment-memory",
        )
        self.bank_patch.start()
        self.addCleanup(self.bank_patch.stop)

    def test_project_knowledge_includes_project_and_custom_metadata(self):
        result = store_project_knowledge(
            " API decision ", project_id="project-42", metadata={"source": "member-2"}
        )
        self.assertEqual(result, "stored")
        self.client.retain.assert_called_once_with(
            bank_id="deployment-memory",
            content="API decision",
            context="Project knowledge",
            metadata={"category": "project_knowledge", "project_id": "project-42", "source": "member-2"},
        )
        self.client.close.assert_called_once()

    def test_incident_and_fix_share_incident_id_and_context(self):
        store_deployment_incident(
            "Deploy failed: timeout", "Raised timeout limit", project_id="proj"
        )
        calls = self.client.retain.call_args_list
        self.assertEqual(len(calls), 2)
        incident = calls[0].kwargs
        fix = calls[1].kwargs
        incident_id = incident["metadata"]["incident_id"]
        self.assertEqual(fix["metadata"]["incident_id"], incident_id)
        self.assertIn(incident_id, fix["content"])
        self.assertIn("Deploy failed: timeout", fix["content"])
        self.assertEqual(incident["metadata"]["project_id"], "proj")
        self.assertEqual(fix["metadata"]["category"], "deployment_fix")

    def test_outcome_validates_status_and_stores_notes(self):
        store_deployment_outcome(" SUCCESS ", "Health check passed", "proj")
        kwargs = self.client.retain.call_args.kwargs
        self.assertIn("success", kwargs["content"])
        self.assertIn("Health check passed", kwargs["content"])
        self.assertEqual(kwargs["metadata"]["status"], "success")
        self.assertEqual(kwargs["metadata"]["project_id"], "proj")

    def test_empty_inputs_are_rejected_before_client_creation(self):
        with self.assertRaises(ValueError):
            store_project_knowledge("  ")
        with self.assertRaises(ValueError):
            store_deployment_incident("")
        with self.assertRaises(ValueError):
            store_deployment_outcome("success", " ")
        with self.assertRaises(ValueError):
            recall_project_knowledge(" ")
        self.make_client.assert_not_called()

    def test_invalid_status_is_rejected_without_sdk_call(self):
        with self.assertRaisesRegex(ValueError, "success.*failure"):
            store_deployment_outcome("pending", "Still running")
        self.make_client.assert_not_called()

    def test_recall_uses_configured_bank_and_search_query(self):
        self.assertEqual(recall_project_knowledge("service health"), "recalled")
        self.client.recall.assert_called_once_with(
            bank_id="deployment-memory", query="project knowledge: service health"
        )
        self.client.close.assert_called_once()

    def test_sdk_errors_are_wrapped_without_original_sensitive_text(self):
        self.client.recall.side_effect = RuntimeError("authorization failed: SECRET")
        with self.assertRaises(MemoryServiceError) as caught:
            recall_project_knowledge("deploy")
        self.assertNotIn("SECRET", str(caught.exception))
        self.assertIsNone(caught.exception.__cause__)
        self.client.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()
