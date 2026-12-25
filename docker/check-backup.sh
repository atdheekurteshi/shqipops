#!/bin/sh
# Proves the off-site backup works: restores it to a temporary file, runs a full integrity
# check and prints what is in it. Does not touch the live database.
set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
litestream restore -integrity-check full -o "$dir/check.db" "$DB_PATH"
cd /app
node -e "
const db = new (require('better-sqlite3'))(process.argv[1], { readonly: true });
const one = (sql) => Object.values(db.prepare(sql).get())[0];
console.log('Backup OK:', one('SELECT count(*) FROM users'), 'users, latest signup', one('SELECT max(created_at) FROM users'), 'UTC,', one('SELECT count(*) FROM submissions'), 'submissions');
" "$dir/check.db"
