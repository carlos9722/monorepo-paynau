#!/bin/bash
set -euo pipefail
# Ejecuta después de z-load-schema.sh (orden alfabético en docker-entrypoint-initdb.d)
mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" alumnos_db < /seed.sql
