# Active Context: ProShot AI — Professional Profile Picture Generator

## Current State

**App Status**: ✅ Feature Complete — Professional Profile Picture Generator

A full-featured AI-powered professional headshot generator. Users upload a photo, customize style/background/gender presentation, and the app calls fal.ai FLUX image-to-image to generate a polished professional photo for LinkedIn, resumes, etc.

## Recently Completed

- [x] Base Next.js 16 setup with App Router
- [x] TypeScript configuration with strict mode
- [x] Tailwind CSS 4 integration
- [x] ESLint configuration
- [x] Memory bank documentation
- [x] Recipe system for common features
- [x] **ProShot AI — Professional Profile Picture Generator**
  - Installed `@fal-ai/client` and `@fal-ai/server-proxy`
  - Created `src/app/api/fal/proxy/route.ts` — fal.ai proxy (protects API key)
  - Created `src/app/api/upload/route.ts` — uploads user image to fal.ai storage
  - Created `src/app/api/generate/route.ts` — calls FLUX image-to-image model
  - Created `src/components/ProfilePictureGenerator.tsx` — full multi-step UI
  - Updated `src/app/page.tsx` to render the generator
  - Updated `src/app/layout.tsx` with correct title/description
  - Added `.env.local` with `FAL_KEY` placeholder

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Home page (renders generator) | ✅ Ready |
| `src/app/layout.tsx` | Root layout | ✅ Ready |
| `src/app/globals.css` | Global styles | ✅ Ready |
| `src/app/api/fal/proxy/route.ts` | fal.ai API proxy | ✅ Ready |
| `src/app/api/upload/route.ts` | Image upload to fal.ai storage | ✅ Ready |
| `src/app/api/generate/route.ts` | AI image generation endpoint | ✅ Ready |
| `src/components/ProfilePictureGenerator.tsx` | Main UI component | ✅ Ready |
| `.env.local` | Environment variables | ✅ Needs real FAL_KEY |
| `.kilocode/` | AI context & recipes | ✅ Ready |

## Architecture

### User Flow
1. **Upload** — Drag & drop or browse a photo (JPG/PNG/WEBP, max 10MB)
2. **Customize** — Choose gender presentation, professional style (corporate/business casual/creative/medical/academic), and background (studio/gradient/office/outdoor/dark)
3. **Generate** — Photo uploaded to fal.ai storage, then FLUX dev image-to-image generates the result
4. **Result** — Before/after comparison, download button, "Try Different Style" and "New Photo" actions

### API Routes
- `POST /api/upload` — accepts FormData with `file`, uploads to fal.ai storage, returns `{ url }`
- `POST /api/generate` — accepts `{ imageUrl, style, background, gender }`, calls `fal-ai/flux/dev/image-to-image`, returns `{ imageUrl }`
- `GET|POST|PUT /api/fal/proxy` — fal.ai proxy for client-side calls (not currently used, kept for future)

### AI Model
- Model: `fal-ai/flux/dev/image-to-image`
- Strength: 0.65 (preserves identity while applying style)
- Steps: 28

## Environment Variables Required

| Variable | Description |
|----------|-------------|
| `FAL_KEY` | fal.ai API key from https://fal.ai/dashboard/keys |

## Current Focus

App is feature-complete. To run:
1. Add real `FAL_KEY` to `.env.local`
2. `bun dev`

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-03-30 | Built ProShot AI — full professional profile picture generator with fal.ai FLUX |
