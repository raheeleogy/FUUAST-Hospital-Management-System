# HMS Update Notes

This update contains only the requested changes:

1. Replaced the generic floating contact message symbol with a recognizable WhatsApp mark. The existing WhatsApp URL, number, message, button position, and other contact buttons are unchanged.
2. Improved the Admin/Receptionist payment receipt modal:
   - JPG, PNG, and WEBP receipts display as an image preview.
   - PDF receipts display in an embedded viewer, with an option to open in a new tab.
   - Added a Download Receipt button that uses the uploaded filename and the appropriate file extension.
   - Added a clear error when a receipt payload is unavailable.

No database schema, payment workflow, appointment approval workflow, email configuration, or deployment configuration was intentionally changed.

## Before running locally

The ZIP intentionally excludes `.env` files, `.git`, and `node_modules`:
- `.env` files can contain private credentials. Keep your existing local environment files in a secure backup and restore them into `backend/` and `frontend/` as appropriate.
- Install dependencies from each package manifest with `npm install` in `frontend/` and `backend/`.
- Do not upload real secrets to GitHub. The included `.env.example` files are templates only.

## Validation

The two modified JSX files passed syntax parsing. A full Vite production build could not be run in the packaging environment because the uploaded `node_modules` contains Windows-only native optional dependencies; install dependencies on your Windows machine before running the build.
