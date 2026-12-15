import { Router, type Request } from 'express';
import { requireAuth, requirePermission } from '../../middleware/tenantContext';
import { EcosystemSyncService, type EcosystemTarget } from './ecosystemSync.service';
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from './projects.controller';

export const projectsRouter = Router();
const ecosystemSync = new EcosystemSyncService();

projectsRouter.get('/', requirePermission('projects:view'), listProjects);
projectsRouter.post('/', requirePermission('projects:create'), createProject);
projectsRouter.get('/:id', requirePermission('projects:view'), getProject);
projectsRouter.patch('/:id', requirePermission('projects:edit'), updateProject);
projectsRouter.delete('/:id', requirePermission('projects:edit'), deleteProject);

// Pilar 10 #916-919: Overthinker Ecosystem Sync Exporter
projectsRouter.get('/:id/ecosystem-sync', requirePermission('projects:view'), async (req: Request, res, next) => {
  try {
    const rawTarget = req.query.target ? String(req.query.target).toUpperCase() : undefined;
    const validTargets: EcosystemTarget[] = ['OVERTHINKER_REELS', 'AI_THUMBNAIL_STUDIO', 'OVERTHINKER_VOICE_ENGINE', 'OVERNOTCH'];
    const target = rawTarget && validTargets.includes(rawTarget as EcosystemTarget) ? (rawTarget as EcosystemTarget) : undefined;
    const data = await ecosystemSync.buildEcosystemSyncPayload(requireAuth(req).workspaceId, String(req.params.id), target);
    res.json({ data });
  } catch (e) {
    next(e);
  }
});
