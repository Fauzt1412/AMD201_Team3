@echo off
echo Setting up Link Shortener project...
echo.

echo Checking if Node.js is installed...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js is installed!
echo.

echo Installing dependencies...
echo (This may take a few minutes)
npm install

if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    echo Trying to fix dependency issues...
    echo.
    echo Removing node_modules and package-lock.json...
    if exist node_modules rmdir /s /q node_modules
    if exist package-lock.json del package-lock.json
    echo.
    echo Reinstalling dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ERROR: Still failed to install dependencies
        echo Please check your internet connection and try again
        pause
        exit /b 1
    )
)

echo.
echo Setup complete!
echo.
echo To start the development server, run:
echo   npm run dev
echo.
echo Or double-click on start-dev.bat
echo.
pause