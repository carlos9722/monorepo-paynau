#!/bin/bash
set -euo pipefail
# Carga schema.sql en la base MYSQL_DATABASE (alumnos_db). Una sola sesión mysql.
mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" alumnos_db < /schema.sql
