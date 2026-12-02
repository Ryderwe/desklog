---
title: "Mac 上 Ghostty 终端的配置备份"
description: "一份从网上收集来的 Ghostty 主题和常用功能配置，用了很久，存一份免得重装系统又得重新找。主题跟随系统明暗切换，带分屏和下拉终端的快捷键。"
date: "2026-11-24"
category: "随笔"
tags: ["Ghostty","终端","macOS","配置备份"]
legacySlug: "ghostty-config-backup"
commentPath: "/posts/ghostty-config-backup"
---

这份 Ghostty 配置是从网上收集来的，不是我自己一行行写的。用了挺久，一直没怎么动过，怕哪天重装系统又得重新找，记在这里。

先看效果：

![Ghostty 实际效果：左右分屏，深色毛玻璃背景](/images/posts/ghostty-config-backup/preview.png)

## 怎么用

打开 Ghostty，点屏幕左上角菜单栏的 Ghostty，选 Settings，会直接弹出配置文件。把下面这段整个粘进去保存就行。

也可以直接改文件，路径在 `~/.config/ghostty/config`（或者 `~/Library/Application Support/com.mitchellh.ghostty/config`）。改完按 `cmd+shift+,` 重载，不用重启。

## 配置文件

```bash
# === 字体 ===
font-family = JetBrainsMonoNerdFont
font-size = 14
font-thicken = true
adjust-cell-height = 2

# === 主题 ===
# 跟随系统自动切换明暗主题
theme = light:Catppuccin Latte,dark:Catppuccin Mocha

# === 窗口 ===
background-opacity = 0.9
background-blur-radius = 20
macos-titlebar-style = transparent
window-padding-x = 10
window-padding-y = 8
window-save-state = always
window-theme = auto

# === 光标 ===
cursor-style = bar
cursor-style-blink = true
cursor-opacity = 0.8

# === 鼠标 ===
mouse-hide-while-typing = true
copy-on-select = clipboard

# === 下拉终端（Quake 风格） ===
quick-terminal-position = top
quick-terminal-screen = mouse
quick-terminal-autohide = true
quick-terminal-animation-duration = 0.15

# === 安全 ===
clipboard-paste-protection = true
clipboard-paste-bracketed-safe = true

# === Shell 集成 ===
shell-integration = detect

# === 快捷键：标签页 ===
keybind = cmd+t=new_tab
keybind = cmd+shift+left=previous_tab
keybind = cmd+shift+right=next_tab
keybind = cmd+w=close_surface

# === 快捷键：分屏 ===
keybind = cmd+d=new_split:right
keybind = cmd+shift+d=new_split:down
keybind = cmd+alt+left=goto_split:left
keybind = cmd+alt+right=goto_split:right
keybind = cmd+alt+up=goto_split:top
keybind = cmd+alt+down=goto_split:bottom

# === 快捷键：字体大小 ===
keybind = cmd+plus=increase_font_size:1
keybind = cmd+minus=decrease_font_size:1
keybind = cmd+zero=reset_font_size

# === 快捷键：全局热键，唤出下拉终端 ===
keybind = global:ctrl+grave_accent=toggle_quick_terminal

# === 快捷键：分屏管理 ===
keybind = cmd+shift+e=equalize_splits
keybind = cmd+shift+f=toggle_split_zoom

# === 快捷键：重载配置 ===
keybind = cmd+shift+comma=reload_config

# === 性能 ===
scrollback-limit = 25000000
```

## 几个我比较在意的点

字体得先装。`JetBrainsMonoNerdFont` 不是系统自带的，需要自己装一下 Nerd Font 版本：

```bash
brew install --cask font-jetbrains-mono-nerd-font
```

没装的话 Ghostty 会回退到默认字体，图标就显示不出来了。

主题那行是重点。`light:` 和 `dark:` 各跟一个主题名，白天用 Latte，晚上用 Mocha，跟着系统外观自动切，不用手动改。这两个是 Ghostty 自带的，不用额外下载。

透明度 0.9 加半径 20 的模糊，配毛玻璃桌面挺好看，字也看得清。嫌透的话把 `background-opacity` 往上调一点就行。

下拉终端按 ``ctrl+``` 从屏幕顶部滑下来，再按一次收回去，敲个命令就走，不用专门开窗口。第一次用这个全局热键时系统会问要不要给 Ghostty 辅助功能权限，同意一下就行。

最后那个 `scrollback-limit` 给得比较大，翻日志不容易被截断。
