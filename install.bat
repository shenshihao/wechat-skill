@echo off
chcp 65001 >nul
:: 微信公众号抓取 Skill - Windows 安装脚本

echo 📦 安装微信公众号抓取 Skill...
echo.

:: 检查 Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到 Node.js，请先安装 Node.js
    echo.
    echo 下载地址：https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js 版本：
node -v
echo.

:: 获取脚本所在目录
set SCRIPT_DIR=%~dp0

:: 安装依赖
echo 📥 安装 npm 依赖...
cd /d "%SCRIPT_DIR%"
call npm install

if %errorlevel% neq 0 (
    echo ❌ 依赖安装失败
    pause
    exit /b 1
)

echo.
echo ✅ 依赖安装完成
echo.

:: 显示配置信息
echo 📋 请将以下配置添加到 Claude Desktop 配置文件中：
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

:: 获取 AppData 路径
set CONFIG_PATH=%APPDATA%\Claude\claude_desktop_config.json

echo 配置文件路径：%CONFIG_PATH%
echo.
echo 添加以下内容：
echo.
echo {
echo   "mcpServers": {
echo     "wechat": {
echo       "command": "node",
echo       "args": ["%SCRIPT_DIR:~0,-1%\server.js"]
echo     }
echo   }
echo }
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo ⚠️  如果已有 mcpServers 配置，请将 wechat 部分合并进去
echo.
echo 🔄 配置完成后，请重启 Claude Desktop
echo.
echo ✅ 安装完成！
echo.
pause
