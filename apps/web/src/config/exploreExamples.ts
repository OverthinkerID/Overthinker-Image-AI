export const EXPLORE_CATEGORIES = [
  'All',
  'AI Image',
  'Logo Design',
  'Brand Identity',
  'Product Photography',
  'Illustration',
  'Poster Design',
  'Packaging',
  'Social Media',
  'Marketing',
  'Mockup',
  'Video & Motion',
] as const;

export type ExploreCategory = (typeof EXPLORE_CATEGORIES)[number];

export type TargetStudioModule = 'studio' | 'image-editor' | 'brand' | 'mockups' | 'marketing' | 'video';

export interface CreativeExample {
  id: string;
  title: string;
  description: string;
  category: Exclude<ExploreCategory, 'All'>;
  capability: string;
  previewImage: string;
  targetModule: TargetStudioModule;
  prompt: string;
  defaultAspectRatio: string;
  defaultStyle: string;
  recommendedProvider: string;
  accentColor: string;
}

export const CREATIVE_EXAMPLES: CreativeExample[] = [
  {
    id: 'cinematic-product-photo',
    title: 'Cinematic Product Photography',
    description: 'Studio-lit editorial bottle shot on matte olive stone with warm rim highlights.',
    category: 'Product Photography',
    capability: 'Design & Image Studio',
    previewImage: '/examples/01-cinematic-product.svg',
    targetModule: 'studio',
    prompt: 'Editorial botanical skincare bottle on dark olive basalt pedestal, soft warm studio rim lighting, clean minimalist shadow, 8k commercial photography.',
    defaultAspectRatio: '4:5',
    defaultStyle: 'Editorial Studio',
    recommendedProvider: 'comfyui',
    accentColor: '#D9824B',
  },
  {
    id: 'minimalist-logo-design',
    title: 'Minimalist Logo Design',
    description: 'Geometric monogram mark balanced for dark and light brand systems.',
    category: 'Logo Design',
    capability: 'Brand DNA & Logo System',
    previewImage: '/examples/02-minimalist-logo.svg',
    targetModule: 'brand',
    prompt: 'Minimalist geometric monogram emblem, clean negative space, modern flat vector mark in deep olive green and warm cream.',
    defaultAspectRatio: '1:1',
    defaultStyle: 'Flat Geometric Vector',
    recommendedProvider: 'heuristic',
    accentColor: '#A7D487',
  },
  {
    id: 'luxury-brand-identity',
    title: 'Luxury Brand Identity',
    description: 'Complete identity kit with typography hierarchy, gold-olive palette, and stationery.',
    category: 'Brand Identity',
    capability: 'Brand DNA + Concepts',
    previewImage: '/examples/03-luxury-brand.svg',
    targetModule: 'brand',
    prompt: 'Refined luxury brand identity suite featuring deep forest olive, muted gold, and high-contrast editorial serif-sans pairing.',
    defaultAspectRatio: '16:9',
    defaultStyle: 'Luxury Editorial',
    recommendedProvider: 'heuristic',
    accentColor: '#E5C663',
  },
  {
    id: 'creative-poster-design',
    title: 'Creative Poster Design',
    description: 'Bold typographic exhibition poster with layered flat geometric shapes.',
    category: 'Poster Design',
    capability: 'Fabric.js Design Studio',
    previewImage: '/examples/04-creative-poster.svg',
    targetModule: 'studio',
    prompt: 'Modernist Bauhaus-inspired design exhibition poster, bold geometric sun and mountain silhouettes, warm cream background, muted coral and olive accents.',
    defaultAspectRatio: '3:4',
    defaultStyle: 'Swiss Flat Poster',
    recommendedProvider: 'comfyui',
    accentColor: '#D46A5E',
  },
  {
    id: 'packaging-mockup',
    title: 'Packaging Mockup',
    description: 'Sustainable kraft & olive box mockup with protected primary logo placement.',
    category: 'Packaging',
    capability: 'Smart Mockup Studio',
    previewImage: '/examples/05-packaging-mockup.svg',
    targetModule: 'mockups',
    prompt: 'Eco-friendly rigid packaging box mockup in matte olive cardboard with debossed cream emblem and clean studio angle.',
    defaultAspectRatio: '4:3',
    defaultStyle: 'Product Packaging',
    recommendedProvider: 'heuristic',
    accentColor: '#A7D487',
  },
  {
    id: 'social-media-campaign',
    title: 'Social Media Campaign',
    description: 'Multi-platform carousel & story templates aligned to Brand DNA.',
    category: 'Social Media',
    capability: 'Marketing Growth Studio',
    previewImage: '/examples/06-social-campaign.svg',
    targetModule: 'marketing',
    prompt: 'Cohesive 6-platform social launch campaign with dusty blue, olive, and muted orange flat graphic cards and crisp product headline.',
    defaultAspectRatio: '9:16',
    defaultStyle: 'Social Carousel',
    recommendedProvider: 'heuristic',
    accentColor: '#6F97B2',
  },
  {
    id: 'editorial-illustration',
    title: 'Editorial Illustration',
    description: 'Layered flat vector art with warm cream, soft yellow, and dusty blue geometry.',
    category: 'Illustration',
    capability: 'AI Image Generator',
    previewImage: '/examples/07-editorial-illustration.svg',
    targetModule: 'studio',
    prompt: 'Flat design editorial magazine illustration, abstract creative studio geometry, warm cream, soft yellow, dusty blue, and olive tones.',
    defaultAspectRatio: '4:3',
    defaultStyle: 'Flat Vector Art',
    recommendedProvider: 'comfyui',
    accentColor: '#E5C663',
  },
  {
    id: 'character-concept-art',
    title: 'Character Concept Art',
    description: 'Stylized flat-shaded creative mascot for brand storytelling.',
    category: 'AI Image',
    capability: 'AI Image & Editing Studio',
    previewImage: '/examples/08-character-concept.svg',
    targetModule: 'image-editor',
    prompt: 'Stylized minimalist studio mascot character, clean geometric silhouette, olive jacket, muted orange visor accent, flat studio lighting.',
    defaultAspectRatio: '1:1',
    defaultStyle: 'Stylized Character',
    recommendedProvider: 'comfyui',
    accentColor: '#D9824B',
  },
  {
    id: 'architectural-visualization',
    title: 'Architectural Visualization',
    description: 'Contemporary studio pavilion in natural timber, glass, and olive steel.',
    category: 'Mockup',
    capability: 'AI Image Generator',
    previewImage: '/examples/09-architectural-viz.svg',
    targetModule: 'studio',
    prompt: 'Minimalist architectural creative pavilion surrounded by pine trees, warm interior glow, dusty blue twilight sky, crisp clean lines.',
    defaultAspectRatio: '16:9',
    defaultStyle: 'Architectural Render',
    recommendedProvider: 'comfyui',
    accentColor: '#6F97B2',
  },
  {
    id: 'product-advertisement',
    title: 'Product Advertisement',
    description: 'High-contrast conversion banner with bold CTA and A/B/C copy variants.',
    category: 'Marketing',
    capability: 'Marketing Ad Studio',
    previewImage: '/examples/10-product-ad.svg',
    targetModule: 'marketing',
    prompt: 'Bold product launch advertisement banner, muted coral backdrop, centered product hero, concise headline and high-contrast CTA pill.',
    defaultAspectRatio: '16:9',
    defaultStyle: 'Performance Ad',
    recommendedProvider: 'heuristic',
    accentColor: '#D46A5E',
  },
  {
    id: 'youtube-thumbnail',
    title: 'YouTube Thumbnail',
    description: '16:9 high-CTR creator frame with focal subject and bold 3-word hook.',
    category: 'Social Media',
    capability: 'AI Image Editor',
    previewImage: '/examples/11-youtube-thumbnail.svg',
    targetModule: 'image-editor',
    prompt: 'High-contrast 16:9 YouTube thumbnail layout, dramatic olive dark studio background, bright yellow headline accent, sharp subject separation.',
    defaultAspectRatio: '16:9',
    defaultStyle: 'Creator Thumbnail',
    recommendedProvider: 'comfyui',
    accentColor: '#E5C663',
  },
  {
    id: 'ai-video-concept',
    title: 'AI Video Concept',
    description: '15-second brand reveal storyboard with deterministic logo motion & SRT.',
    category: 'Video & Motion',
    capability: 'Video & Motion Studio',
    previewImage: '/examples/12-ai-video-concept.svg',
    targetModule: 'video',
    prompt: '15-second brand identity reveal motion reel, smooth geometric olive transitions, centered logo animation, clean lower-third typography.',
    defaultAspectRatio: '16:9',
    defaultStyle: 'Motion Reel',
    recommendedProvider: 'heuristic',
    accentColor: '#A7D487',
  },
];

