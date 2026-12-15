import { Router } from 'express';
import { logoUploadMiddleware } from '../../middleware/upload';
import {
  checkLogoReadability,
  compareLogoVersions,
  convertLogoMonochrome,
  downloadFaviconPack,
  generateBrandPattern,
  inspectSanitizeSvg,
  listLogos,
  serveLogoFile,
  setPrimaryLogo,
  uploadLogo,
  vectorizeLogo,
  verifyLogoIntegrity,
} from './logos.controller';

export const projectLogosRouter = Router({ mergeParams: true });
projectLogosRouter.get('/', listLogos);
projectLogosRouter.post('/', logoUploadMiddleware.single('file'), uploadLogo);
projectLogosRouter.get('/compare', compareLogoVersions);
projectLogosRouter.patch('/:logoId/primary', setPrimaryLogo);
projectLogosRouter.get('/:logoId/verify', verifyLogoIntegrity);
projectLogosRouter.get('/:logoId/readability', checkLogoReadability);
projectLogosRouter.get('/:logoId/svg-inspect', inspectSanitizeSvg);
projectLogosRouter.post('/:logoId/vectorize', vectorizeLogo);
projectLogosRouter.post('/:logoId/monochrome', convertLogoMonochrome);
projectLogosRouter.post('/:logoId/pattern-tile', generateBrandPattern);
projectLogosRouter.post('/:logoId/favicon-pack', downloadFaviconPack);

export const logosRouter = Router();
logosRouter.get('/:logoId/file', serveLogoFile);
