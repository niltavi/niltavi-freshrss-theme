#!/bin/sh
# Start a throwaway FreshRSS with the theme, the extension and English sample feeds,
# for checking changes and taking screenshots. Usage: sh tools/demo/demo.sh [port]
# Open http://127.0.0.1:<port>/ (no sign-in). Remove it with: docker rm -f niltavi-demo
set -e
cd "$(dirname "$0")/../.."
PORT=${1:-8766}
ROOT=$(pwd)
docker rm -f niltavi-demo >/dev/null 2>&1 || true
docker run -d --name niltavi-demo -p "127.0.0.1:$PORT:80" -e TZ=UTC \
	-v "$ROOT/Niltavi:/var/www/FreshRSS/p/themes/Niltavi:ro" \
	-v "$ROOT/xExtension-NiltaviTheme:/var/www/FreshRSS/extensions/xExtension-NiltaviTheme" \
	-v "$ROOT/tools/demo/feeds.opml:/tmp/feeds.opml:ro" \
	freshrss/freshrss:1.30.4 >/dev/null
sleep 3
run() { docker exec -u www-data niltavi-demo php "/var/www/FreshRSS/cli/$@"; }
run do-install.php --default-user=demo --auth-type=none --language=en --base-url="http://127.0.0.1:$PORT" --db-type=sqlite --disable-update
run create-user.php --user=demo --language=en --no-default-feeds
run import-for-user.php --user=demo --filename=/tmp/feeds.opml
docker exec -u www-data niltavi-demo php -r '
	$file = "/var/www/FreshRSS/data/users/demo/config.php";
	$conf = include $file;
	$conf["theme"] = "Niltavi";
	$conf["html5_enable_notif"] = false;
	$conf["extensions_enabled"] = ["Niltavi Theme" => true];
	file_put_contents($file, "<?php\nreturn " . var_export($conf, true) . ";\n");'
run actualize-user.php --user=demo
echo "Ready: http://127.0.0.1:$PORT/"
