#!/usr/bin/env bash
# Zero-SSH CloudPanel Cron Bootstrap & Watchdog for realestate.stradigtech.com
#
# Add this Cron Job in CloudPanel -> Sites -> realestate.stradigtech.com -> Cron Jobs:
# Schedule: Every 5 minutes (*/5 * * * *)
# Command:  /bin/bash /home/SITE_USER/htdocs/realestate.stradigtech.com/deploy/cron-bootstrap.sh
#
# What it does automatically (no SSH required):
# 1. Prevents duplicate installs/builds using a lockfile.
# 2. Loads `.env` variables.
# 3. Auto-installs Linux `node_modules` on first run (if missing).
# 4. Auto-builds Next.js production bundle (if `.next/BUILD_ID` is missing or `.rebuild` file exists).
# 5. Restarts cleanly if you drop an empty `.restart` file in the site root via File Manager.
# 6. Starts the Next.js server on 127.0.0.1:3000 if not currently healthy.

set -u

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$APP_DIR" || exit 1

mkdir -p "$APP_DIR/logs" "$APP_DIR/.data/uploads"
LOG_FILE="$APP_DIR/logs/app.log"
CRON_LOG="$APP_DIR/logs/cron.log"
LOCK_FILE="$APP_DIR/.data/cron.lock"
PID_FILE="$APP_DIR/.data/app.pid"

# Ensure common CloudPanel / NVM Node paths are available to cron
export PATH="$HOME/.nvm/versions/node/$(ls "$HOME/.nvm/versions/node" 2>/dev/null | tail -n 1)/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

log() {
  echo "[$(date -u '+%Y-%m-%d %H:%M:%S UTC')] $*" >> "$CRON_LOG"
}

# Avoid overlapping cron runs while npm install / next build is running
if [ -f "$LOCK_FILE" ]; then
  LOCK_PID="$(cat "$LOCK_FILE" 2>/dev/null || true)"
  if [ -n "$LOCK_PID" ] && kill -0 "$LOCK_PID" 2>/dev/null; then
    exit 0
  fi
fi
echo $$ > "$LOCK_FILE"
trap 'rm -f "$LOCK_FILE"' EXIT

# Load .env safely
if [ -f "$APP_DIR/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "$APP_DIR/.env"
  set +a
fi

PORT="${PORT:-3000}"
HEALTH_URL="http://127.0.0.1:${PORT}/robots.txt"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  log "ERROR: node/npm not found in PATH ($PATH). Install Node.js 20+ via CloudPanel."
  exit 1
fi

stop_server() {
  if [ -f "$PID_FILE" ]; then
    OLD_PID="$(cat "$PID_FILE" 2>/dev/null || true)"
    if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
      log "Stopping running server PID $OLD_PID"
      kill "$OLD_PID" 2>/dev/null || true
      sleep 2
      kill -9 "$OLD_PID" 2>/dev/null || true
    fi
    rm -f "$PID_FILE"
  fi
}

# Handle optional .restart / .rebuild triggers uploaded via File Manager
FORCE_REBUILD=0
if [ -f "$APP_DIR/.rebuild" ]; then
  log "Detected .rebuild trigger file."
  rm -f "$APP_DIR/.rebuild"
  FORCE_REBUILD=1
  stop_server
fi

if [ -f "$APP_DIR/.restart" ]; then
  log "Detected .restart trigger file."
  rm -f "$APP_DIR/.restart"
  stop_server
fi

# 1. Install dependencies on first boot (or when missing)
if [ ! -d "$APP_DIR/node_modules/next" ]; then
  log "Installing Linux dependencies via npm install..."
  npm install --no-audit --no-fund --legacy-peer-deps >> "$CRON_LOG" 2>&1 || {
    log "ERROR: npm install failed."
    exit 1
  }
fi

# 2. Generate Prisma client (MySQL) if schema exists
if [ -f "$APP_DIR/prisma/schema.prisma" ] && [ ! -d "$APP_DIR/node_modules/.prisma/client" ]; then
  log "Generating Prisma client..."
  npx prisma generate >> "$CRON_LOG" 2>&1 || log "WARN: prisma generate skipped."
fi

# 3. Build Next.js production bundle if missing or forced
if [ "$FORCE_REBUILD" -eq 1 ] || [ ! -f "$APP_DIR/.next/BUILD_ID" ]; then
  log "Building Next.js production bundle..."
  stop_server
  npm run build >> "$CRON_LOG" 2>&1 || {
    log "ERROR: npm run build failed."
    exit 1
  }
  log "Build completed successfully."
fi

# 4. If server is already healthy, exit quietly
if curl -fsS --max-time 3 "$HEALTH_URL" >/dev/null 2>&1; then
  exit 0
fi

# 5. Otherwise start (or restart) Next.js production server
stop_server
log "Starting Next.js production server on 127.0.0.1:${PORT}..."
nohup npm run start -- -p "$PORT" -H 127.0.0.1 >> "$LOG_FILE" 2>&1 &
NEW_PID=$!
echo "$NEW_PID" > "$PID_FILE"
log "Started PID $NEW_PID."
