<div align="center">

<img src="../assets/niltavi-bird.svg" width="112" alt="一只停在枝头的蓝黄色仙鹟" />

# Niltavi for FreshRSS

*给你关注的一切，留一页安静。*

[Niltavi UI](https://ui.niltavi.com/zh/) · [English](../../README.md)

</div>

---

Niltavi 把一页好纸的从容带进 [FreshRSS](https://freshrss.org)。白天，文字落在温暖的纸面上，墨色如林，一抹仙鹟蓝标出新到的文章；入夜，纸面隐去，换作林间入暮后的深蓝，字迹依旧柔和清晰。留白宽绰，字体雅致，细节不多，件件用心。在文章之前，没有什么会先来抢你的注意。

![报纸视图连翻三版，打开一篇文章成为整版专版，再返回](../assets/screenshots/newspaper.gif)

**主题**

- 把订阅排成频道：每篇文章放在柔和的气泡里，旁边是订阅源图标，每天之间有日期分隔。
- 跟随系统切换深浅色：白天是暖纸，夜里是林间深蓝。
- 大屏上适度加宽阅读栏、放大字号，到舒适的行长就停。
- 重绘全部图标，分类可以折叠，设置页和手机布局也统一成同一种风格。

**扩展**

- 在工具栏加上紧凑、卡片、时间线和报纸四种视图。
- 报纸视图按 24 栅格逐版排布，像大报一样整版翻阅；长文会排成跨两版的专版。可以选摘要或全文。
- 长文先折叠成几行，点开再展开；点标题直接打开原文。
- 手机上加底部标签栏，另有设置页可以调间距、缩略图位置和工具栏里显示哪些视图。

强烈建议主题和扩展一起装，上面这些视图都来自扩展。只装主题也能用，只改外观。

![浅色频道视图：暖纸底上的气泡文章，每篇配一张大图，左侧是分类栏](../assets/screenshots/channel.png)

![卡片视图：五列图片卡片，来自设计和艺术类订阅](../assets/screenshots/cards.png)

![紧凑视图：每篇一行，含来源、标题、摘要，右侧一张小图](../assets/screenshots/compact.png)

![深色报纸视图：深夜蓝底上，一篇带大图的头条，旁边是一篇双栏排布的文章](../assets/screenshots/newspaper-dark.png)

## 安装

下载这个仓库，把两个文件夹复制进 FreshRSS：

| 文件夹 | 复制到 | 然后 |
| --- | --- | --- |
| `Niltavi` | `p/themes/Niltavi` | 在 **设置 → 显示 → 主题** 里选 **Niltavi** |
| `xExtension-NiltaviTheme` | `extensions/xExtension-NiltaviTheme` | 在 **设置 → 扩展** 里启用 **Niltavi Theme** |

**Docker 或 NAS。** [官方镜像](https://hub.docker.com/r/freshrss/freshrss)把扩展放在挂载到 `/var/www/FreshRSS/extensions` 的卷里，把扩展文件夹放进宿主机上对应的目录即可。主题按 [FreshRSS 主题文档](https://freshrss.github.io/FreshRSS/en/admins/11_Themes.html)的做法挂载进容器：

```yaml
services:
  freshrss:
    image: freshrss/freshrss
    volumes:
      - ./extensions:/var/www/FreshRSS/extensions
      - ./themes/Niltavi:/var/www/FreshRSS/p/themes/Niltavi
```

加上主题挂载后要重建容器。群晖等 NAS 的容器应用里，在存储卷设置中加同样的目录映射。更新时用新版替换这两个文件夹。

也可以让能访问你服务器的 AI 助手代劳：

> 帮我为我的 FreshRSS 实例安装 niltavi-theme：niltavi-freshrss-theme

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
