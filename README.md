# 咕咕の百宝箱 · 抖音版

Windows x64 直播互动工具箱。当前公开源码版本为 **6.7.8**，自有代码采用 [GPL-3.0-only](LICENSE)。

## 下载 Windows 版

**[获取最新稳定版](https://github.com/ppo325/Gugu_Tool_Douyin/releases/latest)** · [下载 6.7.7 单文件 EXE](https://github.com/ppo325/Gugu_Tool_Douyin/releases/download/v6.7.7/gugu-danmaku-toolbox-6.7.7.exe)

首次使用或从 6.7.5 及更早版本升级，请下载发行页中的 `.exe` 文件。更新清单 `.json` 由客户端自动读取，无需手动下载。安装了 VTS 实时头环插件的用户可以保留现有插件。

从 6.7.6 起，点击控制台左上角的版本号即可检查更新。新版下载到系统下载目录中的 `GuguToolbox` 文件夹。请在断开直播间后确认切换。

## 功能与目录

| 模块 | 源码位置 |
| --- | --- |
| 控制台、前景与后景输出 | src/renderer、src/modules/outputStage |
| 弹幕与互动 | src/modules/danmaku、src/giftMenu、src/giftQueue、src/overtime |
| 头环、礼物砸头与环绕 | src/headRing、native-head-ring、src/vtsInteraction、src/vtsOrbit |
| 签名更新 | src/updates、scripts/signRelease.mjs |

## 本地测试

使用 Node.js 24 和 npm 11，在项目根目录执行

~~~sh
npm ci --omit=dev --ignore-scripts
npm test
~~~

## 构建范围

仓库提供可公开的客户端代码和独立测试。桌面版的部分素材、字体、图标、音频、平台采集依赖和运行库未附带，完整构建前请按 [外部文件清单](EXTERNAL-FILES.txt) 准备合法授权的文件或替换实现。详见 [构建与发布说明](BUILD.txt) 和 [第三方声明](NOTICE)。

公开版使用空白配置。后台服务、个人预设、登录信息与签名私钥均未收录。在线服务地址为 service.invalid，需配置自己的服务。语音朗读需自行提供有权使用的服务配置或替换适配器。

## 更新机制

官方客户端启动时及每 6 小时检查本仓库稳定版 Releases。只有签名清单及文件校验通过、直播间断开且用户确认后才会切换，保留旧版本。提交代码不会触发客户端更新。独立发行请使用自己的更新渠道。

## 本次变动

- 弹幕姬新增「圣诞主题」，沿用全屏随机布局与外圈。默认背景透明，卡片顶部积雪，文字后方飘雪，四角带动态装饰。
- 信息头环新增「圣诞主题」，松绿色环带搭配红金滚边、星顶雪松和挂球。
- 改善窄窗口中火箭挂件与长弹幕的排版，修复增加内置主题后列表末项被隐藏的问题。
