import { prisma } from '../../db/client';
import { AppError } from '../../middleware/errorHandler';
import { safeJsonParse } from '../../utils/safeJson';
import type { ColorSwatchSpec } from '../design-engine/colorSystem.service';
import type { TypographyRoleSpec } from '../design-engine/typographySystem.service';

export class DirectorToolsService {
  private async loadBrandContext(workspaceId: string, projectId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspaceId },
      include: {
        brandDnas: { include: { colors: true, typography: true, personality: true }, orderBy: [{ isApproved: 'desc' }, { version: 'desc' }], take: 1 },
        colorSystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
        typographySystems: { orderBy: [{ isActive: 'desc' }, { version: 'desc' }], take: 1 },
      },
    });
    if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found in workspace.');

    const dna = project.brandDnas[0] || null;
    const activeColor = project.colorSystems[0];
    const palettes = activeColor
      ? safeJsonParse<Record<string, ColorSwatchSpec[]>>(activeColor.palettesJson, {})
      : {};
    const swatches = Object.values(palettes).flat();

    const activeTypo = project.typographySystems[0];
    const roles = activeTypo
      ? safeJsonParse<Record<string, TypographyRoleSpec>>(activeTypo.rolesJson, {})
      : {};

    return { project, dna, swatches, roles };
  }

  /** Fitur 45: Art Direction Moodboard Generator */
  async generateMoodboard(workspaceId: string, projectId: string, theme?: string) {
    const { project, dna, swatches, roles } = await this.loadBrandContext(workspaceId, projectId);
    const brandName = dna?.brandName || project.name;
    const visualStyle = dna?.personality?.visualStyle || 'Modern Editorial Minimalist';
    const tone = dna?.personality?.brandTone || 'Confident, Precise, Calm';

    const paletteTokens =
      swatches.length > 0
        ? swatches.slice(0, 6).map((c) => ({ name: c.name, hex: c.hex, group: c.group }))
        : [
            { name: 'Primary Olive', hex: '#394F29', group: 'primary' },
            { name: 'Lime Accent', hex: '#A7D487', group: 'accent' },
            { name: 'Obsidian Surface', hex: '#10120F', group: 'darkBg' },
            { name: 'Ivory Text', hex: '#F4F7F1', group: 'lightBg' },
          ];

    const headingFont = roles.heading?.fontFamily || dna?.typography?.headingFont || 'Plus Jakarta Sans';
    const bodyFont = roles.body?.fontFamily || dna?.typography?.bodyFont || 'Inter';

    return {
      projectId,
      brandName,
      theme: theme?.trim() || `${visualStyle} Direction`,
      tone,
      palette: paletteTokens,
      typography: { headingFont, bodyFont },
      texturesAndMaterials: [
        'Matte anodized stone & brushed aluminum',
        'Fine uncoated cotton paper stock (350gsm)',
        'Soft diffused studio glass reflections',
      ],
      lightingAndFraming: {
        lighting: 'Directional softbox key light with subtle rim separation',
        composition: 'Rule of thirds with generous negative space (35%+)',
        cameraStyle: '50mm–85mm editorial lens, crisp micro-contrast',
      },
      keywords: [brandName, visualStyle, project.industry || 'Creative Studio', 'Precision', 'Editorial'],
      generatedAt: new Date().toISOString(),
    };
  }

  /** Fitur 47: Client-Ready Design Rationale Writer */
  async writeDesignRationale(
    workspaceId: string,
    projectId: string,
    params?: { language?: 'id' | 'en'; focus?: string },
  ) {
    const { project, dna, swatches, roles } = await this.loadBrandContext(workspaceId, projectId);
    const lang = params?.language === 'en' ? 'en' : 'id';
    const brandName = dna?.brandName || project.name;
    const industry = dna?.industry || project.industry || (lang === 'id' ? 'industri kreatif' : 'creative industry');
    const primaryColor = swatches.find((c) => c.group === 'primary')?.hex || '#394F29';
    const accentColor = swatches.find((c) => c.group === 'accent')?.hex || '#A7D487';
    const headingFont = roles.heading?.fontFamily || dna?.typography?.headingFont || 'Plus Jakarta Sans';
    const bodyFont = roles.body?.fontFamily || dna?.typography?.bodyFont || 'Inter';

    const sections =
      lang === 'id'
        ? [
            {
              heading: 'Filosofi Bentuk & Identitas',
              body: `Identitas visual ${brandName} dirancang untuk menjawab kebutuhan ${industry} dengan siluet geometris yang bersih, mudah dikenali pada skala kecil (favicon 16px) hingga media cetak besar.${params?.focus ? ` Fokus utama diarahkan pada ${params.focus}.` : ''}`,
            },
            {
              heading: 'Psikologi Warna',
              body: `Penggunaan warna utama ${primaryColor} menghadirkan kesan stabil, presisi, dan terpercaya, sementara aksen ${accentColor} memberi energi modern serta hierarki visual yang jelas pada elemen interaktif.`,
            },
            {
              heading: 'Sistem Tipografi',
              body: `Kombinasi ${headingFont} untuk judul dan ${bodyFont} untuk teks isi menjaga keterbacaan tinggi di antarmuka digital maupun dokumen cetak resmi.`,
            },
          ]
        : [
            {
              heading: 'Form & Identity Philosophy',
              body: `The visual identity of ${brandName} is engineered for ${industry} with clean geometric proportions that stay legible from 16px favicons up to large-format print.${params?.focus ? ` Primary focus: ${params.focus}.` : ''}`,
            },
            {
              heading: 'Color Psychology',
              body: `Primary ${primaryColor} establishes stability and precision, paired with ${accentColor} to guide attention across interactive touchpoints.`,
            },
            {
              heading: 'Typography System',
              body: `Pairing ${headingFont} for display headings with ${bodyFont} for body copy ensures crisp hierarchy and effortless readability.`,
            },
          ];

    return {
      projectId,
      brandName,
      language: lang,
      sections,
      generatedAt: new Date().toISOString(),
    };
  }

  /** Fitur 50: Prompt Refiner untuk Image AI (ComfyUI / FLUX / Cloud) */
  async refineImagePrompt(
    workspaceId: string,
    projectId: string,
    params: { idea: string; target?: 'COMFYUI' | 'FLUX' | 'CLOUD'; aspectRatio?: string },
  ) {
    if (!params?.idea?.trim()) {
      throw new AppError(400, 'MISSING_IDEA', 'Field "idea" is required to refine an image prompt.');
    }
    const { project, dna, swatches } = await this.loadBrandContext(workspaceId, projectId);
    const target = params.target || 'FLUX';
    const aspect = params.aspectRatio || '16:9';
    const visualStyle = dna?.personality?.visualStyle || 'clean editorial studio photography';
    const colorHint =
      swatches.length > 0
        ? swatches
            .slice(0, 3)
            .map((c) => `${c.name} (${c.hex})`)
            .join(', ')
        : 'deep olive (#394F29), lime accent (#A7D487), obsidian (#10120F)';

    const positivePrompt =
      target === 'COMFYUI'
        ? `${params.idea.trim()}, ${visualStyle}, brand palette ${colorHint}, soft studio rim lighting, sharp focus, 8k raw photo, clean composition, aspect ${aspect}`
        : `Editorial commercial visual for ${dna?.brandName || project.name}: ${params.idea.trim()}. Style: ${visualStyle}. Color harmony: ${colorHint}. Soft directional studio lighting, crisp micro-contrast, balanced negative space, ${aspect} framing.`;

    const negativePrompt =
      'text artifacts, watermark, blurry, low resolution, oversaturated neon, distorted geometry, cluttered background, harsh flash';

    return {
      projectId,
      target,
      aspectRatio: aspect,
      originalIdea: params.idea.trim(),
      positivePrompt,
      negativePrompt,
      recommendedSteps: target === 'FLUX' ? 28 : 30,
      recommendedCfg: target === 'FLUX' ? 3.5 : 6.5,
    };
  }

  /** Pilar 5 #427: Multi-Perspective Critique Panel (Desainer, Marketer, Klien, Konsumen) */
  async runPerspectivePanel(
    workspaceId: string,
    projectId: string,
    params: { concept: string; channel?: string; language?: 'id' | 'en' },
  ) {
    if (!params?.concept?.trim()) {
      throw new AppError(400, 'MISSING_CONCEPT', 'Field "concept" is required for perspective panel evaluation.');
    }

    const { project, dna, swatches, roles } = await this.loadBrandContext(workspaceId, projectId);
    const lang = params.language === 'en' ? 'en' : 'id';
    const concept = params.concept.trim();
    const channel = params.channel?.trim() || 'Multi-channel Brand Campaign';
    const brandName = dna?.brandName || project.name;
    const primaryColor = swatches.find((c) => c.group === 'primary')?.hex || '#394F29';
    const accentColor = swatches.find((c) => c.group === 'accent')?.hex || '#A7D487';
    const headingFont = roles.heading?.fontFamily || dna?.typography?.headingFont || 'Plus Jakarta Sans';
    const hasDna = Boolean(dna);
    const hasSwatches = swatches.length >= 2;

    const baseDesignerScore = hasSwatches && roles.heading ? 88 : 76;
    const baseMarketerScore = hasDna ? 85 : 74;
    const baseClientScore = dna?.isApproved ? 90 : 78;
    const baseConsumerScore = concept.length >= 20 ? 84 : 72;

    const perspectives =
      lang === 'id'
        ? [
            {
              role: 'Desainer',
              focus: 'Hierarki visual, keterbacaan, dan konsistensi sistem desain',
              score: baseDesignerScore,
              verdict: baseDesignerScore >= 85 ? 'Kuat secara struktur' : 'Perlu penguatan token visual',
              strengths: [
                `Konsep "${concept.slice(0, 60)}" selaras dengan palet utama ${primaryColor} dan aksen ${accentColor}.`,
                `Penggunaan tipografi ${headingFont} menjaga ketegasan judul pada media ${channel}.`,
              ],
              concerns: [
                hasSwatches
                  ? 'Pastikan rasio kontras teks di atas warna aksen tetap memenuhi WCAG AA (>= 4.5:1).'
                  : 'Palet warna aktif belum lengkap; disarankan mengunci minimal 4 swatch sebelum produksi.',
              ],
              actionableFix: 'Tambahkan ruang kosong (negative space) minimal 30% di sekitar fokus utama dan uji pada ukuran thumbnail 320px.',
            },
            {
              role: 'Marketer',
              focus: 'Diferensiasi pasar, daya tarik konversi, dan kesesuaian kanal',
              score: baseMarketerScore,
              verdict: baseMarketerScore >= 82 ? 'Siap dorong konversi' : 'Perlu penajaman hook',
              strengths: [
                `Relevan untuk kanal ${channel} dengan identitas ${brandName} yang mudah diingat.`,
                `Arah visual mendukung positioning ${dna?.industry || project.industry || 'industri kreatif'}.`,
              ],
              concerns: [
                'Hook 3 detik pertama perlu menonjolkan nilai pembeda dibanding kompetitor.',
              ],
              actionableFix: 'Tempatkan proposisi nilai utama di bagian atas hierarki visual dengan CTA yang spesifik.',
            },
            {
              role: 'Klien',
              focus: 'Kesesuaian Brand DNA, kredibilitas bisnis, dan kesiapan presentasi',
              score: baseClientScore,
              verdict: baseClientScore >= 85 ? 'Selaras dengan visi brand' : 'Perlu validasi Brand DNA',
              strengths: [
                `Merepresentasikan karakter ${dna?.personality?.brandTone || 'profesional dan modern'} milik ${brandName}.`,
              ],
              concerns: [
                dna?.isApproved
                  ? 'Perlu konsistensi implementasi lintas aset cetak dan digital.'
                  : 'Brand DNA proyek belum berstatus approved sehingga berisiko revisi di tahap akhir.',
              ],
              actionableFix: 'Sertakan 2 contoh aplikasi nyata (mockup kemasan/sosial media) saat presentasi persetujuan.',
            },
            {
              role: 'Konsumen',
              focus: 'Kejelasan pesan instan, relevansi emosional, dan kepercayaan',
              score: baseConsumerScore,
              verdict: baseConsumerScore >= 80 ? 'Mudah dipahami audiens' : 'Pesan terlalu abstrak',
              strengths: [
                `Narasi visual terasa rapi, tidak bising, dan langsung membangun rasa percaya terhadap ${brandName}.`,
              ],
              concerns: [
                'Jika terlalu banyak elemen teknis, audiens awam bisa melewatkan pesan inti.',
              ],
              actionableFix: 'Sederhanakan copy pendamping menjadi maksimal 1 kalimat pendek (<= 10 kata) yang langsung menjawab manfaat bagi pengguna.',
            },
          ]
        : [
            {
              role: 'Designer',
              focus: 'Visual hierarchy, legibility, and design-system consistency',
              score: baseDesignerScore,
              verdict: baseDesignerScore >= 85 ? 'Structurally strong' : 'Needs tighter visual tokens',
              strengths: [
                `Concept "${concept.slice(0, 60)}" pairs cleanly with ${primaryColor} primary and ${accentColor} accent.`,
                `${headingFont} maintains crisp display hierarchy for ${channel}.`,
              ],
              concerns: [
                hasSwatches
                  ? 'Verify foreground text contrast over accent surfaces meets WCAG AA (>= 4.5:1).'
                  : 'Active color system is sparse; lock at least 4 swatches before production.',
              ],
              actionableFix: 'Preserve at least 30% negative space around the focal subject and test legibility at 320px width.',
            },
            {
              role: 'Marketer',
              focus: 'Market differentiation, conversion pull, and channel fit',
              score: baseMarketerScore,
              verdict: baseMarketerScore >= 82 ? 'Conversion-ready' : 'Sharpen the hook',
              strengths: [
                `Fits ${channel} while reinforcing ${brandName} brand recall.`,
                `Aligns with ${dna?.industry || project.industry || 'creative studio'} positioning.`,
              ],
              concerns: ['First-glance hook should emphasize differentiation over generic category tropes.'],
              actionableFix: 'Move the core value proposition higher in the visual hierarchy with a clear CTA.',
            },
            {
              role: 'Client',
              focus: 'Brand DNA alignment, business credibility, and presentation readiness',
              score: baseClientScore,
              verdict: baseClientScore >= 85 ? 'On-brand' : 'Needs Brand DNA sign-off',
              strengths: [
                `Reflects ${brandName}'s ${dna?.personality?.brandTone || 'confident, modern'} tone.`,
              ],
              concerns: [
                dna?.isApproved
                  ? 'Ensure cross-channel parity between print and digital deliverables.'
                  : 'Brand DNA is not yet approved, increasing late-stage revision risk.',
              ],
              actionableFix: 'Pair the concept with 2 real-world mockup applications during stakeholder review.',
            },
            {
              role: 'Consumer',
              focus: 'Instant clarity, emotional resonance, and trust',
              score: baseConsumerScore,
              verdict: baseConsumerScore >= 80 ? 'Clear & approachable' : 'Message feels abstract',
              strengths: [
                `Clean visual presentation builds immediate trust in ${brandName}.`,
              ],
              concerns: ['Overly technical details may slow down 3-second comprehension.'],
              actionableFix: 'Trim supporting copy to a single punchy line (<= 10 words) focused on user benefit.',
            },
          ];

    const overallScore = Math.round(
      perspectives.reduce((sum, item) => sum + item.score, 0) / perspectives.length,
    );

    return {
      projectId,
      brandName,
      channel,
      concept,
      language: lang,
      overallScore,
      consensusSummary:
        lang === 'id'
          ? `Panel 4 perspektif menilai konsep ini ${overallScore}/100 untuk ${brandName} pada kanal ${channel}.`
          : `The 4-perspective panel scored this concept ${overallScore}/100 for ${brandName} on ${channel}.`,
      perspectives,
      topPriorities: perspectives.map((p) => `${p.role}: ${p.actionableFix}`),
      evaluatedAt: new Date().toISOString(),
    };
  }

  /** Pilar 5 #444: 5-Minute Client Pitch Script Generator */
  async generatePitchScript(
    workspaceId: string,
    projectId: string,
    params?: { clientName?: string; durationMinutes?: number; language?: 'id' | 'en' },
  ) {
    const { project, dna, swatches, roles } = await this.loadBrandContext(workspaceId, projectId);
    const lang = params?.language === 'en' ? 'en' : 'id';
    const durationMinutes = Math.max(2, Math.min(15, Number(params?.durationMinutes) || 5));
    const brandName = dna?.brandName || project.name;
    const clientName = params?.clientName?.trim() || (lang === 'id' ? 'Tim Klien' : 'Client Team');
    const industry = dna?.industry || project.industry || (lang === 'id' ? 'industri kreatif' : 'creative industry');
    const primaryColor = swatches.find((c) => c.group === 'primary')?.hex || '#394F29';
    const accentColor = swatches.find((c) => c.group === 'accent')?.hex || '#A7D487';
    const headingFont = roles.heading?.fontFamily || dna?.typography?.headingFont || 'Plus Jakarta Sans';
    const bodyFont = roles.body?.fontFamily || dna?.typography?.bodyFont || 'Inter';
    const tone = dna?.personality?.brandTone || (lang === 'id' ? 'Presisi, tenang, dan berkarakter' : 'Precise, calm, and distinctive');

    const beats =
      lang === 'id'
        ? [
            {
              order: 1,
              title: 'Pembukaan & Konteks Tantangan',
              timestampRange: '00:00 – 00:55',
              talkingPoints: [
                `Sapa ${clientName} dan rangkum tujuan proyek ${brandName} di sektor ${industry}.`,
                'Tegaskan masalah utama yang ingin diselesaikan: diferensiasi visual dan konsistensi lintas media.',
              ],
              speakerScript: `Selamat pagi ${clientName}. Hari ini kami mempresentasikan arah identitas visual ${brandName} yang dirancang khusus untuk menjawab tantangan di ${industry}: tampil menonjol sekaligus konsisten dari layar kecil hingga materi cetak.`,
            },
            {
              order: 2,
              title: 'Inti Brand DNA & Kepribadian',
              timestampRange: '00:55 – 02:00',
              talkingPoints: [
                `Karakter utama brand: ${tone}.`,
                'Bagaimana bentuk dan ritme visual menerjemahkan karakter tersebut tanpa terasa generik.',
              ],
              speakerScript: `Fondasi kreatif ${brandName} bertumpu pada karakter ${tone}. Setiap elemen grafis kami jaga agar tetap bersih, punya ruang napas yang lega, dan langsung dikenali sebagai milik ${brandName}.`,
            },
            {
              order: 3,
              title: 'Sistem Warna & Psikologi Visual',
              timestampRange: '02:00 – 03:10',
              talkingPoints: [
                `Warna utama ${primaryColor} sebagai jangkar kepercayaan dan stabilitas.`,
                `Warna aksen ${accentColor} untuk fokus CTA dan energi modern.`,
              ],
              speakerScript: `Untuk warna, kami memilih ${primaryColor} sebagai fondasi yang memberi kesan matang dan dapat dipercaya, dipadukan dengan aksen ${accentColor} agar elemen penting dan tombol aksi langsung menangkap perhatian audiens.`,
            },
            {
              order: 4,
              title: 'Tipografi & Kesiapan Aplikasi',
              timestampRange: '03:10 – 04:15',
              talkingPoints: [
                `Pasangan font ${headingFont} (judul) dan ${bodyFont} (teks isi).`,
                'Skalabilitas di website, sosial media, kemasan, dan presentasi.',
              ],
              speakerScript: `Di sisi tipografi, ${headingFont} memberikan wibawa pada headline sementara ${bodyFont} memastikan teks panjang tetap nyaman dibaca di berbagai ukuran layar maupun dokumen resmi.`,
            },
            {
              order: 5,
              title: 'Penutup & Keputusan Berikutnya',
              timestampRange: '04:15 – 05:00',
              talkingPoints: [
                'Ringkas nilai bisnis dari sistem identitas baru ini.',
                'Konfirmasi persetujuan untuk lanjut ke fase produksi aset & brand book.',
              ],
              speakerScript: `Dengan sistem ini, ${brandName} memiliki fondasi visual yang siap pakai dan terukur. Jika arah ini sudah sesuai dengan ekspektasi ${clientName}, langkah berikutnya kita kunci Brand DNA dan mulai produksi paket aset final.`,
            },
          ]
        : [
            {
              order: 1,
              title: 'Opening & Strategic Context',
              timestampRange: '00:00 – 00:55',
              talkingPoints: [
                `Welcome ${clientName} and frame ${brandName}'s objective in ${industry}.`,
                'Highlight the core challenge: standing out with consistent cross-channel execution.',
              ],
              speakerScript: `Hello ${clientName}. Today we are walking through the visual identity system for ${brandName}, engineered for ${industry} so every touchpoint feels cohesive from mobile screens to physical print.`,
            },
            {
              order: 2,
              title: 'Brand DNA & Personality',
              timestampRange: '00:55 – 02:00',
              talkingPoints: [
                `Core brand tone: ${tone}.`,
                'Translating positioning into unmistakable visual geometry.',
              ],
              speakerScript: `At the heart of ${brandName} is a ${tone} personality. We stripped away visual clutter so the brand mark and layout rhythm remain instantly recognizable.`,
            },
            {
              order: 3,
              title: 'Color Architecture',
              timestampRange: '02:00 – 03:10',
              talkingPoints: [
                `Primary ${primaryColor} anchors trust and authority.`,
                `Accent ${accentColor} drives hierarchy and clear calls to action.`,
              ],
              speakerScript: `Our palette anchors on ${primaryColor} for stability and credibility, paired with ${accentColor} to guide the viewer's eye directly to key actions.`,
            },
            {
              order: 4,
              title: 'Typography & Real-World Rollout',
              timestampRange: '03:10 – 04:15',
              talkingPoints: [
                `${headingFont} display paired with ${bodyFont} body copy.`,
                'Tested across digital UI, social templates, and print collateral.',
              ],
              speakerScript: `Pairing ${headingFont} for headlines with ${bodyFont} for body copy delivers strong editorial contrast while keeping long-form copy effortless to scan.`,
            },
            {
              order: 5,
              title: 'Closing & Next Sign-Off',
              timestampRange: '04:15 – 05:00',
              talkingPoints: [
                'Recap business readiness.',
                'Confirm sign-off to move into final asset production.',
              ],
              speakerScript: `This gives ${brandName} a scalable, production-ready system. With ${clientName}'s sign-off today, we can lock the Brand DNA and finalize the complete asset kit.`,
            },
          ];

    const fullScript = beats.map((b) => `[${b.timestampRange}] ${b.title}\n${b.speakerScript}`).join('\n\n');
    const totalWordCount = fullScript.split(/\s+/).filter(Boolean).length;

    return {
      projectId,
      brandName,
      clientName,
      language: lang,
      estimatedMinutes: durationMinutes,
      totalWordCount,
      beats,
      fullScript,
      generatedAt: new Date().toISOString(),
    };
  }
}
