# HMS Visual Refresh Notes

This update changes presentation only. Backend routes, database models, authentication, role permissions, API calls, form fields, page content, and deployment configuration have not intentionally been changed.

## Visual updates
- Replaced the homepage hero background with a bundled, locally served hospital reception image at `frontend/public/images/hospital-hero.png`.
- Added a premium visual layer for the homepage hero, navigation, section headings, cards, forms, and footer.
- Added subtle entrance, hover, and image-hover transitions.
- Added responsive layout corrections for laptop, desktop, tablet, and mobile widths, including dashboard tables, toolbars, cards, forms, navigation, and modal sizing.
- Added reduced-motion support for visitors who prefer less animation.

## Run locally
From the `frontend` folder:

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

## Deployment
Keep the existing Vercel and Render environment variables and deployment settings. The new hero image is served from the frontend's public folder and does not require a new environment variable.

## Important security note
Real `.env` files and dependency folders are intentionally not included in this ZIP. Keep your existing private `.env` files locally and retain the environment variables already configured in Render/Vercel. Never upload secrets to GitHub.