export interface WorkflowBlueprint {
  id: string;
  title: string;
  accentColor: string;
  targetModule: TargetStudioModule;
  steps: Array<{ label: string; implemented: boolean }>;
}

export const FEATURED_WORKFLOWS: WorkflowBlueprint[] = [
  {
    id: 'wf-image-edit',
    title: 'Idea → AI Image → Image Editing → Export',
    accentColor: '#D9824B',
    targetModule: 'image-editor',
    steps: [
      { label: 'Idea Prompt', implemented: true },
      { label: 'AI Image Studio', implemented: true },
      { label: 'Non-Destructive Editor', implemented: true },
      { label: 'PNG / SVG / ZIP Export', implemented: true },
    ],
  },
  {
    id: 'wf-brand-dna',
    title: 'Business Idea → Brand DNA → Logo → Brand Guidelines',
    accentColor: '#A7D487',
    targetModule: 'brand',
    steps: [
      { label: 'Project & Logo Vault', implemented: true },
      { label: 'Brand DNA Analyzer', implemented: true },
      { label: '10-Logo System', implemented: true },
      { label: 'Brand Guidelines PDF', implemented: true },
    ],
  },
  {
    id: 'wf-marketing',
    title: 'Product Photo → Advertising Design → Social Media Campaign',
    accentColor: '#6F97B2',
    targetModule: 'marketing',
    steps: [
      { label: 'Product Asset', implemented: true },
      { label: 'Ad Studio & Copy', implemented: true },
      { label: '6-Platform Campaign', implemented: true },
      { label: 'Live Social Auto-Post (Requires API Keys)', implemented: false },
    ],
  },
  {
    id: 'wf-video',
    title: 'Script → Visual Scenes → Voiceover → Video Export',
    accentColor: '#E5C663',
    targetModule: 'video',
    steps: [
      { label: 'Storyboard & Script', implemented: true },
      { label: 'Logo & Scene Timeline', implemented: true },
      { label: 'Consent-Gated Voice/SRT', implemented: true },
      { label: 'MP4/WebM Render (FFmpeg / Bundle)', implemented: true },
    ],
  },
];
