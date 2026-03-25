@echo off
echo ========================================
echo Starting StudyBridge AI Backend
echo ========================================
echo.

cd backend

echo Checking if .env exists...
if not exist .env (
    echo [ERROR] .env file not found!
    echo Please run install.bat first or create .env from .env.example
    pause
    exit /b 1
)

echo Starting backend server...
echo Server will run on http://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev
