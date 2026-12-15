import { Router } from 'express';
import { attachAuthContext, requirePermission, requireAuth } from '../../middleware/tenantContext';
import { ClientPortalService } from './portal.service';
import { WorkspaceToolsService } from '../workspaces/workspaceTools.service';

const portalService = new ClientPortalService();
const wsTools = new WorkspaceToolsService();
export const portalRouter = Router();

portalRouter.use(attachAuthContext);

portalRouter.post('/access', requirePermission('clients:manage'), async (req, res, next) => {
  try { res.status(201).json({ data: await portalService.grantAccess(requireAuth(req).workspaceId, requireAuth(req).userId, req.body) }); } catch (e) { next(e); }
});

portalRouter.get('/projects', async (req, res, next) => {
  try { res.json({ data: await portalService.listSharedProjectsForClient(requireAuth(req).workspaceId, requireAuth(req).userId) }); } catch (e) { next(e); }
});

portalRouter.get('/projects/:projectId', async (req, res, next) => {
  try {
    const isStaff = requireAuth(req).workspaceRole !== 'CLIENT';
    res.json({ data: await portalService.getPortalProjectView(requireAuth(req).workspaceId, requireAuth(req).userId, String(req.params.projectId), isStaff) });
  } catch (e) { next(e); }
});

portalRouter.post('/projects/:projectId/decisions', async (req, res, next) => {
  try {
    const isStaff = requireAuth(req).workspaceRole !== 'CLIENT';
    res.status(201).json({ data: await portalService.submitClientDecision(requireAuth(req).workspaceId, requireAuth(req).userId, String(req.params.projectId), req.body, isStaff) });
  } catch (e) { next(e); }
});

portalRouter.get('/summary', requirePermission('clients:manage'), async (req, res, next) => {
  try { res.json({ data: await wsTools.getPortalApprovalSummary(requireAuth(req).workspaceId) }); } catch (e) { next(e); }
});
