#!/bin/sh
# Copy the theme and extensions to the maintainer's FreshRSS instance over ssh.
# Reads DEPLOY_HOST (an ssh host) and DEPLOY_DIR (the folder holding themes/ and extensions/)
# from tools/deploy.local, which is not committed.
# Usage: tools/deploy.sh [Niltavi] [xExtension-Name ...]  (default: Niltavi xExtension-NiltaviTheme)
# Themes go to ./themes/<Name> (bind-mounted at p/themes/<Name>), extensions to ./extensions.
# Files are updated in place, because replacing a bind-mounted directory would detach it from
# the container; files no longer in the local copy are then removed. (DSM refuses rsync over ssh.)
set -e
cd "$(dirname "$0")/.."
[ $# -gt 0 ] || set -- Niltavi xExtension-NiltaviTheme
[ -f tools/deploy.local ] || { echo "tools/deploy.local is missing: set DEPLOY_HOST and DEPLOY_DIR there" >&2; exit 1; }
. tools/deploy.local
REMOTE=$DEPLOY_DIR
for item in "$@"; do
	case "$item" in
		xExtension-*) dest=extensions ;;
		*) dest=themes ;;
	esac
	keep=$(cd "$item" && find . -type f ! -name .DS_Store | sort | tr '\n' ' ')
	COPYFILE_DISABLE=1 tar --no-xattrs --exclude .DS_Store -czf - -C "$item" . \
		| ssh "$DEPLOY_HOST" "set -e; mkdir -p '$REMOTE/$dest/$item'; cd '$REMOTE/$dest/$item'; tar xzf -;
			find . -type f | while read -r f; do case ' $keep ' in *\" \$f \"*) ;; *) rm -f \"\$f\";; esac; done;
			find . -mindepth 1 -type d -empty -delete; chmod -R a+rX ."
	echo "deployed $item -> $dest"
done
