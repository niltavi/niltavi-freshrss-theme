<div align="center">

<img src="../assets/icon/favicon.svg" width="112" alt="" />

# Niltavi for FreshRSS

*给你关注的一切，留一页安静。*

[Niltavi UI](https://ui.niltavi.com/zh/) · [English](../../README.md)

</div>

---

[FreshRSS](https://freshrss.org) 是一款自建的 RSS 阅读器，功能足够完善，但默认界面更像一个管理后台，订阅一多，满屏的列表和按钮读起来比较累。Niltavi for FreshRSS 将 [Niltavi UI](https://ui.niltavi.com/zh/) 的配色和排版搬进了 FreshRSS 中：浅色模式是暖米色的纸面，深色模式是深蓝底，字号和行宽都按阅读来调整，界面上不需要的装饰也去掉了。

整个项目分为两部分，**「主题」只改外观，「扩展」负责增加新的阅读视图**，两者可以单独安装。

![报纸视图连翻三版，打开一篇文章，再返回](../assets/screenshots/newspaper.gif)

<p align="right"><em>报纸视图</em></p>

## 主题和扩展分别做了什么

主题部分的改动——

- 将文章列表改成频道的形式，每篇文章放在一个气泡中，旁边显示订阅源图标，不同日期之间有分隔。
- 跟随系统切换浅色和深色模式。
- 在大屏幕上适当加宽阅读栏、放大字号，行宽到合适的长度就不再增加。
- 重绘了全部图标，分类可以折叠，设置页和手机布局也统一成同样的风格。

扩展部分的改动——

- 在工具栏中加入「紧凑」「卡片」「时间线」和「报纸」四种视图。
- 「报纸」视图按 24 栏网格逐版排布，可以像翻报纸一样一版一版地看，长文会排成跨两版的专版，内容可以选择显示摘要或全文。
- 长文默认折叠成几行，点击后展开，点标题则直接打开原文。
- 在手机上加入底部标签栏，另外有一个设置页，可以调整间距、缩略图的位置，以及工具栏中显示哪些视图。

上面提到的几种视图都来自扩展，所以**我建议主题和扩展一起安装**。只装主题也可以正常使用，只是界面换了样式，没有新的视图。

![浅色频道视图](../assets/screenshots/channel.png)

<p align="right"><em>频道视图</em></p>

![卡片视图](../assets/screenshots/cards.png)

<p align="right"><em>卡片视图</em></p>

![紧凑视图](../assets/screenshots/compact.png)

<p align="right"><em>紧凑视图</em></p>

![深色报纸视图](../assets/screenshots/newspaper-dark.png)

<p align="right"><em>深色模式下的报纸视图</em></p>

## 如何安装

安装方法和其他 FreshRSS 主题、扩展一样，下载这个仓库后，将两个文件夹复制到 FreshRSS 的对应目录中——

| 文件夹 | 复制到 | 然后 |
| --- | --- | --- |
| `Niltavi` | `p/themes/Niltavi` | 在「设置 → 显示 → 主题」中选择「Niltavi」 |
| `xExtension-NiltaviTheme` | `extensions/xExtension-NiltaviTheme` | 在「设置 → 扩展」中启用「Niltavi Theme」 |

如果你的 FreshRSS 运行在 Docker 或 NAS 上，做法稍有不同。[官方镜像](https://hub.docker.com/r/freshrss/freshrss)将扩展目录挂载在 `/var/www/FreshRSS/extensions`，把扩展文件夹放进宿主机上对应的目录就可以了。主题则需要按 [FreshRSS 主题文档](https://freshrss.github.io/FreshRSS/en/admins/11_Themes.html)的做法单独挂载进容器：

```yaml
services:
  freshrss:
    image: freshrss/freshrss
    volumes:
      - ./extensions:/var/www/FreshRSS/extensions
      - ./themes/Niltavi:/var/www/FreshRSS/p/themes/Niltavi
```

加上主题的挂载后，需要重建一次容器才会生效。群晖等 NAS 的容器应用中，在存储卷设置里添加同样的目录映射即可。以后更新时，用新版本替换这两个文件夹就行。

如果你的 AI 助手能访问服务器，也可以直接将这句话发给它，让它代为安装：

> 帮我为我的 FreshRSS 实例安装 [niltavi-theme](../../)

<br />

<div>
<a href="../en/for-agents.md">For Agents</a>
<a href="https://niltavi.com/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/niltavi-logo-dark.svg" />
  <img align="right" src="../assets/niltavi-logo-light.svg" width="75" height="28" alt="Niltavi" />
</picture>
</a>
</div>
