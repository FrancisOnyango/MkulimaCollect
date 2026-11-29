"""initial staging schema

Revision ID: 0001
Revises:
Create Date: 2026-11-29

"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "agents",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("email", sa.String(255), unique=True, nullable=False),
        sa.Column("password", sa.String(255), nullable=False),
        sa.Column("full_name", sa.String(255), nullable=False),
        sa.Column("institution_id", sa.Integer, nullable=False),
        sa.Column("institution_name", sa.String(255), nullable=False),
        sa.Column("role_name", sa.String(64), nullable=False, server_default="FIELD_AGENT"),
    )
    op.create_index("ix_agents_email", "agents", ["email"])

    op.create_table(
        "ingestion_mobile_devices",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("agent_id", sa.Integer, sa.ForeignKey("agents.id"), nullable=False),
        sa.Column("institution_id", sa.Integer, nullable=False),
        sa.Column("app_version", sa.String(32), nullable=True),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_seen_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_ingestion_mobile_devices_agent_id", "ingestion_mobile_devices", ["agent_id"])

    op.create_table(
        "ingestion_mobile_sessions",
        sa.Column("id", sa.String(128), primary_key=True),
        sa.Column("agent_id", sa.Integer, sa.ForeignKey("agents.id"), nullable=False),
        sa.Column("device_id", sa.String(64), nullable=True),
        sa.Column("refresh_token", sa.String(512), unique=True, nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_ingestion_mobile_sessions_agent_id", "ingestion_mobile_sessions", ["agent_id"])

    op.create_table(
        "ingestion_mobile_tasks",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("agent_id", sa.Integer, sa.ForeignKey("agents.id"), nullable=False),
        sa.Column("farmer_id", sa.String(64), nullable=True),
        sa.Column("type", sa.String(64), nullable=False),
        sa.Column("priority", sa.String(16), nullable=False, server_default="HIGH"),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("detail", sa.Text, nullable=True),
        sa.Column("due_date", sa.String(32), nullable=True),
        sa.Column("status", sa.String(32), nullable=False, server_default="OPEN"),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_ingestion_mobile_tasks_agent_id", "ingestion_mobile_tasks", ["agent_id"])

    op.create_table(
        "ingestion_mobile_sync_batches",
        sa.Column("id", sa.String(128), primary_key=True),
        sa.Column("agent_id", sa.Integer, sa.ForeignKey("agents.id"), nullable=False),
        sa.Column("institution_id", sa.Integer, nullable=False),
        sa.Column("device_id", sa.String(64), nullable=False),
        sa.Column("app_version", sa.String(32), nullable=True),
        sa.Column("client_time", sa.String(64), nullable=True),
        sa.Column("baseline_cursor", sa.String(128), nullable=True),
        sa.Column("server_cursor", sa.String(128), nullable=False),
        sa.Column("correlation_id", sa.String(64), unique=True, nullable=False),
        sa.Column("status", sa.String(32), nullable=False, server_default="accepted"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_ingestion_mobile_sync_batches_agent_id", "ingestion_mobile_sync_batches", ["agent_id"])
    op.create_index("ix_ingestion_mobile_sync_batches_device_id", "ingestion_mobile_sync_batches", ["device_id"])

    op.create_table(
        "ingestion_mobile_sync_items",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("batch_id", sa.String(128), sa.ForeignKey("ingestion_mobile_sync_batches.id"), nullable=False),
        sa.Column("local_id", sa.String(128), nullable=False),
        sa.Column("operation_id", sa.String(128), nullable=False),
        sa.Column("idempotency_key", sa.String(128), nullable=False),
        sa.Column("entity_type", sa.String(64), nullable=False),
        sa.Column("operation", sa.String(16), nullable=False),
        sa.Column("payload", sa.JSON, nullable=False),
        sa.Column("normalized_payload", sa.JSON, nullable=True),
        sa.Column("status", sa.String(32), nullable=False, server_default="RECEIVED"),
        sa.Column("server_entity_id", sa.String(64), nullable=True),
        sa.Column("server_version", sa.Integer, nullable=False, server_default="1"),
        sa.Column("warnings", sa.JSON, nullable=False),
        sa.Column("result_json", sa.JSON, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("idempotency_key", name="uq_sync_item_idempotency"),
    )
    op.create_index("ix_ingestion_mobile_sync_items_batch_id", "ingestion_mobile_sync_items", ["batch_id"])

    op.create_table(
        "ingestion_mobile_sync_conflicts",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("batch_id", sa.String(128), nullable=False),
        sa.Column("operation_id", sa.String(128), nullable=False),
        sa.Column("code", sa.String(64), nullable=False),
        sa.Column("message", sa.Text, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "ingestion_staging_records",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("source", sa.String(32), nullable=False, server_default="mkulimacollect"),
        sa.Column("institution_id", sa.Integer, nullable=False),
        sa.Column("field_officer_id", sa.Integer, nullable=False),
        sa.Column("device_id", sa.String(64), nullable=False),
        sa.Column("local_id", sa.String(128), nullable=False),
        sa.Column("idempotency_key", sa.String(128), nullable=False),
        sa.Column("entity_type", sa.String(64), nullable=False),
        sa.Column("schema_version", sa.String(64), nullable=True),
        sa.Column("payload_json", sa.JSON, nullable=False),
        sa.Column("validation_status", sa.String(32), nullable=False, server_default="RECEIVED"),
        sa.Column("review_status", sa.String(32), nullable=False, server_default="pending"),
        sa.Column("lifecycle_status", sa.String(32), nullable=False, server_default="RECEIVED"),
        sa.Column("farmer_local_id", sa.String(128), nullable=True),
        sa.Column("captured_at", sa.String(64), nullable=True),
        sa.Column("synced_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("approved_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("institution_id", "local_id", "entity_type", name="uq_staging_local_entity"),
    )
    op.create_index("ix_ingestion_staging_records_institution_id", "ingestion_staging_records", ["institution_id"])
    op.create_index("ix_ingestion_staging_records_farmer_local_id", "ingestion_staging_records", ["farmer_local_id"])

    op.create_table(
        "ingestion_mobile_evidence_uploads",
        sa.Column("evidence_id", sa.String(64), primary_key=True),
        sa.Column("institution_id", sa.Integer, nullable=False),
        sa.Column("agent_id", sa.Integer, nullable=False),
        sa.Column("local_entity_id", sa.String(128), nullable=False),
        sa.Column("entity_type", sa.String(64), nullable=False, server_default="evidence"),
        sa.Column("evidence_type", sa.String(64), nullable=False),
        sa.Column("mime_type", sa.String(128), nullable=False),
        sa.Column("file_size_bytes", sa.Integer, nullable=False),
        sa.Column("sha256", sa.String(128), nullable=True),
        sa.Column("storage_path", sa.Text, nullable=True),
        sa.Column("s3_quarantine_key", sa.Text, nullable=True),
        sa.Column("s3_evidence_key", sa.Text, nullable=True),
        sa.Column("status", sa.String(32), nullable=False, server_default="authorized"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("finalized_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_ingestion_mobile_evidence_uploads_institution_id", "ingestion_mobile_evidence_uploads", ["institution_id"])

    op.create_table(
        "ingestion_identity_candidates",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("institution_id", sa.Integer, nullable=False),
        sa.Column("local_id", sa.String(128), nullable=False),
        sa.Column("match_signal", sa.String(64), nullable=False),
        sa.Column("existing_msid", sa.String(64), nullable=True),
        sa.Column("confidence", sa.String(32), nullable=False, server_default="review"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "ingestion_canonicalization_results",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("staging_id", sa.Integer, nullable=False),
        sa.Column("entity_type", sa.String(64), nullable=False),
        sa.Column("msid", sa.String(64), nullable=True),
        sa.Column("platform_id", sa.String(64), nullable=False),
        sa.Column("lineage", sa.JSON, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_ingestion_canonicalization_results_platform_id", "ingestion_canonicalization_results", ["platform_id"])

    op.create_table(
        "ingestion_audit_events",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("actor_id", sa.Integer, nullable=True),
        sa.Column("action", sa.String(64), nullable=False),
        sa.Column("entity_type", sa.String(64), nullable=False),
        sa.Column("entity_id", sa.String(128), nullable=False),
        sa.Column("detail", sa.JSON, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "platform_farmers",
        sa.Column("msid", sa.String(64), primary_key=True),
        sa.Column("institution_id", sa.Integer, nullable=False),
        sa.Column("local_id", sa.String(128), nullable=False),
        sa.Column("display_name", sa.String(255), nullable=True),
        sa.Column("national_id_hash", sa.String(128), nullable=True),
        sa.Column("phone_hash", sa.String(128), nullable=True),
        sa.Column("payload", sa.JSON, nullable=False),
        sa.Column("source_staging_id", sa.Integer, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_platform_farmers_institution_id", "platform_farmers", ["institution_id"])
    op.create_index("ix_platform_farmers_national_id_hash", "platform_farmers", ["national_id_hash"])

    op.create_table(
        "platform_farms",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("msid", sa.String(64), nullable=False),
        sa.Column("institution_id", sa.Integer, nullable=False),
        sa.Column("local_id", sa.String(128), nullable=False),
        sa.Column("payload", sa.JSON, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_platform_farms_msid", "platform_farms", ["msid"])

    op.create_table(
        "platform_enterprises",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("msid", sa.String(64), nullable=False),
        sa.Column("farm_id", sa.String(64), nullable=True),
        sa.Column("sector_id", sa.String(64), nullable=True),
        sa.Column("payload", sa.JSON, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_platform_enterprises_msid", "platform_enterprises", ["msid"])

    op.create_table(
        "platform_records",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("msid", sa.String(64), nullable=True),
        sa.Column("kind", sa.String(64), nullable=False),
        sa.Column("payload", sa.JSON, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_platform_records_msid", "platform_records", ["msid"])
    op.create_index("ix_platform_records_kind", "platform_records", ["kind"])

    op.create_table(
        "platform_score_jobs",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("msid", sa.String(64), nullable=False),
        sa.Column("status", sa.String(32), nullable=False, server_default="queued"),
        sa.Column("forwarded", sa.Boolean, nullable=False, server_default="false"),
        sa.Column("detail", sa.JSON, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_platform_score_jobs_msid", "platform_score_jobs", ["msid"])

    op.create_table(
        "ingestion_promotion_outbox",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("msid", sa.String(64), nullable=False),
        sa.Column("score", sa.Boolean, nullable=False, server_default="false"),
        sa.Column("source_staging_id", sa.Integer, nullable=True),
        sa.Column("status", sa.String(32), nullable=False, server_default="pending"),
        sa.Column("attempts", sa.Integer, nullable=False, server_default="0"),
        sa.Column("last_error", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("promoted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_ingestion_promotion_outbox_msid", "ingestion_promotion_outbox", ["msid"])


def downgrade() -> None:
    op.drop_table("ingestion_promotion_outbox")
    op.drop_table("platform_score_jobs")
    op.drop_table("platform_records")
    op.drop_table("platform_enterprises")
    op.drop_table("platform_farms")
    op.drop_table("platform_farmers")
    op.drop_table("ingestion_audit_events")
    op.drop_table("ingestion_canonicalization_results")
    op.drop_table("ingestion_identity_candidates")
    op.drop_table("ingestion_mobile_evidence_uploads")
    op.drop_table("ingestion_staging_records")
    op.drop_table("ingestion_mobile_sync_conflicts")
    op.drop_table("ingestion_mobile_sync_items")
    op.drop_table("ingestion_mobile_sync_batches")
    op.drop_table("ingestion_mobile_tasks")
    op.drop_table("ingestion_mobile_sessions")
    op.drop_table("ingestion_mobile_devices")
    op.drop_table("agents")
