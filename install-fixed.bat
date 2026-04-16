@echo off
chcp 65001 >nul
:: ============================================
::   WeChat Skill - Install Script (English)
:: ============================================

echo.
echo ============================================
echo   WeChat Skill Installer
echo ============================================
echo.

:: Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo.
    echo Please install Node.js from:
    echo   https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js version:
node -v
echo.

:: Get script directory
set SCRIPT_DIR=%~dp0

:: Install dependencies
echo [1/2] Installing npm dependencies...
cd /d "%SCRIPT_DIR%"
call npm install

if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [OK] Dependencies installed successfully
echo.

:: Show configuration
echo ============================================
echo [2/2] Configure Claude Desktop
echo ============================================
echo.

set CONFIG_PATH=%APPDATA%\Claude\claude_desktop_config.json
echo Config file path:
echo   %CONFIG_PATH%
echo.
echo Add the following to your config:
echo.
echo ============================================
echo {
echo   "mcpServers": {
echo     "wechat": {
echo       "command": "node",
echo       "args": ["%SCRIPT_DIR:~0,-1%\server.js"]
echo     }
echo   }
echo }
echo ============================================
echo.
echo NOTE: If you already have mcpServers config,
echo       just add the "wechat" section.
echo.
echo ============================================
echo Next Steps:
echo   1. Press Win+R and paste: %APPDATA%\Claude\claude_desktop_config.json
echo   2. Open with Notepad and add the config above
echo   3. Save the file
echo   4. Restart Claude Desktop
echo   5. Try: "Fetch this article: [WeChat URL]"
echo ============================================
echo.
echo [DONE] Installation Complete!
echo.
pause
