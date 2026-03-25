@echo off
echo ========================================
echo StudyBridge AI - Installation Script
echo ========================================
echo.

echo Checking prerequisites...
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo Please download and install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

where mongod >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] MongoDB is not found in PATH!
    echo Please ensure MongoDB is installed and running.
    echo Download from: https://www.mongodb.com/try/download/community
    echo.
)

echo [OK] Node.js found: 
node --version
echo.

echo ========================================
echo Installing Backend Dependencies...
echo ========================================
cd backend
if not exist .env (
    echo Creating .env file from template...
    copy .env.example .env
    echo [INFO] Please edit backend\.env with your credentials!
)
echo Installing packages...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Backend installation failed!
    cd ..
    pause
    exit /b 1
)
echo [OK] Backend dependencies installed!
cd ..
echo.

echo ========================================
echo Installing Frontend Dependencies...
echo ========================================
cd frontend
if not exist .env (
    echo Creating .env file...
    copy .env.example .env
)
echo Installing packages...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Frontend installation failed!
    cd ..
    pause
    exit /b 1
)
echo [OK] Frontend dependencies installed!
cd ..
echo.

echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next Steps:
echo.
echo 1. Edit backend\.env with your credentials:
echo    - EMAIL_USER (Gmail address)
echo    - EMAIL_PASSWORD (Gmail App Password)
echo    - AI_API_KEY (OpenAI API key)
echo    - JWT_SECRET (random string)
echo.
echo 2. Make sure MongoDB is running
echo.
echo 3. Start Backend:
echo    cd backend
echo    npm run dev
echo.
echo 4. Start Frontend (in new terminal):
echo    cd frontend
echo    npm run dev
echo.
echo 5. Open http://localhost:5173
echo.
echo ========================================
echo.
pause
