@echo off
echo Fixing lucide-react dependency issue...
echo.

echo Removing node_modules and package-lock.json...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo.
echo Installing dependencies with correct versions...
npm install

echo.
echo Dependencies fixed! You can now run the project with:
echo   npm run dev
echo.
echo Or use: start-dev.bat
echo.
pause