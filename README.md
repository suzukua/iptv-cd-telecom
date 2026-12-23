# 🎬 成都/四川 移动、电信、联通 IPTV 直播源

![badge](https://github.com/suzukua/iptv-cd-telecom/actions/workflows/cloudflare-pages.yml/badge.svg)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> 📺 **IPTV 机顶盒替代方案** | 支持回看、时移 | 每周不定时更新
> 📡 **运营商**：成都电信、移动、联通
> 📅 **更新时间**：2026-12-24 07:11:13 | 共 **160** 条频道信息

---

## ✨ 核心特性

- 🎬 **广泛兼容**：支持 tvbox、KODI、fileball、APTV、mytv-android 等主流播放器
- 🔄 **回看时移**：支持节目回看和时移功能，不错过精彩内容
- 📡 **灵活接入**：提供官方单播源、移动、联通组播转单播（udpxy/msd_lite/rtp2httpd）多种方式
- 🎯 **4K 超清**：已解决部分 4K 频道播放问题，享受超高清画质
- 📺 **完整节目单**：每天多次更新 EPG，覆盖央视、卫视超 100 套频道
- 🔍 **智能过滤**：支持关键字黑名单过滤频道，屏蔽不需要的内容

---

## 📖 使用指南

### 🚀 方式一：官方单播源（推荐新手）

直接复制对应运营商地址到播放器（直播支持时移）[IPTV网关参考配置](https://github.com/suzukua/asus-router-shell/blob/main/scripts/iptv.script#L65-L66)：

**成都电信官方单播源：**
```
https://iptv.zsdc.eu.org/home/iptv.m3u8
```

**成都电信 APTV 兼容版：**
```
https://iptv.zsdc.eu.org/home/apt_iptv.m3u8
```

> 💡 **提示**：移动和联通节目单仅支持通过下方动态代理地址获取，不能直接访问固定 m3u8 清单。代理会将组播地址转换为你指定的 udpxy/msd_lite 地址。

---

### 🔧 方式二：组播转单播（高级用户）

适用于已搭建 udpxy、msd_lite、rtp2httpd 等工具的用户。

#### 📌 地址格式

```
https://iptv.zsdc.eu.org/udpxy/[ip:port]?[参数]
https://iptv.zsdc.eu.org/udpxy/[ip:port]/cmcc?[参数]
https://iptv.zsdc.eu.org/udpxy/[ip:port]/cu?[参数]
```

第一种地址对应电信节目单，`/cmcc` 对应移动组播节目单，`/cu` 对应联通组播节目单。代理会把节目单中的默认地址替换为本机代理地址。

#### 📺 固定节目单与运营商地址

| 运营商 | 固定源地址 | 默认组播转单播前缀 | 典型组播范围 |
|---|---|---|---|
| 电信 | `https://iptv.zsdc.eu.org/home/udpxy_iptv.m3u8` | `http://192.168.100.1:4022/udp/` | `239.94.x.x:5140` |
| 移动 CMCC | 仅通过动态代理提供（`/cmcc`） | 动态代理地址替换为指定 IP 和端口 | `239.11.x.x:5140` |
| 联通 CU | 仅通过动态代理提供（`/cu`） | 动态代理地址替换为指定 IP 和端口 | `239.0.0.x:5140` |

电信固定节目单中的地址会直接请求 `192.168.100.1:4022`。移动和联通只能使用动态代理地址，代理会按指定的代理地址替换节目单中的默认地址：

```
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022/cmcc
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022/cu
```

#### 🎯 使用示例

**示例 1 - 基础用法：**
```
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022
https://iptv.zsdc.eu.org/udpxy/https-192.168.100.2:4022
```

**移动或联通基础用法：**
```
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022/cmcc
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022/cu
```

**示例 2 - APTV + FCC + RTSP 代理：**
```
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022?aptv=1&fcc=182.139.234.40:8027&rtspProxy=192.168.100.2:4022
```

**示例 3 - 回放转单播（RTSP → HTTP）：**
```
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022?fcc=182.139.234.40:8027&rtspProxy=192.168.100.2:4022&r2hToken=passwordxxxxx
```

**示例 4 - 排除4K和专区频道：**
```
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022?exclude=4K,专区
```

**示例 5 - 组合使用过滤和其他参数：**
```
https://iptv.zsdc.eu.org/udpxy/192.168.100.2:4022?exclude=4K,专区&aptv=1&fcc=182.139.234.40:8027
```

#### 📋 参数说明

| 参数 | 功能描述 | 使用示例 | 适用场景                   |
|------|---------|---------|------------------------|
| `aptv=1` | 启用 APTV 时区兼容 | `aptv=1` | APTV、mytv-android 等播放器 |
| `fcc=host:port` | 启用 FCC 快速换台模式 | `fcc=182.139.234.40:8027` | 需要快速切换频道的场景            |
| `rtspProxy=host:port` | RTSP 转 HTTP 播放 | `rtspProxy=192.168.100.2:4022` | 不支持 RTSP 协议的播放器/外网回看   |
| `r2hToken=password`   | rtp2httpd的HTTP请求认证令牌（r2h-token） | `r2hToken=password`| 使用rtp2httpd代理组播或RTSP认证令牌 |
| `exclude=关键字1,关键字2` | 排除包含指定关键字的频道（黑名单） | `exclude=4K,专区` | 过滤掉不需要的频道 |

> 📝 **说明**：
> - 回看时间参数格式：`playseek=${(b)yyyyMMddHHmmss}-${(e)yyyyMMddHHmmss}`
> - FCC 服务器地址列表：[查看更多](https://github.com/stackia/rtp2httpd/blob/main/docs/cn-fcc-collection.md)
> - `rtspProxy` 支持 HTTP/HTTPS 协议，可指定 `rtspProxy=https://192.168.100.2:4022`
> - r2hToken参数说明：[r2h-token](https://github.com/stackia/rtp2httpd/blob/main/docs/configuration.md#%E5%AE%89%E5%85%A8%E6%8E%A7%E5%88%B6)
> - `exclude` 支持多个关键字，用英文逗号分隔，匹配频道名称中的任意位置

---

## 📺 EPG 电子节目单

每天自动更新多次，覆盖 **央视、卫视超 100 套频道**：

```
https://epg.zsdc.eu.org/t.xml.gz
```
**访问地址**：[https://epg.zsdc.eu.org](https://epg.zsdc.eu.org)

> 🔄 **更新频率**：每天多次自动更新，确保节目单准确性

---

## 🔧 相关资源

### 📡 华硕路由器单线复用 / IPTV 融合

如果你使用华硕路由器，可参考以下项目实现单线复用和 IPTV 融合：

- 🔗 **项目地址**：[asus-router-shell](https://github.com/suzukua/asus-router-shell)
- ⚙️ **IPTV 配置脚本**：[查看配置](https://github.com/suzukua/asus-router-shell/blob/main/scripts/iptv.script#L31-L32)

> ⚠️ **注意**：双网融合后无法观看回放？请参考上述配置脚本进行调整

### 数据来源
-  https://epg.51zmt.top:8001/

---

## 💬 问题反馈

遇到问题或有建议？欢迎通过以下方式反馈：

- 📮 **提交 Issue**：[GitHub Issues](https://github.com/suzukua/iptv-cd-telecom/issues)
- 💡 **功能建议**：欢迎在 Issues 中提出你的想法

> 🙏 **提示**：提交问题时请详细描述你的使用场景和遇到的错误信息

---

## 📝 免责声明

- ⚖️ 本项目仅供 **学习交流** 使用
- 🔒 请在 **合法合规** 的范围内使用本项目提供的服务
- 📌 本项目不提供任何视频内容，所有内容来源于公开的 IPTV 服务

---
## Star History

[![Star History Chart](https://star-history.dera.page/svg?repos=suzukua/iptv-cd-telecom)](https://github.com/suzukua/iptv-cd-telecom)
