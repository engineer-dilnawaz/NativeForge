# Graph Report - /Users/dilnawazkhan/Desktop/MyPersonal/productive-work/NativeForge  (2026-05-20)

## Corpus Check
- Corpus is ~1,257 words - fits in a single context window. You may not need a graph.

## Summary
- 107 nodes · 124 edges · 11 communities detected
- Extraction: 62% EXTRACTED · 36% INFERRED · 2% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.81)
- Token cost: 3,950 input · 6,000 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Next.js App Toolchain|Next.js App Toolchain]]
- [[_COMMUNITY_NativeForge Product Docs|NativeForge Product Docs]]
- [[_COMMUNITY_Agent & Claude Rules|Agent & Claude Rules]]
- [[_COMMUNITY_Document Icon Asset|Document Icon Asset]]
- [[_COMMUNITY_Vercel Brand SVG|Vercel Brand SVG]]
- [[_COMMUNITY_Next.js Logo SVG|Next.js Logo SVG]]
- [[_COMMUNITY_Globe Icon SVG|Globe Icon SVG]]
- [[_COMMUNITY_Dev Commands & Wizard|Dev Commands & Wizard]]
- [[_COMMUNITY_Window Icon SVG|Window Icon SVG]]
- [[_COMMUNITY_Geist Font Docs|Geist Font Docs]]
- [[_COMMUNITY_Vercel Deployment Docs|Vercel Deployment Docs]]

## God Nodes (most connected - your core abstractions)
1. `Home Page` - 11 edges
2. `RootLayout` - 8 edges
3. `Document File Icon` - 8 edges
4. `Window Icon` - 8 edges
5. `Next.js Project (create-next-app)` - 6 edges
6. `Vercel Logomark` - 6 edges
7. `NEXT Horizontal Wordmark` - 6 edges
8. `next.svg Static Asset` - 5 edges
9. `@tailwindcss/postcss Plugin` - 4 edges
10. `ESLint Flat Config` - 4 edges

## Surprising Connections (you probably didn't know these)
- `nativeforge-restore Config Mirror` --semantically_similar_to--> `PostCSS Config`  [INFERRED] [semantically similar]
  nativeforge-restore/next.config.ts → postcss.config.mjs
- `Generated Route Types` --conceptually_related_to--> `Home Page`  [AMBIGUOUS]
  next-env.d.ts → nativeforge-restore/src/app/page.tsx
- `nativeforge-restore Config Mirror` --semantically_similar_to--> `ESLint Flat Config`  [INFERRED] [semantically similar]
  nativeforge-restore/next.config.ts → eslint.config.mjs
- `nativeforge-restore Config Mirror` --semantically_similar_to--> `Next.js Config`  [INFERRED] [semantically similar]
  nativeforge-restore/next.config.ts → next.config.ts
- `Public Static Asset` --conceptually_related_to--> `Home Page`  [INFERRED]
  nativeforge-restore/public/window.svg → nativeforge-restore/src/app/page.tsx

## Hyperedges (group relationships)
- **Next.js Toolchain Configuration Set** — postcss_config_config, next_config_nextconfig, eslint_config_eslintconfig, next_env_d_ts [INFERRED 0.85]
- **App Router Shell** — layout_rootlayout, layout_metadata, layout_geistsans, layout_geistmono, layout_globals_css, page_home [INFERRED 0.90]
- **Tailwind CSS Styling Stack** — postcss_config_tailwindcss_postcss, layout_globals_css, layout_rootlayout, page_home, tailwind_dark_mode [INFERRED 0.80]
- **NativeForge Development Workflow** — readme_nativeforge, readme_npm_install, readme_npm_run_dev, readme_localhost_3000, readme_wizard, readme_zip_downloads [EXTRACTED 1.00]
- **Next.js Agent Guidance Rules** — agents_nextjs_not_standard, agents_nextjs_breaking_changes, agents_node_modules_next_docs, agents_deprecation_notices, claude_agents_md_reference [EXTRACTED 1.00]
- **Restored Next.js Bootstrap Stack** — restore_readme_nextjs_project, restore_readme_create_next_app, restore_readme_app_page_tsx, restore_readme_next_font, restore_readme_geist_font [EXTRACTED 0.90]
- **Document Icon Visual Composition** — file_document_icon, file_folded_corner_page, file_text_line_bars, file_gray_monochrome_styling, file_compact_16px_icon [EXTRACTED 1.00]
- **Vercel Logomark Visual Structure** — vercel_vercel_logomark, vercel_upward_triangle, vercel_white_path_fill, vercel_svg_viewbox_1155x1000, vercel_single_path_composition [EXTRACTED 1.00]
- **Next.js Complete Logo Composition** — next_n_logomark, next_horizontal_wordmark, next_js_micro_label, next_stylized_x_glyph, next_monochrome_black_fill [EXTRACTED 1.00]
- **Globe Icon Visual Composition** — globe_svg_icon, globe_clip_group, globe_wireframe_path, globe_clip_path_def [EXTRACTED 1.00]
- **Window Icon Visual Components** — window_outer_frame, window_inner_content_pane, window_chrome_control_dots, window_gray_fill_666 [EXTRACTED 1.00]
- **Next.js Starter Public Icons** — window_window_icon, file_file_icon, globe_globe_icon, next_nextjs_logo, vercel_vercel_logomark [INFERRED 0.85]

