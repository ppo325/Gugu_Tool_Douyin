![咕咕の百宝箱 · 抖音直播互动工具，Windows x64，作者 Oni_Soup](docs/images/cover.png)

<p align="center">
  <a href="https://github.com/ppo325/Gugu_Tool_Douyin/releases/latest"><strong>下载 Windows 版</strong></a>　·　
  <a href="#start">快速上手</a>　·　
  <a href="#features">功能一览</a>　·　
  <a href="#groups">加入交流群</a>　·　
  <a href="#support">投喂作者</a>
</p>

**咕咕の百宝箱** 是 Oni_Soup 为抖音主播制作的 Windows 直播互动工具。观众发来一句弹幕，可以带着专属挂件出现在画面上。送出一份礼物，可以给直播加时、加入排队列表，或绕着你的虚拟形象转一圈。

把弹幕放在人物前面，把成就通知放在人物后面。拖动模块就能调整前后景和叠放顺序，横屏、竖屏各存一套布局。

<a id="start"></a>
## 第一次使用

1. **下载软件**　打开 [最新稳定版](https://github.com/ppo325/Gugu_Tool_Douyin/releases/latest)，在 Assets 中下载 `.exe`。旁边的 `.json` 供自动更新使用。
2. **连接直播间**　在「直播工作台」登录抖音，填入直播间链接或房间号，点击「开始连接」。
3. **试一条弹幕**　开启「弹幕姬」，选择主题。点击顶部「功能测试」，检查文字大小、位置和动画。
4. **把画面放进直播**　在工作台选择展示窗口、浏览器源、Spout 或 NDI。使用双层浏览器源时，在直播软件里从上到下依次放置前景、人物和后景。

![直播工作台，可分别设置前景与后景输出、复制浏览器源地址、切换配置方案](docs/images/studio.png)

<a id="features"></a>
## 直播间可以怎么玩

### 把直播目标放到画面里

在「数据统计」里新建目标，选择礼物、粉丝、弹幕、点赞或在线人数等数据。比如设置「100 人打出加油」，同一位观众重复发送只计一次。多种礼物也可以按自定义积分合并统计。

进度可以显示为横条、竖条、环形、分段条、数字或图片填充。达标后可联动成就、礼物媒体、音效和加减班。横竖屏共用进度，布局分别保存。换场不会自动清零，需要按场统计时请先重置。

### 给常来的观众配一套专属弹幕

选择要显示的弹幕、礼物、进房、点赞和关注消息。可以隐藏昵称或限制字数，按灯牌等级设置外圈，也能为指定观众搭配天使、恶魔、牛仔外框和动态挂件。

| 弹幕主题与显示设置 | 圣诞主题效果 |
| :---: | :---: |
| [![弹幕姬主题选择界面](docs/images/danmaku.png)](docs/images/danmaku.png) | [![透明弹幕叠加飘雪、冬青和糖果杖](docs/images/snow.png)](docs/images/snow.png) |
| 每个主题分别保存外观 | 沿用全屏随机布局，默认透明底 |

### 把礼物变成直播玩法

| 模块 | 在直播间里做什么 |
| --- | --- |
| **礼物菜单** | 同一份礼物可以累计次数、增加倒计时，或只播放动画。还能指定礼物清零、翻倍或减半。 |
| **加班机** | 按礼物和点赞增减直播时间，支持随机加减、随机倍率。倒计时可以从菜单里分离出来单独摆放。 |
| **礼物排队** | 按指定礼物的累计价值排名，同一位观众合并显示。礼物飞入后，队列跟着更新。 |
| **投票监禁** | 让观众通过投票和礼物参与关押、解救，配合铁门音效和礼物动画。 |
| **礼物媒体** | 按规则触发图片、视频或音频。可设置专属用户进场媒体和冷却时间。 |
| **成就系统** | 用首条弹幕、累计点赞或送礼数量触发成就通知，显示达成者昵称。 |
| **点赞榜** | 展示观众点赞排名，可单独清空某位观众的记录。 |

<details>
<summary>查看礼物菜单的计数、倒计时和测试按钮</summary>

![礼物菜单规则编辑界面](docs/images/menu.png)

</details>

### 在直播画面展示目标进度

在「数据统计」中添加「当前粉丝」，填入目标人数。连接直播间后会自动读取主播的粉丝总数，无需等待新增关注。还可以统计礼物价值、指定弹幕和点赞，用进度条、圆环或数字展示。标题、数值和百分比可分别设置字体、颜色与圆角描边。

### 让虚拟形象参与互动

**全屏随机II** 支持六种预设色系、自定义调色盘与逐条随机配色。选择主题后，在「整体画面」上方调整颜色。昵称后显示粉丝团等级、星守护和会员图标。

![全屏随机II · 冰蓝](docs/images/randomII.png) ![全屏随机II · 自定义粉色](docs/images/ii-pink.png)

**信息头环**新增「SL.浅笑专用」猫条主题，正面显示自定义文字，背面是鱼和爪印。使用实时模式时，请将 [GuguHeadRing.dll](https://github.com/ppo325/Gugu_Tool_Douyin/releases/download/v6.8.3/GuguHeadRing.dll) 更新到 1.1.0 并重启 VTS。兼容挂件无需插件。

头环上可以写上欢迎语、直播主题或当天目标。连接 VTube Studio 后点选锚点，调整环带尺寸、旋转速度和俯仰角度。可用兼容挂件，也可按[实时头环插件说明](native-head-ring/README.md)配置连续俯仰跟随。

![信息头环控制台和锚点设置](docs/images/halo.png)

**礼物砸头与环绕**支持从左侧或右侧飞入、砸头后环绕、环绕后砸头。还可以调整轨道、转速、倾角和礼物替换规则。

<details>
<summary>展开查看六款头环的样式预览</summary>

![基础、圣诞、咕咕、冰晶玻璃、樱桃苏打和赛博霓虹六款头环预览](docs/images/themes.png)

</details>

### 控制声音和切换场景

- **播报系统和按键音效**　按消息类型配置语音播报，为常用音效绑定快捷键。
- **两套配置**　保存横屏和竖屏布局，切换时保持直播间连接。需要换电脑时可以导出配置，媒体文件请另行备份。

<a id="groups"></a>
## QQ 交流群

想看其他主播的搭配、提功能建议或反馈问题，欢迎加入 **三群 766873009**。反馈问题时请附上软件版本、复现步骤和截图，记得遮住账号和登录信息。

| 交流群 | QQ 群号 | 当前状态 |
| --- | --- | --- |
| 一群 | 1018496577 | 已满 |
| 二群 | 1109943735 | 已满 |
| **三群** | **766873009** | **可加入** |

## 版本与源码

当前公开源码为 **6.8.3**，页面截图来自 6.7.9。Windows 正式版请前往 [Releases](https://github.com/ppo325/Gugu_Tool_Douyin/releases/latest) 下载。

从 6.7.6 起，点击控制台左上角的版本号即可检查更新。客户端也会在启动时和每 6 小时检查一次。新版下载到系统下载目录下的 `GuguToolbox` 文件夹，校验通过后，断开直播间并确认即可切换，旧版会保留。

<details>
<summary>开发、测试与开源许可</summary>

软件作者为 **Oni_Soup**。自有代码按 [GPL-3.0-only](LICENSE) 开放。第三方组件和素材保留各自的许可，详见 [NOTICE](NOTICE)。

| 模块 | 源码位置 |
| --- | --- |
| 控制台、前后景输出 | [renderer](src/renderer)、[outputStage](src/modules/outputStage) |
| 弹幕、菜单、排队、加班 | [danmaku](src/modules/danmaku)、[giftMenu](src/giftMenu)、[giftQueue](src/giftQueue)、[overtime](src/overtime) |
| 头环、砸头与环绕 | [headRing](src/headRing)、[native-head-ring](native-head-ring)、[vtsInteraction](src/vtsInteraction)、[vtsOrbit](src/vtsOrbit) |
| 签名更新 | [updates](src/updates)、[signRelease.mjs](scripts/signRelease.mjs) |

使用 Node.js 24 和 npm 11，在项目根目录运行独立测试。

```sh
npm ci --omit=dev --ignore-scripts
npm test
```

源码包含客户端、出厂配置、内置图片、字体、音效和原生组件。详见[构建与发布说明](BUILD.txt)和[外部依赖说明](EXTERNAL-FILES.txt)。独立发行请使用自己的更新渠道及签名密钥。

</details>

<a id="support"></a>
## 请咕咕喝杯奶茶

如果百宝箱让你少调了一次场景，或给直播间带来了一次好玩的互动，欢迎给 **Oni_Soup** 投喂一杯奶茶。你的支持会帮助我继续适配抖音更新、修复问题、制作新的互动效果。

投喂完全自愿。也欢迎点亮右上角的 **Star**，把百宝箱分享给需要它的主播。

<table align="center">
  <tr><th>微信支付</th><th>支付宝</th></tr>
  <tr>
    <td><img src="docs/images/wechat.png" width="220" alt="微信投喂二维码"></td>
    <td><img src="docs/images/alipay.png" width="220" alt="支付宝投喂二维码"></td>
  </tr>
</table>
