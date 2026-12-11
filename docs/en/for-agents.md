# For Agents

[Repository](../../README.md)

This repository holds a FreshRSS 1.30 theme and its companion extension. Read FreshRSS's [theme](https://freshrss.github.io/FreshRSS/en/developers/04_Frontend/02_Design.html) and [extension](https://freshrss.github.io/FreshRSS/en/developers/03_Backend/05_Extensions.html) guides before changing them. Colors, radii, and motion come from [Niltavi UI](https://github.com/niltavi/niltavi-ui).

| Path | Installs to | Contents |
| --- | --- | --- |
| `Niltavi/` | `p/themes/Niltavi` | `niltavi.css` and Tabler icons |
| `xExtension-NiltaviTheme/` | `extensions/` | Views, folded excerpts, phone tab bar, settings |
| `user-css/` | User CSS extension | Article typography |
| `tools/` | — | Deploy, icon build, and screenshot scripts |

## Edit

- The theme must work without the extension and change only the look. Hang every rule that needs the extension on a class the extension adds, such as `nt-view-*` or `nt-has-tabbar`.
- FreshRSS themes cannot load scripts. Put behaviour in the extension.
- Use the `--nt-*` tokens for colors, radii, and motion. Do not hard-code colors.
- Base styles use ID selectors, so overrides often need a `:root:root…` prefix. Raise specificity rather than using `!important`.
- Hover states must not change padding, margins, or size.
- Regenerate icons with `python3 tools/build-icons.py <@tabler/icons icons folder>`. When a toolbar icon changes, bump `ICON_VERSION` in `niltavi-theme.js`, since browsers cache theme icons for 30 days.

## Check

```sh
node path/to/niltavi-ui/skills/niltavi-ui/scripts/niltavi.mjs check Niltavi/niltavi.css
node --check xExtension-NiltaviTheme/static/niltavi-theme.js
node --check xExtension-NiltaviTheme/static/niltavi-paper.js
```

The checker must report 0 errors and 0 warnings. Then check every view in light and dark, at phone width and on a wide screen, with the extension both on and off.

## Release

Run `sh tools/deploy.sh` to copy the theme and extension to the FreshRSS instance. Commit and push to `main` on Gitea.
