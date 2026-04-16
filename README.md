# 微信公众号抓取 Skill - 使用指南

## 📦 一、安装步骤

### 1. 安装 Node.js 依赖

```bash
cd /home/admin/openclaw/workspace/wechat-skill
npm install
```

### 2. 配置 Claude Desktop

**macOS 路径:**
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows 路径:**
```
%APPDATA%\Claude\claude_desktop_config.json
```

**Linux 路径:**
```
~/.config/Claude/claude_desktop_config.json
```

将以下内容添加到配置文件中（或合并到现有的 `mcpServers` 配置）：

```json
{
  "mcpServers": {
    "wechat": {
      "command": "node",
      "args": ["/home/admin/openclaw/workspace/wechat-skill/server.js"]
    }
  }
}
```

### 3. 重启 Claude Desktop

关闭并重新打开 Claude Desktop 应用。

---

## 🚀 二、使用方法

### 1. 抓取微信公众号文章

在 Claude 对话框中输入：

```
帮我抓取这篇文章的内容：https://mp.weixin.qq.com/s/xxxxx
```

或

```
使用 fetch_wechat_article 工具抓取 https://mp.weixin.qq.com/s/xxxxx
```

**返回内容:**
- 文章标题
- 公众号名称
- 发布时间
- 文章摘要
- 正文内容
- 图片数量

### 2. 搜索微信公众号文章

```
搜索关于"人工智能"的微信文章
```

### 3. 获取公众号信息

```
获取公众号"阿里云"的信息
```

---

## 📋 三、可用工具列表

| 工具名 | 功能 | 参数 |
|--------|------|------|
| `fetch_wechat_article` | 抓取文章内容 | `url`: 文章链接 |
| `search_wechat_articles` | 搜索文章 | `keyword`: 关键词，`limit`: 数量限制 |
| `get_account_info` | 获取公众号信息 | `account_name`: 公众号名称 |

---

## 🔧 四、故障排除

### 问题 1: 工具不显示

**解决:**
1. 确认配置文件中路径正确
2. 检查 `node` 命令是否可用：`which node`
3. 重启 Claude Desktop

### 问题 2: 抓取失败

**可能原因:**
- 微信反爬限制
- 链接已过期
- 网络问题

**解决:**
- 确保链接是最新的（微信文章链接有时效性）
- 检查网络连接

### 问题 3: 查看日志

```bash
# 手动运行 server 查看输出
cd /home/admin/openclaw/workspace/wechat-skill
node server.js
```

---

## ⚠️ 五、注意事项

1. **版权**: 抓取内容仅用于个人学习，请勿用于商业用途
2. **频率限制**: 避免短时间内大量请求，可能触发反爬
3. **链接时效**: 微信文章链接可能有过期时间
4. **合规使用**: 遵守微信公众号相关内容规范

---

## 📝 六、示例对话

```
用户：帮我抓取这个微信文章
https://mp.weixin.qq.com/s/ABC123XYZ

Claude: [自动调用 fetch_wechat_article 工具]

## 📄 微信公众号文章

**标题:** 阿里云发布全新大模型

**公众号:** 阿里云

**发布时间:** 2026-04-10

**摘要:** 今天，阿里云正式发布了...

**正文内容:**
[文章正文内容...]

**图片数量:** 5

**原文链接:** https://mp.weixin.qq.com/s/ABC123XYZ
```

---

## 🔗 七、相关文件

- Server 代码：`/home/admin/openclaw/workspace/wechat-skill/server.js`
- 配置文件：`claude_desktop_config.json`
- 依赖配置：`package.json`

---

**创建时间:** 2026-04-11
**版本:** 1.0.0
