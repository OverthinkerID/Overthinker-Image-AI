<p align="center"><img src="assets/svg/oia-docs-header.svg" alt="OIA documentation" width="100%"></p>

# OIA Explore Homepage & Creative Example Gallery

## 1. Overview

The OIA homepage (`/`) uses a **Gradio-inspired discovery-first layout** designed to showcase what users can build with **OIA – Overthinker Image AI**:

1. **Top Navigation (`ExploreNavigation`):** Sticky header with OIA Studio branding, quick module links, search bar, live AI Provider readiness badge, Settings, and Studio profile access.
2. **Hero Prompt Section (`ExploreHero`):** *"Imagine. Create. Inspire."* headline, prompt composer, reference image upload, creation mode selector, and example prompt suggestions connected directly to OIA's real project & studio workflows.
3. **Explore Categories (`CategoryFilter`):** Horizontal scrollable category pills (`All`, `AI Image`, `Logo Design`, `Brand Identity`, `Product Photography`, `Illustration`, `Poster Design`, `Packaging`, `Social Media`, `Marketing`, `Mockup`, `Video & Motion`).
4. **Creative Example Gallery (`CreativeExampleGallery` & `CreativeExampleCard`):** 12 curated examples backed by local original SVG artwork (`apps/web/public/examples/`).
5. **Try This Example Workflow (`ExampleDetail`):** Interactive modal allowing prompt customization, aspect ratio/style tuning, real AI Provider selection (`api.listAiProviders()`), and target project selection before launching the studio.
6. **Featured Creative Workflows (`FeaturedWorkflow`):** Four end-to-end pipelines linking directly to existing OIA modules, clearly marking steps that require external API keys.
7. **Your Recent Creations (`RecentCreations`):** Live user projects and vaulted logo assets fetched from `api.listProjects()`, with an empty state for new users.

---

## 2. Maintainable Catalog & Components

- **Catalog:** `apps/web/src/config/exploreExamples.ts`
- **Components:** `apps/web/src/components/explore/`
  - `ExploreNavigation.tsx`
  - `ExploreHero.tsx`
  - `CategoryFilter.tsx`
  - `CreativeExampleCard.tsx`
  - `CreativeExampleGallery.tsx`
  - `ExampleDetail.tsx`
  - `FeaturedWorkflow.tsx`
  - `RecentCreations.tsx`
  - `EmptyGalleryState.tsx`
