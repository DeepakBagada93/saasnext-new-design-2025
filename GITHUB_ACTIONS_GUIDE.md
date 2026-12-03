# GitHub Actions Deployment Guide (`saasnext.in`)

This guide explains how to configure, trigger, monitor, and troubleshoot automatic deployments for `saasnext-laravel` using [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

---

## 1. How Auto-Deployment Works

Every time code is pushed to the `main` branch (or triggered manually), GitHub Actions runs the **`Deploy Laravel to Hostinger`** workflow:

1. **Checks out** the repository.
2. **Sets up PHP 8.3 & Node.js 22.**
3. **Installs Composer dependencies** and runs `php artisan test` (PHPUnit).
4. **Builds production assets** (`npm ci --legacy-peer-deps && npm run build`).
5. **Deploys to Hostinger** via `rsync` over SSH into `HOSTINGER_PATH`.
6. **Runs server commands** over SSH:
   - `php artisan migrate --force`
   - `rm -f public/storage public/hot`
   - `php artisan storage:link`
   - `php artisan config:cache && php artisan route:cache && php artisan view:cache`

---

## 2. One-Time Setup: Add GitHub Repository Secrets

For the **Deploy to Hostinger via SSH + Rsync** step to run, add these **5 Repository secrets** (not Environment secrets):

1. Open your repository on GitHub:
   `https://github.com/DeepakBagada93/saasnext-new-design-2025`
2. Go to **Settings → Secrets and variables → Actions → Repository secrets**.
3. Click **New repository secret** and copy-paste each of the following:

| Secret Name | Value (Copy & Paste) |
| :--- | :--- |
| `HOSTINGER_HOST` | `86.38.243.124` |
| `HOSTINGER_PORT` | `65002` |
| `HOSTINGER_USER` | `u775719140` |
| `HOSTINGER_PATH` | `/home/u775719140/domains/saasnext.in/public_html` |
| `HOSTINGER_SSH_KEY` | Run the command below on your Mac and paste (`Cmd + V`) |

Copy your SSH private key to clipboard:
```bash
cat ~/.ssh/hostinger_deploy | pbcopy
```

---

## 3. Triggering a Deployment

### Automatic (Recommended)
Push any commit to `main`:
```bash
git add .
git commit -m "your commit message"
git push origin main
```

### Manual Trigger (Without Pushing Code)
1. Go to **GitHub → Actions → Deploy Laravel to Hostinger**.
2. Click **Run workflow** (top-right) → select **`main`** → click **Run workflow**.

Or from your terminal using GitHub CLI:
```bash
gh workflow run deploy.yml --ref main
```

---

## 4. Monitoring & Checking Logs

### In the Browser
1. Open the **Actions** tab in your GitHub repository.
2. Click the latest workflow run.
3. Click **`build-and-test`** to inspect each step's live output.

### In Your Terminal (`gh` CLI)
```bash
# List recent runs
gh run list --limit 5

# Watch the currently running workflow live
gh run watch

# View details of the latest run
gh run view

# View only failed step logs
gh run view --log-failed
```

---

## 5. Re-running a Failed Deployment

If a run failed due to a temporary network/SSH hiccup:
1. Open the failed run in **GitHub → Actions**.
2. Click **Re-run all jobs** (or **Re-run failed jobs**).

Or from terminal:
```bash
gh run rerun <RUN_ID>
```

---

## 6. Common Issues & Fixes

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| **"No jobs were run"** (`0s`) | Invalid YAML or invalid expression in `.github/workflows/deploy.yml` (e.g. `secrets.*` inside `if:`). | Check the workflow annotation on GitHub and fix the YAML syntax. |
| **Deploy step says "Skipping deploy"** | One or more of `HOSTINGER_HOST`, `HOSTINGER_USER`, `HOSTINGER_SSH_KEY`, or `HOSTINGER_PATH` is missing in GitHub Secrets. | Add all 5 secrets under **Settings → Secrets and variables → Actions**. |
| **`Permission denied (publickey)`** | Wrong `HOSTINGER_SSH_KEY` or public key not in `~/.ssh/authorized_keys` on Hostinger. | Verify `~/.ssh/hostinger_deploy.pub` is inside `~/.ssh/authorized_keys` on Hostinger and `HOSTINGER_SSH_KEY` matches `~/.ssh/hostinger_deploy`. |
| **Site shows `403 Forbidden`** | Root `.htaccess` missing in `public_html`. | Ensure `.htaccess` exists in the repo root and is not excluded by `rsync`. |
| **PHPUnit or `npm run build` fails** | Test failure or TypeScript/Vite error in your commit. | Run `php artisan test` and `npm run build` locally before pushing. |

---

## 7. Quick Local Pre-Push Checklist

Before pushing to `main`:
```bash
cd saasnext-laravel
php artisan test
npx tsc --noEmit && npm run build
```
If both pass locally, pushing to `main` will build, test, and deploy cleanly to `saasnext.in`.
