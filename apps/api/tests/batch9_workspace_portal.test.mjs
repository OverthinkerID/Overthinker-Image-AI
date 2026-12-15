import assert from 'node:assert/strict';
import test from 'node:test';
import { prisma } from '../dist/db/client.js';
import { WorkspaceToolsService } from '../dist/modules/workspaces/workspaceTools.service.js';

test('Batch 9 (Fitur 81-90): Workspace Quota Summary & Client Portal Approval Summary', async () => {
  const tools = new WorkspaceToolsService();

  const owner = await prisma.user.upsert({
    where: { id: 'usr_local_owner' },
    update: {},
    create: { id: 'usr_local_owner', email: 'local@oia.studio', name: 'Local Owner', passwordHash: 'local' },
  });

  const workspace = await prisma.workspace.upsert({
    where: { id: 'ws_local_default' },
    update: {},
    create: { id: 'ws_local_default', name: 'Local Default', slug: 'local-default', ownerId: owner.id },
  });

  const quota = await tools.getWorkspaceQuotaSummary(workspace.id);
  assert.equal(quota.workspaceId, workspace.id);
  assert.ok(quota.usage.projects.limit >= 10);
  assert.ok(quota.usage.members.limit >= 3);

  const portalSummary = await tools.getPortalApprovalSummary(workspace.id);
  assert.equal(portalSummary.workspaceId, workspace.id);
  assert.ok(Array.isArray(portalSummary.grants));
});
