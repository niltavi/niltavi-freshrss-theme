# For Agents

[Repository](../../README.md)

This repository holds a FreshRSS 1.30 theme and its companion extension. Read FreshRSS's [theme](https://freshrss.github.io/FreshRSS/en/developers/04_Frontend/02_Design.html) and [extension](https://freshrss.github.io/FreshRSS/en/developers/03_Backend/05_Extensions.html) guides before changing them. Colors, radii, and motion come from [Niltavi UI](https://github.com/niltavi/niltavi-ui).

| Path | Installs to | Contents |
| --- | --- | --- |
| `Niltavi/` | `p/themes/Niltavi` | The theme: `niltavi.css`, icons, thumbnail |
| `xExtension-NiltaviTheme/` | `extensions/xExtension-NiltaviTheme` | The extension: views, folded posts, phone tab bar, settings, and its own icons in `static/icons` |
| `tools/` | Not installed | Icon build, local demo, and the maintainer's deploy script |
| `docs/` | Not installed | README translation, this guide, images |

Nothing is shared between the two installable folders. The extension runs only while the Niltavi theme is active; the theme never needs the extension.

## Install for a user

When someone asks you to install this on their FreshRSS instance:

1. Find out how FreshRSS runs: the official Docker image, Docker Compose, a NAS container app, or a plain web server. Find the FreshRSS root, or the host folders mapped to `/var/www/FreshRSS/extensions` and `/var/www/FreshRSS/p/themes`.
2. Copy `Niltavi` to `p/themes/Niltavi` and `xExtension-NiltaviTheme` to the extensions folder. In Docker, put the extension in the host folder behind the `extensions` volume, and add a bind mount for the theme, `<host>/Niltavi:/var/www/FreshRSS/p/themes/Niltavi`, as the FreshRSS theme guide shows. A theme copied into a running container's `p/themes` is lost when the image is updated.
3. Keep the names: FreshRSS uses the theme folder name as the theme ID, and extensions must sit directly in the extensions folder.
4. Make the files readable by the web server user (`www-data` in the official image).
5. If the compose file or container settings changed, show the change and ask before recreating the container. Then ask the user to choose **Niltavi** under Settings → Display and enable **Niltavi Theme** under Settings → Extensions, or set `theme` and `extensions_enabled` in their user config if they ask you to.

Copy files and edit mounts. Do not run this repository's scripts on someone else's server: `tools/deploy.sh` targets the maintainer's NAS and is kept only as a reference for updating files in place behind a bind mount.

## Edit

- The theme must work without the extension and change only the look. Hang every rule that needs the extension on a class the extension adds, such as `nt-view-*` or `nt-has-tabbar`.
- FreshRSS themes cannot load scripts. Put behaviour in the extension.
- Icons only the extension uses go in `xExtension-NiltaviTheme/static/icons` and load through `extIcon()`. Icons the theme CSS uses stay in `Niltavi/icons`.
- Use the `--nt-*` tokens for colors, radii, and motion. Do not hard-code colors.
- Base styles use ID selectors, so overrides often need a `:root:root…` prefix. Raise specificity rather than using `!important`.
- Hover states must not change padding, margins, or size.
- Regenerate icons with `python3 tools/build-icons.py <@tabler/icons icons folder>`. When an icon changes, bump `ICON_VERSION` in `niltavi-theme.js`, since browsers cache icons for 30 days.
- The project icon's source is `docs/assets/icon/symbol.svg`, traced from an image-model drawing. After changing it, run `python3 tools/generate-icon.py` and upload `icon-512.png` (Gitea avatar) and `icon-1024.png` again wherever the icon is used.

## Check

```sh
node path/to/niltavi-ui/skills/niltavi-ui/scripts/niltavi.mjs check Niltavi/niltavi.css
node --check xExtension-NiltaviTheme/static/niltavi-theme.js
node --check xExtension-NiltaviTheme/static/niltavi-paper.js
sh tools/demo/demo.sh
```

The checker must report 0 errors and 0 warnings. `demo.sh` starts a FreshRSS container at http://127.0.0.1:8766 with both folders mounted and the design, art, and science feeds in `tools/demo/feeds.opml`; README screenshots come from it at 1920 × 1080. Check every view in light and dark, at phone width and on a wide screen, with the extension both on and off.

## Release

Bump `version` in both `metadata.json` files when behaviour changes. Commit and push to `main`, then update the maintainer's instance with `sh tools/deploy.sh`, which reads the ssh host and folder from the uncommitted `tools/deploy.local`.
