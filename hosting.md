# Jeevee MERN — AWS EC2 Hosting & CI/CD Documentation

This document explains the exact hosting architecture, the project-specific adaptations made for the **Jeevee** (`jeevee-mern`) repository, the infrastructure files created, and the step-by-step process to deploy and maintain the live application on AWS EC2.

---

## 1. Hosting Architecture Overview

```
                         [ USER / BROWSER ]
                                 │
                         HTTP (Port 80)
                                 ▼
               ┌───────────────────────────────────┐
               │       AWS EC2 (Ubuntu 24.04)      │
               │           t2.micro                │
               │                                   │
               │   ┌───────────────────────────┐   │
               │   │   Nginx (Reverse Proxy)   │   │
               │   └─────────────┬─────────────┘   │
               │                 │                 │
               │     ┌───────────┴──────────┐      │
               │     │                      │      │
               │     ▼                      ▼      │
               │  Static SPA            Express    │
               │  /var/www/app/         Backend    │
               │  client/dist           (PM2)      │
               │                        Port 5000  │
               └────────────────────────────┬──────┘
                                            │
                                            ▼
                                  [ MongoDB Atlas ]
                                 (24/7 Cloud DB - M0)
```

### How It Works
- **AWS CloudFormation (`infra/ec2-instance.yaml`)**: Provisions the EC2 instance (`t2.micro`, Ubuntu 24.04 LTS), opens ports `80` (HTTP) and `22` (SSH) via a Security Group, creates an SSH KeyPair stored in AWS Systems Manager (SSM) Parameter Store, and runs a `UserData` bootstrap script to install Node.js 22, Git, Nginx, and PM2.
- **Nginx (`infra/nginx.conf`)**: Listens on port `80`, serves the compiled React frontend from `/var/www/app/client/dist` with SPA fallback (`try_files $uri $uri/ /index.html`), and reverse-proxies `/api/` and `/uploads/` to the Express backend on `127.0.0.1:5000`.
- **PM2 (`server/ecosystem.config.cjs`)**: Keeps the Node.js/Express backend running in `fork` mode (`instances: 1` for `t2.micro` stability) with automatic restarts and systemd startup persistence.
- **GitHub Actions (`.github/workflows/deploy.yml`)**: On every push to `main` (or manual `workflow_dispatch`), builds the frontend to verify there are no build errors, deploys/updates the CloudFormation stack, fetches the EC2 Public IP and SSM SSH key, SSH-es into EC2, pulls the latest code, writes `/var/www/app/.env` from GitHub Secrets, rebuilds the frontend, and reloads PM2 and Nginx.

---

## 2. Project-Specific Adaptations Made

Before creating the infrastructure files, the `jeevee-mern` codebase was inspected and the deployment template was adapted to match it:

1. **Frontend API Base URL (`client/src/api/client.js`)**:
   - Already configured with `const API_BASE = "/api";`, so production requests automatically go through Nginx on the same origin without `localhost` errors.
2. **Backend Entry Point & Port (`server/src/server.js`)**:
   - Entry point is `src/server.js` inside `server/`, listening on `process.env.PORT || 5000`.
   - Serves uploaded files at `/uploads` from `server/uploads`.
3. **Environment File Path & Variable Names**:
   - `server/src/server.js` loads `.env` from `../../.env` relative to `server/src/server.js` — which resolves to the **repository root** (`/var/www/app/.env`), not `server/.env`.
   - `server/src/config/db.js` reads `process.env.MONGO_URI` (not `MONGODB_URI`).
   - Therefore, `.github/workflows/deploy.yml` writes `/var/www/app/.env` with `PORT`, `NODE_ENV`, `CLIENT_URL`, `MONGO_URI`, `JWT_SECRET`, and `JWT_EXPIRES_IN`.
4. **Automatic Repository URL in CloudFormation**:
   - `infra/ec2-instance.yaml` accepts a `GitHubRepoUrl` parameter, and `.github/workflows/deploy.yml` automatically passes `https://github.com/${{ github.repository }}.git` so you do not need to hardcode your GitHub username or repository name. *(Your GitHub repository must be **public** for `UserData` `git clone` to succeed without credentials.)*

---

## 3. Infrastructure Files Created

