@echo off
setlocal enabledelayedexpansion

echo.
echo ========================================
echo   StudyBridge AI - Quick Start Guide
echo ========================================
echo.
echo This guide will help you get the application running in 5 minutes!
echo.
pause

REM Step 1: Check prerequisites
echo.
echo [STEP 1/5] Checking prerequisites...
echo ----------------------------------------

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js not found!
    echo Please install from: https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js found: 
node --version

where mongod >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] MongoDB not found!
    echo Please install from: https://www.mongodb.com/try/download/community
    pause
    exit /b 1
)
echo [OK] MongoDB found
echo.

REM Step 2: Check MongoDB status
echo [STEP 2/5] Checking MongoDB...
echo ----------------------------------------
sc query MongoDB | findstr "RUNNING" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] MongoDB is not running. Attempting to start...
    net start MongoDB >nul 2>&1
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Could not start MongoDB service!
        echo Please start MongoDB manually:
        echo   net start MongoDB
        echo Or run: mongod --dbpath C:\data\db
        pause
        exit /b 1
    )
)
echo [OK] MongoDB is running
echo.

REM Step 3: Install dependencies
echo [STEP 3/5] Installing dependencies...
echo ----------------------------------------

if not exist backend\node_modules (
    echo Installing backend dependencies...
    cd backend
    call npm install --silent
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Backend installation failed!
        cd ..
        pause
        exit /b 1
    )
    cd ..
    echo [OK] Backend dependencies installed
) else (
    echo [OK] Backend dependencies already installed
)

if not exist frontend\node_modules (
    echo Installing frontend dependencies...
    cd frontend
    call npm install --silent
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Frontend installation failed!
        cd ..
        pause
        exit /b 1
    )
    cd ..
    echo [OK] Frontend dependencies installed
) else (
    echo [OK] Frontend dependencies already installed
)
echo.

REM Step 4: Configure environment
echo [STEP 4/5] Configuring environment...
echo ----------------------------------------

if not exist backend\.env (
    echo.
    echo Environment variables are required for the application to work.
    echo You will need:
    echo   1. Gmail App Password for email OTP
    echo   2. OpenAI API Key for AI features
    echo.
    set /p "SETUP_ENV=Do you want to configure now? (Y/N): "
    
    if /i "!SETUP_ENV!"=="Y" (
        call setup-env.bat
    ) else (
        echo.
        echo Creating default .env files...
        copy backend\.env.example backend\.env >nul
        copy frontend\.env.example frontend\.env >nul
        echo [WARNING] Please edit backend\.env with your credentials before running!
        echo.
    )
) else (
    echo [OK] Environment files already exist
)
echo.

REM Step 5: Instructions
echo [STEP 5/5] Ready to launch!
echo ========================================
echo.
echo The application is ready to start!
echo.
echo TO START THE APPLICATION:
echo.
echo   Option 1: Double-click these files (in order):
echo     1. start-backend.bat
echo     2. start-frontend.bat (in a new window)
echo.
echo   Option 2: Run from command line:
echo     Terminal 1: start-backend.bat
echo     Terminal 2: start-frontend.bat
echo.
echo IMPORTANT:
echo   - Make sure you've configured backend\.env with:
echo     * EMAIL_USER (Gmail address)
echo     * EMAIL_PASSWORD (Gmail App Password)
echo     * AI_API_KEY (OpenAI API key)
echo.
echo   - Access the app at: http://localhost:5173
echo   - Backend API at: http://localhost:5000
echo.
echo ========================================
echo.
set /p "START_NOW=Do you want to start the backend now? (Y/N): "

if /i "!START_NOW!"=="Y" (
    echo.
    echo Starting backend server...
    echo.
    start "StudyBridge Backend" cmd /k "cd /d %CD% && start-backend.bat"
    timeout /t 3 /nobreak >nul
    
    set /p "START_FRONTEND=Start frontend too? (Y/N): "
    if /i "!START_FRONTEND!"=="Y" (
        echo Starting frontend...
        start "StudyBridge Frontend" cmd /k "cd /d %CD% && start-frontend.bat"
        echo.
        echo [OK] Both servers are starting!
        echo Check the new terminal windows for logs.
        timeout /t 2 /nobreak >nul
        start http://localhost:5173
    )
)

echo.
echo ========================================
echo Setup complete! Happy coding! 🚀
echo ========================================
pause
