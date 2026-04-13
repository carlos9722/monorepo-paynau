#!/bin/bash
set -euo pipefail
# Tras zz-seed.sh (seed.sql de alumnos). Último seed del Pedido 2.
mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" alumnos_db < /seed_pedido2.sql