| File | Purpose |
|---|---|
| [`infra/ec2-instance.yaml`](infra/ec2-instance.yaml) | CloudFormation template for EC2, Security Group, SSM KeyPair, and `UserData` bootstrap. |
| [`infra/nginx.conf`](infra/nginx.conf) | Nginx reverse proxy for `client/dist`, `/api/`, and `/uploads/`. |
| [`server/ecosystem.config.cjs`](server/ecosystem.config.cjs) | PM2 process configuration (`fork` mode, 1 instance, port `5000`). |
| [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | Automated CI/CD pipeline triggered on push to `main`. |

---

## 4. Step-by-Step Setup Guide

### Step 1: Set Up MongoDB Atlas (Cloud Database)
1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com/) and create a free **M0 Cluster**.
2. Go to **Database Access** $\rightarrow$ create a database user with a username and password.
3. Go to **Network Access** $\rightarrow$ **Add IP Address** $\rightarrow$ select **Allow Access from Anywhere (`0.0.0.0/0`)** $\rightarrow$ **Confirm**.
4. Go to **Database** $\rightarrow$ **Connect** $\rightarrow$ **Drivers** and copy your connection string:
   ```
   mongodb+srv://<USERNAME>:<PASSWORD>@<CLUSTER>.mongodb.net/jeevee?retryWrites=true&w=majority
   ```

### Step 2: Collect AWS Credentials
1. Open your AWS Learner Lab / VocLabs console and click **Start Lab** until the status indicator turns **green**.
2. Click **AWS Details** $\rightarrow$ **Show** next to AWS CLI.
3. Copy these three values from `[default]`:
   - `aws_access_key_id`
   - `aws_secret_access_key`
   - `aws_session_token`

### Step 3: Push Code to a Public GitHub Repository
Initialize Git (if not already initialized) and push to `main`:
```bash
git init
git branch -M main
git add .
git commit -m "feat(hosting): add AWS CloudFormation, Nginx, PM2, and GitHub Actions CI/CD"
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

### Step 4: Configure GitHub Secrets & Variables
In your GitHub repository, go to **Settings $\rightarrow$ Secrets and variables $\rightarrow$ Actions**:

Add these **Repository Secrets**:
| Secret Name | Value |
|---|---|
| `AWS_ACCESS_KEY_ID` | Your `aws_access_key_id` (`ASIA...`) |
| `AWS_SECRET_ACCESS_KEY` | Your `aws_secret_access_key` |
| `AWS_SESSION_TOKEN` | Your `aws_session_token` |
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A strong random secret string for JWT signing |

Add this **Repository Variable** (under the **Variables** tab):
| Variable Name | Value |
|---|---|
| `AWS_REGION` | `us-east-1` |

### Step 5: Run & Verify Deployment
1. Go to the **Actions** tab in your GitHub repository.
2. If you added Secrets after pushing, click **Deploy Jeevee Web Application (CloudFormation + SSH)** $\rightarrow$ **Run workflow** (or push a new commit to `main`).
3. Wait 6–8 minutes on the first run for EC2 creation and `cloud-init` bootstrap.
4. Expand the **Print Live Web Application URL** step to get your live link (`http://<EC2_PUBLIC_IP>`).

---

## 5. Optional: Seeding Sample Data in Production
If your MongoDB Atlas database is empty and you want to seed initial products, connect to EC2 via **EC2 Instance Connect** in the AWS Console and run:
```bash
cd /var/www/app
npm run seed
```

---

## 6. Recovering After AWS Lab Expiration
In AWS Academy / Learner Lab, sessions expire after 4 hours and stop the EC2 instance:
1. Click **Start Lab** in VocLabs and wait for the green indicator.
2. Copy the new `aws_access_key_id`, `aws_secret_access_key`, and `aws_session_token` from **AWS Details $\rightarrow$ Show**.
3. Update those three secrets in GitHub (**Settings $\rightarrow$ Secrets and variables $\rightarrow$ Actions**).
4. In GitHub **Actions**, open the latest workflow run and click **Re-run all jobs**.
5. CloudFormation will update the instance and bring the site back online automatically.

---

## 7. Useful Server Debugging Commands
Run these on EC2 via **EC2 Instance Connect**:
```bash
pm2 status                          # Check backend status
pm2 logs --lines 50                 # View backend logs
pm2 restart all --update-env        # Restart backend with updated .env
sudo nginx -t && sudo systemctl reload nginx  # Validate and reload Nginx
sudo tail -f /var/log/nginx/error.log         # Inspect Nginx errors
```
