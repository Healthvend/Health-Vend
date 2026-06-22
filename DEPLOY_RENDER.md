# Permanent Deployment (Render + Domain + Google)

## 1) Push project to GitHub
- Create a new GitHub repository.
- Push this project folder.

## 2) Deploy on Render
- Open Render dashboard: https://render.com
- New > Web Service > Connect your GitHub repo.
- Render will detect `render.yaml` automatically.
- Deploy.

After deployment, your app gets a permanent URL like:
- `https://your-app-name.onrender.com`

## 3) Add your custom domain
- In Render service: Settings > Custom Domains.
- Add your domain (example: `dashboard.yourdomain.com`).
- Add DNS records as Render shows.
- Wait for SSL to become active.

## 4) Make logo permanent for all users
- Login as admin on live site.
- Upload logo from sidebar/logo area.
- Logo is stored server-side through `/api/admin/logo`.
- All users will see same logo on next load.

## 5) Google indexing
- Open Google Search Console: https://search.google.com/search-console
- Add your domain property.
- Verify ownership.
- Submit sitemap URL:
  - `https://your-domain.com/sitemap.xml`

## Notes
- Keep your Render service running for global access.
- If you need strict long-term file persistence for logos/data, move `data/` to managed storage/database (Supabase or managed Postgres).
