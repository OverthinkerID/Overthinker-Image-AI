import { Router, type Request } from 'express';
import multer from 'multer';
import { ImageEditorService } from './imageEditor.service';
import { ImageEditorProviderAdapter } from './imageEditorProvider.adapter';
import { ImageProcessingService } from './imageProcessing.service';
import { ImageEditorPresetsService } from './imageEditorPresets.service';
import { requireAuth } from '../../middleware/tenantContext';

const service = new ImageEditorService();
const adapter = new ImageEditorProviderAdapter();
const proc = new ImageProcessingService();
const presetsService = new ImageEditorPresetsService();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });
const p = (req: Request, key: string) => String((req.params as Record<string, string | string[]>)[key] || '');

export const imageEditorRouter = Router({ mergeParams: true });

imageEditorRouter.get('/capabilities', (_req, res) => {
  res.json({ data: adapter.listCapabilities() });
});

imageEditorRouter.get('/projects', async (req, res, next) => {
  try { res.json({ data: await service.listProjects(requireAuth(req).workspaceId, p(req, 'id')) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: { message: 'Image file is required under field "file".' } });
    res.status(201).json({ data: await service.createFromUpload(requireAuth(req).workspaceId, p(req, 'id'), requireAuth(req).userId, req.file, req.body?.title) });
  } catch (e) { next(e); }
});

imageEditorRouter.get('/projects/:editingProjectId', async (req, res, next) => {
  try { res.json({ data: await service.getProject(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId')) }); } catch (e) { next(e); }
});

imageEditorRouter.get('/projects/:editingProjectId/versions/:version/file', async (req, res, next) => {
  try {
    const { version, buffer } = await service.readVersionBuffer(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), Number(p(req, 'version')));
    res.setHeader('Content-Type', version.mimeType);
    res.send(buffer);
  } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/manual-edit', async (req, res, next) => {
  try { res.status(201).json({ data: await service.applyManualEdit(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/masks', async (req, res, next) => {
  try { res.status(201).json({ data: await service.saveMask(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/protected-regions', async (req, res, next) => {
  try { res.status(201).json({ data: await service.addProtectedRegion(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/composite-logo', async (req, res, next) => {
  try { res.status(201).json({ data: await service.compositeProtectedLogo(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/background', async (req, res, next) => {
  try { res.status(201).json({ data: await service.runBackgroundEdit(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/generative-edit', async (req, res, next) => {
  try { res.status(201).json({ data: await service.runGenerativeEdit(requireAuth(req).workspaceId, p(req, 'id'), requireAuth(req).userId, p(req, 'editingProjectId'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/enhance', async (req, res, next) => {
  try { res.status(201).json({ data: await service.runUpscaleOrEnhance(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/jobs/:jobId/cancel', async (req, res, next) => {
  try { res.json({ data: await service.cancelJob(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'jobId')) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/comparisons', async (req, res, next) => {
  try { res.status(201).json({ data: await service.createComparison(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/export', async (req, res, next) => {
  try {
    const { buffer } = await service.readVersionBuffer(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body?.version ? Number(req.body.version) : undefined);
    const fmt = (['PNG', 'JPG', 'WEBP'].includes(String(req.body?.format)) ? req.body.format : 'PNG') as 'PNG' | 'JPG' | 'WEBP';
    const out = await proc.exportImage(buffer, fmt);
    res.setHeader('Content-Type', out.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="edited-image.${out.ext}"`);
    res.send(out.buffer);
  } catch (e) { next(e); }
});

imageEditorRouter.get('/workflows', async (req, res, next) => {
  try { res.json({ data: await service.listWorkflows(requireAuth(req).workspaceId, p(req, 'id')) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/workflows', async (req, res, next) => {
  try { res.status(201).json({ data: await service.createCustomWorkflow(requireAuth(req).workspaceId, p(req, 'id'), req.body) }); } catch (e) { next(e); }
});

imageEditorRouter.post('/workflows/:workflowId/batch', async (req, res, next) => {
  try { res.json({ data: await service.runBatchWorkflow(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'workflowId'), req.body?.editingProjectIds || []) }); } catch (e) { next(e); }
});

imageEditorRouter.get('/presets', (_req, res) => {
  res.json({ data: presetsService.listPresets() });
});

imageEditorRouter.post('/projects/:editingProjectId/aspect-preset', async (req, res, next) => {
  try {
    const out = await presetsService.applyAspectPreset(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body || {});
    res.setHeader('Content-Type', out.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${out.preset.toLowerCase()}.png"`);
    res.send(out.buffer);
  } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/color-grade', async (req, res, next) => {
  try {
    const out = await presetsService.applyBrandColorGrade(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body || {});
    res.setHeader('Content-Type', out.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${out.grade.toLowerCase()}.png"`);
    res.send(out.buffer);
  } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/batch-watermark', async (req, res, next) => {
  try {
    const out = await presetsService.batchResizeAndWatermark(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body || {});
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${out.filename}"`);
    res.send(out.zipBuffer);
  } catch (e) { next(e); }
});

imageEditorRouter.get('/projects/:editingProjectId/histogram-dpi', async (req, res, next) => {
  try {
    const version = req.query.version ? Number(req.query.version) : undefined;
    res.json({ data: await presetsService.inspectHistogramAndDpi(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), version) });
  } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/operation-graph', async (req, res, next) => {
  try {
    const ops = Array.isArray(req.body?.operations) ? req.body.operations : [];
    const out = await presetsService.executeOperationGraph(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), ops, req.body?.version ? Number(req.body.version) : undefined);
    res.setHeader('Content-Type', out.mimeType);
    res.setHeader('X-Applied-Operations', out.appliedOperations.join(','));
    res.send(out.buffer);
  } catch (e) { next(e); }
});

imageEditorRouter.post('/projects/:editingProjectId/die-cut-sticker', async (req, res, next) => {
  try {
    const out = await presetsService.generateDieCutSticker(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), req.body || {});
    res.setHeader('Content-Type', out.mimeType);
    res.setHeader('Content-Disposition', 'inline; filename="die-cut-sticker.png"');
    res.send(out.buffer);
  } catch (e) { next(e); }
});

imageEditorRouter.get('/projects/:editingProjectId/export-estimates', async (req, res, next) => {
  try {
    const version = req.query.version ? Number(req.query.version) : undefined;
    res.json({ data: await presetsService.estimateExportSizes(requireAuth(req).workspaceId, p(req, 'id'), p(req, 'editingProjectId'), version) });
  } catch (e) { next(e); }
});
