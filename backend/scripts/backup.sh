#!/usr/bin/env bash
#
# Sauvegarde quotidienne de StudentSwap : base PostgreSQL + photos (uploads).
# Garde les 14 dernières sauvegardes dans ~/backups/studentswap.
#
# Lancé chaque nuit par cron (crontab -l pour voir l'horaire).
# Manuel : bash scripts/backup.sh
#
# Copie hors du serveur (recommandé) : définir BACKUP_REMOTE, par exemple
#   BACKUP_REMOTE="louca@serveur2-backup:/backups/studentswap"
# dans ~/.studentswap-backup.env ; les sauvegardes y sont copiées avec rsync.
#
# Restaurer la base :
#   pg_restore --clean --if-exists -d <base> ~/backups/studentswap/db-<date>.dump

set -euo pipefail

BACKEND_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$HOME/backups/studentswap}"
KEEP_DAYS=14
STAMP="$(date +%F_%H%M)"

# Réglages optionnels (BACKUP_REMOTE…)
if [ -f "$HOME/.studentswap-backup.env" ]; then
  # shellcheck disable=SC1091
  source "$HOME/.studentswap-backup.env"
fi

# Identifiants de la base lus dans le .env du backend (rien n'est recopié ailleurs)
env_value() {
  grep -E "^$1=" "$BACKEND_DIR/.env" | head -1 | cut -d= -f2- | sed -E 's/^"(.*)"$/\1/'
}

export PGHOST="$(env_value DB_HOST)"
export PGPORT="$(env_value DB_PORT)"
export PGDATABASE="$(env_value DB_NAME)"
export PGUSER="$(env_value DB_USER)"
export PGPASSWORD="$(env_value DB_PASSWORD)"

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

# Base : format compressé de pg_dump, restaurable table par table
pg_dump --format=custom --file="$BACKUP_DIR/db-$STAMP.dump"

# Vérifie que la sauvegarde est lisible avant de supprimer les anciennes
pg_restore --list "$BACKUP_DIR/db-$STAMP.dump" > /dev/null

# Photos des articles et des profils
tar -czf "$BACKUP_DIR/uploads-$STAMP.tar.gz" -C "$BACKEND_DIR" uploads

chmod 600 "$BACKUP_DIR/db-$STAMP.dump" "$BACKUP_DIR/uploads-$STAMP.tar.gz"

# Rotation : on ne garde que les KEEP_DAYS derniers jours
find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'db-*.dump' -o -name 'uploads-*.tar.gz' \) \
  -mtime +"$KEEP_DAYS" -delete

# Copie hors du serveur si configurée
if [ -n "${BACKUP_REMOTE:-}" ]; then
  rsync -a --delete -e "ssh -o BatchMode=yes -o ConnectTimeout=20" \
    "$BACKUP_DIR/" "$BACKUP_REMOTE/"
fi

echo "$(date '+%F %T') sauvegarde OK : db-$STAMP.dump ($(du -h "$BACKUP_DIR/db-$STAMP.dump" | cut -f1)), uploads-$STAMP.tar.gz ($(du -h "$BACKUP_DIR/uploads-$STAMP.tar.gz" | cut -f1))"
