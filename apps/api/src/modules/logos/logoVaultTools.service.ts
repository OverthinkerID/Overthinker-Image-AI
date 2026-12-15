import crypto from 'node:crypto';
import archiver from 'archiver';
import sharp from 'sharp';
import { prisma } from '../../db/client';
import { env } from '../../config/appConfig';
import { AppError } from '../../middleware/errorHandler';
import { LocalStorageService } from '../../services/storage.service';

const storage = new LocalStorageService(env.storageRoot);

function escXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export class LogoVaultToolsService {
  private async loadLogoOrThrow(projectId: string, logoId: string) {
    const logo = await prisma.logoAsset.findFirst({
      where: { id: logoId, projectId },
      include: { project: true },
    });
    if (!logo) {
      throw new AppError(404, 'LOGO_NOT_FOUND', `Logo "${logoId}" not found in project "${projectId}".`);
    }
    const buffer = await storage.readLogo(logo.storagePath);
    return { logo, buffer };
  }

  /** Fitur 1: SHA-256 Vault Integrity Verification */
  async verifyLogoIntegrity(projectId: string, logoId: string) {
    const { logo, buffer } = await this.loadLogoOrThrow(projectId, logoId);
    const computedSha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    const sizeMatches = buffer.length === logo.fileSize;
    const hashMatches = computedSha256 === logo.sha256;

    return {
      logoId: logo.id,
      projectId,
      originalFilename: logo.originalFilename,
      storedSha256: logo.sha256,
      computedSha256,
      storedFileSize: logo.fileSize,
      actualFileSize: buffer.length,
      intact: hashMatches && sizeMatches,
      verifiedAt: new Date().toISOString(),
    };
  }

  /** Fitur 10: Versioned Brand Snapshot Comparison */
  async compareLogoVersions(projectId: string, logoAId: string, logoBId: string) {
    const [a, b] = await Promise.all([
      this.loadLogoOrThrow(projectId, logoAId),
      this.loadLogoOrThrow(projectId, logoBId),
    ]);

    const [metaA, metaB] = await Promise.all([
      sharp(a.buffer).metadata(),
      sharp(b.buffer).metadata(),
    ]);

    const widthA = metaA.width || 0;
    const heightA = metaA.height || 0;
    const widthB = metaB.width || 0;
    const heightB = metaB.height || 0;

    return {
      projectId,
      identicalHash: a.logo.sha256 === b.logo.sha256,
      sizeDeltaBytes: b.logo.fileSize - a.logo.fileSize,
      left: {
        id: a.logo.id,
        filename: a.logo.originalFilename,
        mimeType: a.logo.mimeType,
        fileSize: a.logo.fileSize,
        sha256: a.logo.sha256,
        width: widthA,
        height: heightA,
        aspectRatio: heightA > 0 ? Number((widthA / heightA).toFixed(3)) : null,
        isPrimary: a.logo.isPrimary,
        createdAt: a.logo.createdAt,
      },
      right: {
        id: b.logo.id,
        filename: b.logo.originalFilename,
        mimeType: b.logo.mimeType,
        fileSize: b.logo.fileSize,
        sha256: b.logo.sha256,
        width: widthB,
        height: heightB,
        aspectRatio: heightB > 0 ? Number((widthB / heightB).toFixed(3)) : null,
        isPrimary: b.logo.isPrimary,
        createdAt: b.logo.createdAt,
      },
    };
  }

  /** Fitur 9: Clear Space (1x) & Minimum Size Readability Checker */
  async checkLogoReadability(projectId: string, logoId: string) {
    const { logo, buffer } = await this.loadLogoOrThrow(projectId, logoId);
    const meta = await sharp(buffer).metadata();
    const width = meta.width || 512;
    const height = meta.height || 512;
    const minDim = Math.min(width, height);
    const clearSpaceUnitPx = Math.max(8, Math.round(minDim * 0.125));

    const sizes = [16, 24, 32] as const;
    const scaleChecks = await Promise.all(
      sizes.map(async (size) => {
        const { data } = await sharp(buffer)
          .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });

        let visiblePixels = 0;
        let lumSum = 0;
        let lumSqSum = 0;
        for (let i = 0; i < data.length; i += 4) {
          const alpha = data[i + 3];
          if (alpha > 20) {
            visiblePixels++;
            const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
            lumSum += lum;
            lumSqSum += lum * lum;
          }
        }
        const coverage = visiblePixels / (size * size);
        const meanLum = visiblePixels > 0 ? lumSum / visiblePixels : 0;
        const stdDev = visiblePixels > 0 ? Math.sqrt(Math.max(0, lumSqSum / visiblePixels - meanLum * meanLum)) : 0;
        const status = coverage >= 0.08 && stdDev >= 12 ? 'PASS' : coverage >= 0.04 ? 'WARN' : 'FAIL';

        return {
          sizePx: size,
          coverageRatio: Number(coverage.toFixed(3)),
          contrastStdDev: Number(stdDev.toFixed(1)),
          status,
        };
      }),
    );

    const overallStatus = scaleChecks.every((c) => c.status === 'PASS')
      ? 'PASS'
      : scaleChecks.some((c) => c.status === 'FAIL')
        ? 'FAIL'
        : 'WARN';

    return {
      logoId: logo.id,
      dimensions: { width, height },
      aspectRatio: height > 0 ? Number((width / height).toFixed(3)) : 1,
      clearSpace: {
        rule: '1x minimum margin around core emblem',
        recommendedMarginPx: clearSpaceUnitPx,
        safeCanvasWidth: width + clearSpaceUnitPx * 2,
        safeCanvasHeight: height + clearSpaceUnitPx * 2,
      },
      minimumDigitalSizePx: 24,
      minimumPrintWidthMm: 25,
      scaleChecks,
      overallStatus,
    };
  }

  /** Fitur 6: Multi-Format Clean Semantic SVG Vectorizer */
  async vectorizeLogoToSvg(projectId: string, logoId: string) {
    const { logo, buffer } = await this.loadLogoOrThrow(projectId, logoId);
    const brandTitle = escXml(logo.project.name || 'OIA Brand Logo');

    let svgContent: string;
    if (logo.mimeType === 'image/svg+xml') {
      const raw = buffer.toString('utf8').trim();
      svgContent = raw.includes('<title')
        ? raw
        : raw.replace(
            /<svg([^>]*)>/i,
            `<svg$1 role="img" aria-labelledby="logo-title logo-desc">\n  <title id="logo-title">${brandTitle}</title>\n  <desc id="logo-desc">Vectorized clean logo asset for ${brandTitle}.</desc>`,
          );
    } else {
      const grid = 32;
      const cell = 16; // 32 * 16 = 512x512 viewBox
      const { data } = await sharp(buffer)
        .resize(grid, grid, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const rects: string[] = [];
      for (let y = 0; y < grid; y++) {
        let x = 0;
        while (x < grid) {
          const idx = (y * grid + x) * 4;
          const a = data[idx + 3];
          if (a < 40) {
            x++;
            continue;
          }
          // Quantize RGB to 16-step buckets for clean flat vector runs
          const r = Math.min(255, Math.round(data[idx] / 16) * 16);
          const g = Math.min(255, Math.round(data[idx + 1] / 16) * 16);
          const b = Math.min(255, Math.round(data[idx + 2] / 16) * 16);
          const hex = rgbToHex(r, g, b);

          let run = 1;
          while (x + run < grid) {
            const nIdx = (y * grid + x + run) * 4;
            if (data[nIdx + 3] < 40) break;
            const nr = Math.min(255, Math.round(data[nIdx] / 16) * 16);
            const ng = Math.min(255, Math.round(data[nIdx + 1] / 16) * 16);
            const nb = Math.min(255, Math.round(data[nIdx + 2] / 16) * 16);
            if (rgbToHex(nr, ng, nb) !== hex) break;
            run++;
          }
          rects.push(
            `    <rect x="${x * cell}" y="${y * cell}" width="${run * cell}" height="${cell}" fill="${hex}" />`,
          );
          x += run;
        }
      }

      svgContent = [
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="logo-title logo-desc">`,
        `  <title id="logo-title">${brandTitle}</title>`,
        `  <desc id="logo-desc">Self-contained vectorized SVG generated from ${escXml(logo.originalFilename)}.</desc>`,
        `  <g id="logo-icon">`,
        ...rects,
        `  </g>`,
        `</svg>`,
      ].join('\n');
    }

    const saved = await storage.saveProjectScopedAsset({
      projectId,
      folder: 'variations',
      filename: `vectorized-${logo.id}.svg`,
      buffer: Buffer.from(svgContent, 'utf8'),
    });

    const asset = await prisma.brandAsset.create({
      data: {
        projectId,
        name: `${logo.project.name} · Vectorized SVG`,
        category: 'LOGO_VARIATION',
        assetType: 'SVG',
        storagePath: saved.storagePath,
        mimeType: 'image/svg+xml',
        width: 512,
        height: 512,
        version: 1,
        aiProvider: 'oia-vectorizer',
      },
    });

    return {
      asset,
      svgContent,
    };
  }

  /** Fitur 8: Favicon & App Icon Packager (ZIP Buffer) */
  async generateFaviconPackage(projectId: string, logoId: string): Promise<{ filename: string; zipBuffer: Buffer }> {
    const { logo, buffer } = await this.loadLogoOrThrow(projectId, logoId);
    const targets = [
      { name: 'favicon-16x16.png', size: 16 },
      { name: 'favicon-32x32.png', size: 32 },
      { name: 'apple-touch-icon-180x180.png', size: 180 },
      { name: 'android-chrome-192x192.png', size: 192 },
      { name: 'android-chrome-512x512.png', size: 512 },
    ];

    const rendered = await Promise.all(
      targets.map(async (t) => ({
        name: t.name,
        buf: await sharp(buffer)
          .resize(t.size, t.size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .png()
          .toBuffer(),
      })),
    );

    const manifest = JSON.stringify(
      {
        name: logo.project.name,
        short_name: logo.project.name.slice(0, 12),
        icons: [
          { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
        theme_color: '#10120F',
        background_color: '#10120F',
        display: 'standalone',
      },
      null,
      2,
    );

    const zipBuffer = await new Promise<Buffer>((resolve, reject) => {
      const archive = archiver('zip', { zlib: { level: 9 } });
      const chunks: Buffer[] = [];
      archive.on('data', (c: Buffer) => chunks.push(c));
      archive.on('end', () => resolve(Buffer.concat(chunks)));
      archive.on('error', reject);

      for (const item of rendered) {
        archive.append(item.buf, { name: item.name });
      }
      archive.append(manifest, { name: 'site.webmanifest' });
      if (logo.mimeType === 'image/svg+xml') {
        archive.append(buffer, { name: 'icon.svg' });
      }
      void archive.finalize();
    });

    const safeSlug = (logo.project.name || 'oia')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    return {
      filename: `${safeSlug || 'oia'}-favicon-pack.zip`,
      zipBuffer,
    };
  }

  /** Pilar 2 (#104, #105, #132): Deep SVG Metadata Inspector & Security Sanitizer */
  async inspectAndSanitizeSvg(projectId: string, logoId: string) {
    const { logo, buffer } = await this.loadLogoOrThrow(projectId, logoId);
    if (logo.mimeType !== 'image/svg+xml') {
      throw new AppError(400, 'NOT_AN_SVG', 'SVG inspector & sanitizer only applies to SVG logo assets.');
    }

    const raw = buffer.toString('utf8');
    const viewBoxMatch = raw.match(/viewBox\s*=\s*["']([^"']+)["']/i);
    const widthMatch = raw.match(/<svg[^>]*\bwidth\s*=\s*["']([^"']+)["']/i);
    const heightMatch = raw.match(/<svg[^>]*\bheight\s*=\s*["']([^"']+)["']/i);

    const countTag = (tag: string) => (raw.match(new RegExp(`<${tag}\\b`, 'gi')) || []).length;
    const fontFamilies = Array.from(
      new Set(
        Array.from(raw.matchAll(/font-family\s*[:=]\s*["']?([^;"'<>]+)/gi)).map((m) => m[1].trim()),
      ),
    );

    const securityFindings: string[] = [];
    if (/<script\b/i.test(raw)) securityFindings.push('Contains <script> tag');
    if (/<foreignObject\b/i.test(raw)) securityFindings.push('Contains <foreignObject> tag');
    if (/\son[a-z]+\s*=/i.test(raw)) securityFindings.push('Contains inline event handler (on*)');
    if (/javascript\s*:/i.test(raw)) securityFindings.push('Contains javascript: URI');

    let sanitized = raw
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject\b[^>]*>[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript\s*:/gi, 'blocked:')
      .replace(/<(metadata|sodipodi:namedview)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (!sanitized.includes('xmlns="http://www.w3.org/2000/svg"')) {
      sanitized = sanitized.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    return {
      logoId: logo.id,
      metadata: {
        viewBox: viewBoxMatch?.[1] || null,
        width: widthMatch?.[1] || null,
        height: heightMatch?.[1] || null,
        elementCounts: {
          path: countTag('path'),
          circle: countTag('circle'),
          rect: countTag('rect'),
          polygon: countTag('polygon'),
          text: countTag('text'),
          gradient: countTag('linearGradient') + countTag('radialGradient'),
        },
        fontFamilies,
        originalBytes: Buffer.byteLength(raw, 'utf8'),
        sanitizedBytes: Buffer.byteLength(sanitized, 'utf8'),
      },
      security: {
        isClean: securityFindings.length === 0,
        findings: securityFindings,
      },
      sanitizedSvg: sanitized,
    };
  }

  /** Pilar 2 (#122): Convert Logo to Monochrome Dark (#111827) or Light (#FFFFFF) */
  async convertLogoMonochrome(projectId: string, logoId: string, mode: 'dark' | 'light' = 'dark') {
    const { logo, buffer } = await this.loadLogoOrThrow(projectId, logoId);
    const targetRgb = mode === 'light' ? { r: 255, g: 255, b: 255 } : { r: 17, g: 24, b: 39 };
    const hex = mode === 'light' ? '#FFFFFF' : '#111827';

    const pngBase = await sharp(buffer)
      .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const out = Buffer.from(pngBase.data);
    for (let i = 0; i < out.length; i += 4) {
      if (out[i + 3] > 10) {
        out[i] = targetRgb.r;
        out[i + 1] = targetRgb.g;
        out[i + 2] = targetRgb.b;
      }
    }

    const finalPng = await sharp(out, {
      raw: { width: pngBase.info.width, height: pngBase.info.height, channels: 4 },
    })
      .png()
      .toBuffer();

    const saved = await storage.saveProjectScopedAsset({
      projectId,
      folder: 'variations',
      filename: `mono-${mode}-${logo.id}.png`,
      buffer: finalPng,
    });

    const asset = await prisma.brandAsset.create({
      data: {
        projectId,
        name: `${logo.project.name} · Monochrome ${mode === 'light' ? 'Light' : 'Dark'}`,
        category: 'LOGO_VARIATION',
        assetType: 'PNG',
        storagePath: saved.storagePath,
        mimeType: 'image/png',
        width: pngBase.info.width,
        height: pngBase.info.height,
        version: 1,
        aiProvider: 'oia-monochrome-converter',
      },
    });

    return { mode, hex, asset };
  }

  /** Pilar 2 (#119): Seamless Brand Pattern Tile SVG Generator */
  async generateBrandPatternTile(
    projectId: string,
    logoId: string,
    options?: { bgHex?: string; fgHex?: string; tileSize?: number },
  ) {
    const { logo } = await this.loadLogoOrThrow(projectId, logoId);
    const bgHex = /^#[0-9A-Fa-f]{6}$/.test(options?.bgHex || '') ? options!.bgHex! : '#10120F';
    const fgHex = /^#[0-9A-Fa-f]{6}$/.test(options?.fgHex || '') ? options!.fgHex! : '#A7D487';
    const tileSize = Math.min(256, Math.max(48, Number(options?.tileSize || 96)));
    const half = tileSize / 2;
    const r = Math.max(6, Math.round(tileSize * 0.14));

    const svgContent = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${tileSize * 4}" height="${tileSize * 4}" viewBox="0 0 ${tileSize * 4} ${tileSize * 4}" role="img" aria-label="${escXml(logo.project.name)} Seamless Brand Pattern">`,
      `  <defs>`,
      `    <pattern id="oia-brand-tile" width="${tileSize}" height="${tileSize}" patternUnits="userSpaceOnUse">`,
      `      <rect width="${tileSize}" height="${tileSize}" fill="${bgHex}" />`,
      `      <circle cx="${half}" cy="${half}" r="${r}" fill="none" stroke="${fgHex}" stroke-width="2" stroke-opacity="0.32" />`,
      `      <circle cx="0" cy="0" r="${Math.round(r * 0.6)}" fill="${fgHex}" fill-opacity="0.18" />`,
      `      <circle cx="${tileSize}" cy="0" r="${Math.round(r * 0.6)}" fill="${fgHex}" fill-opacity="0.18" />`,
      `      <circle cx="0" cy="${tileSize}" r="${Math.round(r * 0.6)}" fill="${fgHex}" fill-opacity="0.18" />`,
      `      <circle cx="${tileSize}" cy="${tileSize}" r="${Math.round(r * 0.6)}" fill="${fgHex}" fill-opacity="0.18" />`,
      `    </pattern>`,
      `  </defs>`,
      `  <rect width="100%" height="100%" fill="url(#oia-brand-tile)" />`,
      `</svg>`,
    ].join('\n');

    return {
      logoId: logo.id,
      projectId,
      tileSize,
      bgHex,
      fgHex,
      svgContent,
    };
  }
}
