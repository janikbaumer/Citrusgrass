#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

rsync -avz --delete coming-soon/ /var/www/citrusgrass/

echo "Coming-soon placeholder deployed to https://citrusgrass.com"
