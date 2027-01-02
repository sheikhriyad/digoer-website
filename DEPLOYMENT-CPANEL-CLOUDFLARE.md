# Digoer Hybrid Architecture (GitHub + cPanel Control + Zero-CPU Cloudflare Edge)

This setup gives you:
- **Full cPanel & Custom Domain Control (`digoer.com`):** Your domain DNS, SSL, and email (`hello@digoer.com`) stay safely in cPanel, synced directly from GitHub (`sheikhriyad/digoer-website`).
- **Near-Zero cPanel CPU/RAM Usage:** Normal page loads serve static HTML/CSS/JS/JSON via `.htaccess` + browser cache (zero PHP/WordPress/MySQL queries).
- **Heavy Tools Offloaded to Cloudflare Edge + R2:** Zero cPanel bandwidth, disk, or inode consumption for large uploads and utilities.

---

## Step 1: Connect GitHub -> cPanel (1-Click Sync)
1. Back up your old WordPress database/files in cPanel first, leaving `/mail/` (cPanel Email) untouched.
2. Open **cPanel -> Git™ Version Control -> Create**:
   - **Clone URL:** `https://github.com/sheikhriyad/digoer-website.git`
   - **Repository Path:** `/home/YOUR_USER/repos/digoer-website`
   - **Repository Name:** `digoer-website`
3. Whenever you edit anything (or push via `/admin/`), open **Manage -> Pull or Deploy -> Update from Remote -> Deploy HEAD Commit**.
   - `.cpanel.yml` automatically deploys only static site files to `public_html/` (skipping `workers/` and `.git/`).

## Step 2: Offload Heavy Tools to Cloudflare R2 + Edge Worker (Zero cPanel Load)
1. In **Cloudflare Dashboard -> R2**, create bucket `digoer-file-shares`.
2. Deploy `workers/r2-file-share/` (`npx wrangler deploy` from inside `workers/r2-file-share/`) and attach custom subdomain `share.digoer.com` in **Workers -> Triggers -> Custom Domains**.
3. Open `https://digoer.com/admin/` -> **WhatsApp & Settings**:
   - Set **R2 File Share Worker URL** to `https://share.digoer.com`
   - Set **Form Webhook URL** to `https://share.digoer.com/api/enquiry` (or your Formspree/Web3Forms URL)
   - Click **Publish to GitHub**, then pull in cPanel (or Cloudflare Pages auto-deploys!).
