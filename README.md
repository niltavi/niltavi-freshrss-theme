<div align="center">

<img src="docs/assets/niltavi-bird.svg" width="112" alt="A blue and yellow niltava resting on a branch" />

# Niltavi for FreshRSS

*A quiet page for everything you follow.*

[Niltavi UI](https://ui.niltavi.com/) · [简体中文](docs/zh-CN/README.md)

</div>

---

Niltavi brings the calm of a well-made page to [FreshRSS](https://freshrss.org). By day, stories rest on warm paper in forest-green ink, and a touch of niltava blue marks what is new. By night the paper gives way to the deep blue of a forest after dusk, and the words stay soft and clear. Generous margins, graceful type, and a few considered details. Nothing asks for your attention before the stories do.

![The newspaper view turning three pages, opening a story as a full-page spread, and going back](docs/assets/screenshots/newspaper.gif)

**The theme**

- Lays out your feeds like a channel: each story in a soft bubble beside its feed's icon, with a marker for every day.
- Follows your system between warm paper by day and night-forest blue after dark.
- Widens the reading column and type on large screens, and stops at a comfortable line length.
- Redraws the icons, folds the category tree, and restyles the settings pages and the phone layout to match.

**The extension**

- Adds compact, card, timeline, and newspaper views to the toolbar.
- Sets the newspaper view page by page on a 24-column grid, turned like a broadsheet. A long story becomes a two-page spread. Show excerpts or the full text.
- Folds long stories to a few lines until you open them, and opens the original article when you click a title.
- Adds a tab bar on phones, and a settings page for spacing, thumbnail side, and the views in the toolbar.

We strongly recommend installing both: the extension brings the views you see here. The theme also works on its own and changes only the look.

![The channel view in light mode: stories in bubbles on warm paper, each with a large picture, beside the category sidebar](docs/assets/screenshots/channel.png)

![The card view: a five-column grid of picture cards from design and art feeds](docs/assets/screenshots/cards.png)

![The compact view: one row per story with source, title, excerpt, and a small picture on the right](docs/assets/screenshots/compact.png)

![The newspaper view in dark mode: a lead story with a large picture beside a second story in two columns, on deep night blue](docs/assets/screenshots/newspaper-dark.png)

## Install

Download this repository and copy two folders into your FreshRSS installation:

| Folder | Copy to | Then |
| --- | --- | --- |
| `Niltavi` | `p/themes/Niltavi` | Choose **Niltavi** under **Settings → Display → Theme** |
| `xExtension-NiltaviTheme` | `extensions/xExtension-NiltaviTheme` | Enable **Niltavi Theme** under **Settings → Extensions** |

**Docker or a NAS.** The [official image](https://hub.docker.com/r/freshrss/freshrss) keeps extensions in a volume at `/var/www/FreshRSS/extensions`: put the extension folder in the host folder mapped there. Mount the theme folder into the container, as the [FreshRSS theme guide](https://freshrss.github.io/FreshRSS/en/admins/11_Themes.html) suggests:

```yaml
services:
  freshrss:
    image: freshrss/freshrss
    volumes:
      - ./extensions:/var/www/FreshRSS/extensions
      - ./themes/Niltavi:/var/www/FreshRSS/p/themes/Niltavi
```

Recreate the container after adding the theme mount. On Synology and similar NAS apps, add the same folder mapping in the container's volume settings. To update, replace both folders with the new ones.

You can also ask an AI assistant with access to your server:

> Install niltavi-theme on my FreshRSS instance: niltavi-freshrss-theme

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
