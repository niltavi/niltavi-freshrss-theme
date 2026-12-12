<div align="center">

<img src="docs/assets/icon/favicon.svg" width="112" alt="" />

# Niltavi for FreshRSS

*A quiet page for everything you follow.*

[Niltavi UI](https://ui.niltavi.com/) · [简体中文](docs/zh-CN/README.md)

</div>

---

[FreshRSS](https://freshrss.org) is a self-hosted RSS reader with a complete feature set, but its default interface feels more like an admin panel, and once you follow a lot of feeds, a screen full of lists and buttons gets tiring to read. Niltavi for FreshRSS brings the colors and typography of [Niltavi UI](https://ui.niltavi.com/) into FreshRSS: warm cream paper in light mode, deep blue in dark mode, type size and line length tuned for reading, and the decoration the interface doesn't need removed.

The project has two parts. **The theme changes only the look, and the extension adds new reading views.** You can install either one on its own.

![The newspaper view turning three pages, opening a story, and going back](docs/assets/screenshots/newspaper.gif)

<p align="right"><em>Newspaper view</em></p>

## What the theme and the extension do

The theme changes—

- Turns the article list into a channel: each story sits in a bubble with its feed icon beside it, and days are separated by dates.
- Switches between light and dark mode with the system.
- Widens the reading column and enlarges the type on large screens, and stops once the line length is comfortable.
- Redraws every icon, makes categories collapsible, and brings the settings pages and the phone layout into the same style.

The extension changes—

- Adds four views to the toolbar: Compact, Cards, Timeline, and Newspaper.
- Newspaper lays stories out page by page on a 24-column grid, so you can leaf through it like a paper. Long stories become a spread across two pages, and you can choose excerpts or full text.
- Folds long stories to a few lines until you click them, and opens the original when you click a title.
- Adds a bottom tab bar on phones, plus a settings page for spacing, thumbnail position, and which views appear in the toolbar.

All the views above come from the extension, so **I recommend installing the theme and the extension together**. The theme alone works fine too; you get the new look without the new views.

![Channel view in light mode](docs/assets/screenshots/channel.png)

<p align="right"><em>Channel view</em></p>

![Cards view](docs/assets/screenshots/cards.png)

<p align="right"><em>Cards view</em></p>

![Compact view](docs/assets/screenshots/compact.png)

<p align="right"><em>Compact view</em></p>

![Newspaper view in dark mode](docs/assets/screenshots/newspaper-dark.png)

<p align="right"><em>Newspaper view in dark mode</em></p>

## How to install

Install it like any other FreshRSS theme and extension: download this repository and copy the two folders into FreshRSS—

| Folder | Copy to | Then |
| --- | --- | --- |
| `Niltavi` | `p/themes/Niltavi` | Choose **Niltavi** in **Settings → Display → Theme** |
| `xExtension-NiltaviTheme` | `extensions/xExtension-NiltaviTheme` | Enable **Niltavi Theme** in **Settings → Extensions** |

If FreshRSS runs in Docker or on a NAS, the steps differ a little. The [official image](https://hub.docker.com/r/freshrss/freshrss) mounts the extensions folder at `/var/www/FreshRSS/extensions`, so put the extension folder in the matching folder on the host. The theme needs its own mount into the container, as the [FreshRSS theme docs](https://freshrss.github.io/FreshRSS/en/admins/11_Themes.html) describe:

```yaml
services:
  freshrss:
    image: freshrss/freshrss
    volumes:
      - ./extensions:/var/www/FreshRSS/extensions
      - ./themes/Niltavi:/var/www/FreshRSS/p/themes/Niltavi
```

After adding the theme mount, recreate the container once for it to take effect. In Synology and similar NAS container apps, add the same folder mapping in the volume settings. To update later, replace both folders with the new version.

If your AI assistant can reach the server, you can also send it this line and let it do the install:

> Install [niltavi-theme](./) on my FreshRSS instance

<br />

<div>
<a href="docs/en/for-agents.md">For Agents</a>
<a href="https://niltavi.com/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/niltavi-logo-dark.svg" />
  <img align="right" src="docs/assets/niltavi-logo-light.svg" width="75" height="28" alt="Niltavi" />
</picture>
</a>
</div>
