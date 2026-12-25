# 百宝箱实时头环插件

适用于抖音版百宝箱 6.7.10 与 Windows 版 VTube Studio。插件版本为 1.1.0，文件为 GuguHeadRing.dll。

1.1.0 新增独立的内侧纹理。旧版插件只支持单面纹理，使用猫条主题时会在背面看到镜像文字。先退出 VTS，再替换旧的插件文件，重新启动 VTS。原有锚点可继续使用。

## 在其他电脑上使用

1. 先退出 VTube Studio。确认本机 Windows 版 VTS 使用 Mono，且已配置与它兼容的 BepInEx 5。没有插件加载器的电脑可以继续用原有 GIF 挂件。
2. 将 GuguHeadRing.dll 复制到 VTube Studio 安装目录下的 BepInEx/plugins 文件夹。只放一份，保留其他插件。
3. 启动 VTS，开启本机 API，加载模型。启动百宝箱，进入「信息头环」，连接并授权使用挂件。使用已有锚点或点击「点选锚点」定位。
4. 打开「跟随头部俯仰」。状态栏显示「实时渲染」表示插件已接管。调整「基础俯仰角」和「跟随幅度」，方向不合适时选择「反转」。

## 运行方式

百宝箱通过原有 VTS 接口绑定两个锁定的定位挂件。插件从模型读取 ParamAngleY，缺少时尝试 FaceAngleY。前后两层使用同一旋转进度，每帧按连续角度更新网格。实际帧率取决于 VTS 和本机负载。控制台读数的更新频率独立于渲染帧率。

实时模式要求百宝箱和 VTS 在同一台电脑运行，并且 VTS 前景、后景各有一个空位。插件通过本机命名管道接收环带图和参数，不增加网络监听端口。单独复制百宝箱 EXE 不会安装此 DLL。

## 排查与卸载

如果显示兼容挂件，请查看 VTS 安装目录下 BepInEx/LogOutput.log，确认存在 Gugu Head Ring 和 Realtime head ring ready。重启 VTS 后在百宝箱点击「重新应用」。VTS 更新后如果接口发生变化，可能需要重新编译插件。

退出 VTS 后移出 GuguHeadRing.dll 即可停用，重启后百宝箱将使用兼容挂件。无需修改模型文件。

## 构建

在 Windows 上用 PowerShell 运行 build.ps1，-Studio 参数可指定 VTS 安装目录。编译使用本机 VTS 的托管程序集和 BepInEx，不包含任何 VTS 或模型文件。
