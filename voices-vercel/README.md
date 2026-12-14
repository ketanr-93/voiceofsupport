# Voices of Support: deploy on Vercel

Public: anyone can view the list, no login.
Admin: only someone with ADMIN_PASSWORD can add, edit or remove names.

## Deploy
1. Put this folder in a GitHub repo (or run `npx vercel` inside it).
2. Import the repo at vercel.com/new. Framework preset: "Other". Output directory: `public`.
3. In the project: Storage, then Create, then Blob. Connect it to the project.
   This adds BLOB_READ_WRITE_TOKEN automatically.
4. Settings, then Environment Variables: add ADMIN_PASSWORD (a long passphrase, 12+ characters). Apply to Production.
5. Redeploy (Deployments, then the latest, then Redeploy).
6. Settings, then Deployment Protection: make sure Vercel Authentication is OFF for Production,
   otherwise visitors will be asked to log in to Vercel.

## Use
Open your site, scroll to the footer, click "Admin", enter the password.
Add, edit or remove names. Public visitors see changes within about 30 seconds.

## Change the password
Update ADMIN_PASSWORD in Environment Variables and redeploy.
