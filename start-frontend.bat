@echo off
echo ========================================
echo Starting StudyBridge AI Frontend
echo ========================================
echo.

cd frontend

echo Checking if .env exists...
if not exist .env (
    echo [ERROR] .env file not found!
    echo Please run install.bat first or create .env from .env.example
    pause
    exit /b 1
)

echo Starting frontend development server...
echo Application will open at http://localhost:5173
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev
