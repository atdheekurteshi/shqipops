#!/bin/sh
# Starts the app. With BACKUP_BUCKET set, the app runs under Litestream, which
#  - restores the database from the bucket when the disk is empty, and
#  - streams every change to the bucket while the app runs.
set -eu

data_dir=$(dirname "$DB_PATH")

# Hosts mount the data disk owned by root: fix that, then drop root.
if [ "$(id -u)" = 0 ]; then
  mkdir -p "$data_dir"
  chown -R node:node "$data_dir"
  export HOME=/home/node
  exec setpriv --reuid=node --regid=node --init-groups "$0" "$@"
fi

if [ -z "${BACKUP_BUCKET:-}" ]; then
  if [ -n "${RESTORE_TIMESTAMP:-}" ]; then
    echo "RESTORE_TIMESTAMP is set but BACKUP_BUCKET is not" >&2
    exit 1
  fi
  echo "WARNING: BACKUP_BUCKET is not set. The database is NOT being backed up. See DEPLOY.md." >&2
  exec node dist/server.cjs
fi

: "${BACKUP_REGION:?is required when BACKUP_BUCKET is set}"
: "${BACKUP_ACCESS_KEY_ID:?is required when BACKUP_BUCKET is set}"
: "${BACKUP_SECRET_ACCESS_KEY:?is required when BACKUP_BUCKET is set}"

# Roll back to an earlier moment. Applied once per timestamp, so a later restart with the
# variable still set does not roll back again. The replaced database is kept next to the new one.
if [ -n "${RESTORE_TIMESTAMP:-}" ]; then
  marker="$data_dir/.restored-$RESTORE_TIMESTAMP"
  if [ ! -e "$marker" ]; then
    echo "Restoring the database as of $RESTORE_TIMESTAMP"
    rm -f "$DB_PATH.restoring"*
    litestream restore -timestamp "$RESTORE_TIMESTAMP" -integrity-check full -o "$DB_PATH.restoring" "$DB_PATH"
    stamp=$(date -u +%Y%m%dT%H%M%SZ)
    for suffix in "" -wal -shm; do
      if [ -e "$DB_PATH$suffix" ]; then mv "$DB_PATH$suffix" "$DB_PATH.before-restore-$stamp$suffix"; fi
    done
    rm -rf "$data_dir/.$(basename "$DB_PATH")-litestream"
    mv "$DB_PATH.restoring" "$DB_PATH"
    touch "$marker"
  fi
fi

exec litestream replicate -restore-if-db-not-exists -exec "node dist/server.cjs"
