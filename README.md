# RaceTrac Enterprise DataHub

**Discover. Understand. Access.**

RaceTrac Enterprise DataHub is a polished enterprise data marketplace and governed access portal for Databricks. It lets employees find business data without knowing catalog or table names, understand trust and ownership, inspect safe synthetic examples, see effective access, and request the correct enterprise entitlement through a ServiceNow-shaped workflow.

The demo is fully local and requires no Databricks, Unity Catalog, identity, or ServiceNow credentials.

## Run locally

```bash
npm install
npm run dev
```

Set `NEXT_PUBLIC_DEMO_MODE=true` to make demo intent explicit. Demo mode is the default when no real integration adapters are configured.

## Core demo flows

1. Search for **customer churn**, open **Customer Churn Features**, inspect certification, quality, columns, synthetic preview, lineage, and the Access tab. Access is explained as `SELECT` through `GRP-CUSTOMER-ANALYTICS-READ`.
2. Search for **payment transactions**, open the dataset, and request access. Use at least 30 characters for the justification. Sarah Chen is excluded because she already has a pending request; Alex Morgan and Michael Davis are included. The mock ServiceNow result is `REQ0012847`.
3. Open **Access Requests** to track approvals, provisioning, and verification.
4. Open **Admin** to inspect governance coverage and the `REQ0013012` reconciliation mismatch.

Favorites persist in browser storage. All other integrations are deterministic mock services for a safe, repeatable demo.

The request drawer supports four governed access levels mapped to Unity Catalog privileges:

- **Browse schema:** `USE CATALOG`, `USE SCHEMA`
- **Read data:** browse privileges plus `SELECT`
- **Write data:** read privileges plus `MODIFY`
- **Manage objects:** `CREATE TABLE`, `SELECT`, and `MODIFY` in addition to catalog/schema use

Write and manage requests are treated as elevated access and add Platform Admin approval and stronger provisioning verification.

## Architecture

```text
                    Enterprise Identity
                    Entra ID / Okta
                           |
                           v
                 +--------------------+
                 |      DataHub       |
                 | Search / Metadata  |
                 | Synthetic Preview  |
                 | Access UX          |
                 +---------+----------+
                           |
         +-----------------+------------------+
         |                 |                  |
         v                 v                  v
  Unity Catalog      Entitlement Engine    Directory
  metadata/lineage          |               users/groups
                            v
                       ServiceNow
                            |
                      Approval Policy
                            |
                    Group Provisioning
                            |
                    Databricks Access
                            |
                     Reconciliation
```

System responsibilities remain separate:

- **DataHub:** discovery, metadata UX, synthetic previews, access interpretation, request orchestration, and lifecycle visibility.
- **Unity Catalog / Databricks:** real data, metadata, grants, ownership, classifications, lineage, and governance.
- **ServiceNow:** request records, approvals, audit trail, ticket state, and official workflow notifications.
- **Identity:** authentication, people, profiles, group memberships.
- **Provisioning:** approved entitlement assignment, group membership, and verification.

## Discovery security model

DataHub models four distinct capabilities:

```text
DISCOVER  User can know the dataset exists.
DESCRIBE  User can view allowed metadata and schema.
PREVIEW   User can view generated synthetic examples only.
QUERY     User can access actual data in Databricks.
```

Visibility in DataHub never implies `SELECT`. Metadata sensitivity policies can hide restricted annotations and disable preview independently of query access.

## Entitlement architecture

```text
Dataset
  -> Access Package
  -> Enterprise Group
  -> Approval Policy
  -> ServiceNow REQ / RITM
  -> Group Provisioning
  -> Databricks Verification
  -> Reconciliation
```

Group-based provisioning is the primary model. Requests resolve a configured entitlement; they do not create arbitrary individual grants. The backend re-evaluates the dataset, allowed duration, requester-for-others policy, existing access, pending requests, and group mapping before submission.

## Search ranking

The demo ranking is deterministic and replaceable by a semantic search adapter:

```text
Exact friendly-name match       +100
Data product match               +90
Friendly-name partial match      +70
Certified dataset                +30
Domain match                     +25
Description match                +20
Column or tag match              +15
Deprecated dataset               -50
Known quality issue              -20
```

## Synthetic previews

The portal never reads production rows for previews. Example records are generated from column names, types, classifications, and semantic hints. Sensitive fields use obvious tokens such as `TOKEN-ACC-1001`; no real SSN, bank account, diagnosis, salary, or PHI values are present.

The future service boundary is:

```ts
interface SyntheticDataService {
  generatePreview(
    columns: ColumnMetadata[],
    rowCount?: number
  ): Promise<Record<string, unknown>[]>;
}
```

## Unity Catalog integration

A production metadata adapter would retrieve catalogs, schemas, tables, views, columns, comments, owners, tags, classifications, grants, quality signals, and lineage. Dataset IDs must be resolved server-side against allowed Unity Catalog assets. Workspace and metastore are explicit fields, so the design does not assume a single Databricks workspace.

## ServiceNow integration

```text
DataHub backend
      |
ServiceNow REST API
      |
Catalog item
      |
REQ / RITM
      |
Approval workflow
```

Only normalized server-side payloads are sent. UI components never receive ServiceNow credentials. A production adapter implements request creation and status lookup while preserving ServiceNow as the system of record.

## Identity and provisioning

The mock Alex Morgan identity can be replaced by Entra ID, Okta, or another corporate directory behind an `IdentityService`. Multi-user rules allow self, direct reports, and same-department coworkers in demo mode.

After approval, provisioning resolves the configured group, adds the eligible users, verifies membership, verifies effective Databricks privileges, then marks fulfillment. Approval alone is never treated as proof of access.

## Reconciliation

Reconciliation compares approved intent with actual group membership and effective Databricks privileges. It detects approved-but-unprovisioned access, stale request status, removed memberships, changed entitlements, deleted datasets, expired access still present, and access granted without a fulfilled ServiceNow record.

## Security

- Integration secrets are server-side only; never place them in `NEXT_PUBLIC_*`.
- All mutation payloads should be validated with Zod at the server boundary.
- Search input is normalized and treated as data, never executable syntax.
- Authorization and entitlement resolution run server-side and do not trust client access badges.
- Requested users are re-evaluated at submission to prevent privilege escalation and duplicates.
- Databricks and ServiceNow credentials and tokens are never exposed to the browser.
- Production records are never queried for previews.
