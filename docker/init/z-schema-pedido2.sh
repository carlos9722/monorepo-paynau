#!/bin/bash
set -euo pipefail
# Tras z-load-schema.sh (schema.sql). Antes de seeds.
mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" alumnos_db < /schema_pedido2.sql
