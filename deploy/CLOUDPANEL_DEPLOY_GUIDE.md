# Zero-SSH CloudPanel Deployment Guide — `realestate.stradigtech.com`

No SSH terminal required! Follow these 6 panel-only steps using CloudPanel's **File Manager**, **Databases / phpMyAdmin**, **SSL/TLS**, and **Cron Jobs**.

---

## Step 1: Verify DNS
Ensure your DNS record points to your VPS IP:
- **Type:** `A`
- **Host:** `realestate`
- **Value:** `<YOUR_VPS_PUBLIC_IP>`

---

## Step 2: Create the Site in CloudPanel
1. Open CloudPanel → **Sites** → **+ Add Site**.
2. Choose **Create a Node.js Site** (preferred — sets up Node.js 20+ & reverse proxy automatically) **OR** a **Reverse Proxy Site** pointing to `http://127.0.0.1:3000`:
   - **Domain Name:** `realestate.stradigtech.com`
   - **Node.js Version:** `20` or `22`
   - **App Port:** `3000`
3. Go to **SSL/TLS** → **Actions** → **New Let's Encrypt Certificate** to enable free `https://`.

*(If you used a Reverse Proxy site, paste [`deploy/nginx-proxy.conf`](nginx-proxy.conf) into the **Vhost** editor so headers and `10M` logo uploads pass cleanly.)*

---

## Step 3: Create the MySQL Database & Import Schema
1. CloudPanel → **Databases** → **+ Add Database**:
   - Create Database Name, User, and strong Password.
2. Click **phpMyAdmin** next to the database.
3. Click **Import** → select **`deploy/mysql-schema.sql`** → click **Import / Go**.
   - Creates all MySQL 8+ / MariaDB InnoDB tables (`utf8mb4`).

---

## Step 4: Upload & Extract the Project Zip
1. CloudPanel → **File Manager** → navigate to:
   `/home/<SITE_USER>/htdocs/realestate.stradigtech.com/`
2. Upload **`realestate-stradigtech-deploy.zip`**.
3. Right-click the zip → **Extract** (make sure `package.json` sits directly inside `/htdocs/realestate.stradigtech.com/`).
4. Copy `deploy/.env.production.example` to `.env` in the site root and fill in:
   - `DATABASE_URL="mysql://DB_USER:DB_PASSWORD@127.0.0.1:3306/DB_NAME"`
   - Strong random strings for `SESSION_SECRET` and `CMS_PREVIEW_SECRET`

---

## Step 5: Add the Zero-SSH Cron Job (Auto-Install, Auto-Build & Auto-Restart)
1. CloudPanel → **Sites** → `realestate.stradigtech.com` → **Cron Jobs** → **+ Add Cron Job**.
2. Set:
   - **Minute / Schedule:** `*/5 * * * *` *(every 5 minutes — checks health in <1s and starts automatically on reboot or crash)*
   - **Command:**
     ```bash
     /bin/bash /home/<SITE_USER>/htdocs/realestate.stradigtech.com/deploy/cron-bootstrap.sh
     ```
   *(Replace `<SITE_USER>` with the actual CloudPanel Site User shown in the Site Overview.)*
3. **First Boot:** Within 5 minutes (or immediately if CloudPanel lets you run once), the cron script automatically:
   - Installs Linux `node_modules`
   - Generates the Prisma MySQL client
   - Builds the production `.next` bundle
   - Starts the app on `127.0.0.1:3000`
   - Logs progress to `logs/cron.log` and runtime logs to `logs/app.log`

---

## Step 6: Restarting or Rebuilding Later (Still Zero SSH!)
- **Restart app:** Create an empty file named `.restart` in the site root via File Manager → next cron run restarts cleanly and removes `.restart`.
- **Rebuild after editing code:** Create an empty file named `.rebuild` in the site root → next cron run rebuilds and restarts cleanly.

---

## Default Login Credentials
- **Super Admin (Logo, CMS, Themes, Plans):** `admin@homelengo.com` / `Password123!`
- **Agency Owner:** `agency@homelengo.com` / `Password123!`
- **Buyer / Renter:** `buyer@homelengo.com` / `Password123!`

> **Important Security Note:** Change the default passwords from **Dashboard → Account Settings** immediately after first login!

> **Note on Database Runtime:** Currently the app's fast runtime layer persists data in `.data/homelengo-db.json` (and uploaded logos in `.data/uploads/`), while `prisma/schema.prisma` + `deploy/mysql-schema.sql` are fully converted and ready for MySQL. This lets your live site launch immediately on `https://realestate.stradigtech.com` with zero SSH headaches while you migrate repository queries to Prisma/MySQL whenever ready.
