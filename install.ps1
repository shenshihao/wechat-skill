# 微信公众号抓取 Skill - PowerShell 安装脚本

Write-Host "📦 安装微信公众号抓取 Skill..." -ForegroundColor Green
Write-Host ""

# 检查 Node.js
try {
    $nodeVersion = node -v 2>&1
    Write-Host "✅ Node.js 版本：$nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ 错误：未找到 Node.js，请先安装 Node.js" -ForegroundColor Red
    Write-Host ""
    Write-Host "下载地址：https://nodejs.org/" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

# 获取脚本所在目录
$SCRIPT_DIR = Split-Path -Parent $MyInvocation.MyCommand.Path

# 安装依赖
Write-Host ""
Write-Host "📥 安装 npm 依赖..." -ForegroundColor Green
Set-Location $SCRIPT_DIR

try {
    npm install
    Write-Host ""
    Write-Host "✅ 依赖安装完成" -ForegroundColor Green
} catch {
    Write-Host "❌ 依赖安装失败" -ForegroundColor Red
    pause
    exit 1
}

# 显示配置信息
Write-Host ""
Write-Host "📋 请将以下配置添加到 Claude Desktop 配置文件中：" -ForegroundColor Yellow
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# 获取配置文件路径
$CONFIG_PATH = "$env:APPDATA\Claude\claude_desktop_config.json"
$SERVER_PATH = (Join-Path $SCRIPT_DIR "server.js") -replace '/', '\\'

Write-Host "配置文件路径：$CONFIG_PATH"
Write-Host ""
Write-Host "添加以下内容："
Write-Host ""
Write-Host "{"
Write-Host "  `"mcpServers`": {"
Write-Host "    `"wechat`": {"
Write-Host "      `"command`": `"node`","
Write-Host "      `"args`": [`"$SERVER_PATH`"]"
Write-Host "    }"
Write-Host "  }"
Write-Host "}"
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  如果已有 mcpServers 配置，请将 wechat 部分合并进去" -ForegroundColor Yellow
Write-Host ""
Write-Host "🔄 配置完成后，请重启 Claude Desktop" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ 安装完成！" -ForegroundColor Green
Write-Host ""

pause
