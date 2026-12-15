#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing .env file"
  exit 1
fi

set -a
source "$ENV_FILE"
set +a

SOURCE_DB="hl360_newapp"
TABLES=(
  customer_details
  provider_details
  hospital_admin_details
  corporate_admin_details
  analyst_details
)

TABLE_ARGS="${TABLES[*]}"

echo "Importing profile tables from ${SOURCE_DB} into ${DB_NAME}..."

mysqldump \
  --host="$DB_HOST" \
  --port="$DB_PORT" \
  --user="$DB_USER" \
  --password="$DB_PASSWORD" \
  --no-create-db \
  --skip-triggers \
  "$SOURCE_DB" $TABLE_ARGS \
| mysql \
  --host="$DB_HOST" \
  --port="$DB_PORT" \
  --user="$DB_USER" \
  --password="$DB_PASSWORD" \
  "$DB_NAME"

echo "Import completed."