## Communities

### Community 0 - "Next.js App Toolchain"
Cohesion: 0.18
Nodes (17): Create Next App Starter Template, ESLint Flat Config, ESLint Global Ignores, Geist Mono Font Config, Geist Sans Font Config, Global Stylesheet, App Metadata, RootLayout (+9 more)

### Community 1 - "NativeForge Product Docs"
Cohesion: 0.27
Nodes (10): create-next-app, Expo + TypeScript Project Generator, Private / MIT License, NativeForge, Next.js Dashboard (Repo Root), package.json name nativeforge, web/ Subfolder Workaround, create-next-app Bootstrap (+2 more)

### Community 2 - "Agent & Claude Rules"
Cohesion: 0.27
Nodes (10): Deprecation Notices, Next.js Breaking Changes, This is NOT the Next.js You Know, node_modules/next/dist/docs/ Guide, @AGENTS.md Reference, Deprecation Notices, Next.js Breaking Changes, This is NOT the Next.js You Know (+2 more)

### Community 3 - "Document Icon Asset"
Cohesion: 0.27
Nodes (10): Code Editing Onboarding CTA, Compact 16×16 Icon Viewport, Document File Icon, Folded Corner Page Shape, Gray Monochrome Styling (#666), NativeForge Web Dashboard, Next.js create-next-app Starter Asset, Public Static Web Asset (+2 more)

### Community 4 - "Vercel Brand SVG"
Cohesion: 0.24
Nodes (10): Vercel Brand Identity, Dark Mode Invert Pattern, Deploy Now CTA Icon, Vercel Deployment Platform, vercel.svg Public Static Asset, Single-Path Minimal Composition, SVG ViewBox 1155×1000, Upward-Pointing Triangle Geometry (+2 more)

### Community 5 - "Next.js Logo SVG"
Cohesion: 0.33
Nodes (10): NEXT Horizontal Wordmark, JS Micro Label, Monochrome Black Fill (#000), N Logomark with Diagonal Chevron, Next.js Brand Identity, Path-Based Typography (No text Elements), Public Folder Static Asset, Stylized X Letterform (+2 more)

### Community 6 - "Globe Icon SVG"
Cohesion: 0.28
Nodes (9): Clipped Graphics Group, Clip Path Definition, Even-Odd Fill Rule, Neutral Gray Fill (#666), Meridians and Parallels Pattern, Public Static Asset, Globe SVG Icon, 16×16 View Box (+1 more)

### Community 7 - "Dev Commands & Wizard"
Cohesion: 0.29
Nodes (8): http://localhost:3000, npm install, npm run dev, Project Generation Wizard, Generated ZIP Downloads, app/page.tsx, http://localhost:3000, npm run dev

### Community 8 - "Window Icon SVG"
Cohesion: 0.32
Nodes (8): Window Chrome Control Dots, Even-Odd Fill Rule, #666 Gray Fill, Inner Content Pane, Outer Window Frame, Public Static Asset, 16x16 ViewBox, Window Icon

### Community 10 - "Geist Font Docs"
Cohesion: 1.0
Nodes (2): Geist Font Family, next/font

### Community 11 - "Vercel Deployment Docs"
Cohesion: 1.0
Nodes (2): Next.js Deployment Documentation, Vercel Platform

## Ambiguous Edges - Review These
- `Generated Route Types` → `Home Page`  [AMBIGUOUS]
  next-env.d.ts · relation: conceptually_related_to
- `Expo + TypeScript Project Generator` → `Next.js Project (create-next-app)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **28 isolated node(s):** `Geist Mono Font Config`, `Global Stylesheet`, `npm install`, `Generated ZIP Downloads`, `package.json name nativeforge` (+23 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Geist Font Docs`** (2 nodes): `Geist Font Family`, `next/font`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Vercel Deployment Docs`** (2 nodes): `Next.js Deployment Documentation`, `Vercel Platform`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `Generated Route Types` and `Home Page`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Expo + TypeScript Project Generator` and `Next.js Project (create-next-app)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **Why does `Window Icon` connect `Window Icon SVG` to `Vercel Brand SVG`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `Home Page` connect `Next.js App Toolchain` to `Window Icon SVG`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Why does `Public Static Asset` connect `Window Icon SVG` to `Next.js App Toolchain`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `Home Page` (e.g. with `@tailwindcss/postcss Plugin` and `RootLayout`) actually correct?**
  _`Home Page` has 7 INFERRED edges - model-reasoned connections that need verification._
- **Are the 6 inferred relationships involving `RootLayout` (e.g. with `@tailwindcss/postcss Plugin` and `Home Page`) actually correct?**
  _`RootLayout` has 6 INFERRED edges - model-reasoned connections that need verification._