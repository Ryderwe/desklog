---
title: "[LiveContainer] IOS无限制安装应用教程"
description: "前言最近体验了 LiveContainer/LiveContainer，体验很不错，之前的安装教程很繁琐，要装好多东西才能配置好，最近LiveContainer更新了，本想按原来老方式更新，但我..."
date: "2026-03-16"
publishedAt: "2026-03-16T15:38:00+08:00"
category: "搞七捻三"
tags: ["iOS","LiveContainer","自签"]
legacySlug: "LiveContainer"
commentPath: "/posts/livecontainer"
---

## 前言

最近体验了 [LiveContainer/LiveContainer](https://github.com/LiveContainer/LiveContainer)，体验很不错，之前的安装教程很繁琐，要装好多东西才能配置好，最近LiveContainer更新了，本想按原来老方式更新，但我在官方教程中发现了这个：[nab138/iloader](https://github.com/nab138/iloader)，发现这更是个神级软件，竟然可以一键安装并且不需要导入修复文件！！！

如果你也想在iPhone上无限制安装应用，请跟着我的教程来吧。

## 第一步：下载沙漏

首先下载沙漏（比较方便，配置驱动啥的）
![沙漏](/images/posts/ai-replace/livecontainer-sideloadly.webp)

## 第二步：开启开发者模式

安装好驱动后，先打开你手机的开发者模式，该如何打开呢？还是网上搜一下吧，很简单的。

## 第三步：下载iloader

开启开发者模式后，那么就可以下载 iloader 进行下一步了。

![iloader](/images/posts/ai-replace/livecontainer-iloader.webp)

## 第四步：登录id后安装软件

这界面就都很明了了，登陆一个你appleid小号，然后连接iPhone，点击LiveContainer + SideStore（稳定版），静等安装成功就好了。

![iloader](/images/posts/ai-replace/livecontainer-login.webp)

## 第五步：安装过程

第一次设置的话可能会安装失败，请不要着急，打开设置，进入 可以在 设置–通用–描述文件与设备管理里，找到刚刚用于签名的ID点击刚刚安装好的LiveContainer对它点击信任，然后回到iloader重新装一遍就好了。
安装完成后，需要从 SideStore 导入证书，打开LiveContainer的右下角–设置，点击–从SideStore导入证书，然后回到App页面，点左上角的SideStore按钮切回到SideStore

![](/images/posts/ai-replace/livecontainer-trust.webp)

## 第六步：使用说明

进入到SideStore界面，在设置里登录上你前面的appleid，此时我发现我忘记写了很重要的一部分，那就是你需要一个美区appleid（很好注册的： [创建你的 Apple 账户](https://account.apple.com/account)），在apple store 下载LocalDevXXX，至于xxx是什么你一搜就知道了，这个软件后面续签也会用到，下载之后打开，然后回到SideStore界面，点击My Apps，点Refresh All，等待成功即可。
至此，安装教程便结束了，你找到心仪的.ipa文件直接用LiveContainer打开就可以安装了

![](/images/posts/ai-replace/livecontainer-sidestore.webp)

## 注意事项（自动续签说明）

这个软件要每七天续签一次，不然就得重新像刚刚那样用电脑重新安装了，下面分享一下用快捷指令 来达到无感知自动续签，很方便的，锁屏下也可以自动续签。

![](/images/posts/ai-replace/livecontainer-shortcut.webp)

把StosVXX换成LocalDevXXX，另外，如果显示这个

![](/images/posts/ai-replace/livecontainer-error.webp)

可以删掉这个操作，自己搜索 Refresh All Apps 加进去，在自动化里设置每周续签一两次就好了（续签的时候一定要连着WiFi）。
教程到此就结束了，很多有趣的功能等待你自己挖掘！

## 虚拟定位

今天发现虚拟定位软件[StephenDev0/StikDebug](https://github.com/StephenDev0/StikDebug) .直接在LiveContainer内装就可以改位置，这样又省掉一个自签位置捏

**本文转载至**：[[LiveContainer] IOS无限制安装应用教程](https://linux.do/t/topic/1641850)
**已获得作者授权。**
