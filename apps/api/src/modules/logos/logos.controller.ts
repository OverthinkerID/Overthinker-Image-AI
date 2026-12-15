import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler';
import { LogosService } from './logos.service';
import { LogoVaultToolsService } from './logoVaultTools.service';
import { requireAuth } from '../../middleware/tenantContext';

const logosService = new LogosService();
const vaultTools = new LogoVaultToolsService();

export async function uploadLogo(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      throw new AppError(400, 'MISSING_FILE', 'No logo file was uploaded under field "file".');
    }
    const isPrimary =
      req.body?.isPrimary === 'true' || req.body?.isPrimary === true ? true : undefined;

    const logo = await logosService.uploadOriginalLogo({
      projectId: String(req.params.id),
      file: req.file,
      isPrimary,
    });
    res.status(201).json({ data: logo });
  } catch (err) {
    next(err);
  }
}

export async function listLogos(req: Request, res: Response, next: NextFunction) {
  try {
    const logos = await logosService.listProjectLogos(String(req.params.id));
    res.json({ data: logos });
  } catch (err) {
    next(err);
  }
}

export async function setPrimaryLogo(req: Request, res: Response, next: NextFunction) {
  try {
    const logo = await logosService.setPrimaryLogo(String(req.params.id), String(req.params.logoId));
    res.json({ data: logo });
  } catch (err) {
    next(err);
  }
}

export async function verifyLogoIntegrity(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await vaultTools.verifyLogoIntegrity(String(req.params.id), String(req.params.logoId));
    res.json({ data: report });
  } catch (err) {
    next(err);
  }
}

export async function compareLogoVersions(req: Request, res: Response, next: NextFunction) {
  try {
    const a = String(req.query.a || '');
    const b = String(req.query.b || '');
    if (!a || !b) {
      throw new AppError(400, 'MISSING_QUERY_PARAMS', 'Query params "a" and "b" logo IDs are required.');
    }
    const diff = await vaultTools.compareLogoVersions(String(req.params.id), a, b);
    res.json({ data: diff });
  } catch (err) {
    next(err);
  }
}

export async function checkLogoReadability(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await vaultTools.checkLogoReadability(String(req.params.id), String(req.params.logoId));
    res.json({ data: report });
  } catch (err) {
    next(err);
  }
}

export async function vectorizeLogo(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await vaultTools.vectorizeLogoToSvg(String(req.params.id), String(req.params.logoId));
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function downloadFaviconPack(req: Request, res: Response, next: NextFunction) {
  try {
    const { filename, zipBuffer } = await vaultTools.generateFaviconPackage(
      String(req.params.id),
      String(req.params.logoId),
    );
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Length', zipBuffer.length);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(zipBuffer);
  } catch (err) {
    next(err);
  }
}

export async function inspectSanitizeSvg(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await vaultTools.inspectAndSanitizeSvg(String(req.params.id), String(req.params.logoId));
    res.json({ data: report });
  } catch (err) {
    next(err);
  }
}

export async function convertLogoMonochrome(req: Request, res: Response, next: NextFunction) {
  try {
    const mode = req.body?.mode === 'light' ? 'light' : 'dark';
    const result = await vaultTools.convertLogoMonochrome(String(req.params.id), String(req.params.logoId), mode);
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function generateBrandPattern(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await vaultTools.generateBrandPatternTile(
      String(req.params.id),
      String(req.params.logoId),
      req.body || {},
    );
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function serveLogoFile(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = requireAuth(req);
    const { logo, buffer } = await logosService.getLogoFile(String(req.params.logoId), auth.workspaceId, auth.userId, auth.workspaceRole);
    res.setHeader('Content-Type', logo.mimeType);
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const safeFilename = logo.originalFilename.replace(/[\u0000-\u001f\u007f"\\/]/g, '').slice(0, 180) || 'logo';
    res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
}
