#!/bin/bash
# 微信公众号抓取 Skill - 快速安装脚本

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
echo "📦 安装微信公众号抓取 Skill..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未找到 Node.js，请先安装 Node.js"
    exit 1
fi

echo "✅ Node.js 版本：$(node -v)"

# 安装依赖
echo "📥 安装 npm 依赖..."
cd "$SCRIPT_DIR"
npm install --silent

echo "✅ 依赖安装完成"

# 显示配置路径
echo ""
echo "📋 请将以下配置添加到 Claude Desktop 配置文件中："
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 根据操作系统显示不同路径
case "$(uname)" in
    Darwin)
        CONFIG_PATH="$HOME/Library/Application Support/Claude/claude_desktop_config.json"
        ;;
    Linux)
        CONFIG_PATH="$HOME/.config/Claude/claude_desktop_config.json"
        ;;
    *)
        CONFIG_PATH="%APPDATA%\\Claude\\claude_desktop_config.json"
        ;;
esac

echo "配置文件路径：$CONFIG_PATH"
echo ""
echo "添加以下内容："
echo ""
echo '{'
echo '  "mcpServers": {'
echo '    "wechat": {'
echo '      "command": "node",'
echo "      \"args\": [\"$SCRIPT_DIR/server.js\"]"
echo '    }'
echo '  }'
echo '}'
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "⚠️  如果已有 mcpServers 配置，请将 wechat 部分合并进去"
echo ""
echo "🔄 配置完成后，请重启 Claude Desktop"
echo ""
echo "✅ 安装完成！"
