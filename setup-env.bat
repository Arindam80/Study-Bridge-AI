@echo off
echo ========================================
echo StudyBridge AI - Environment Setup
echo ========================================
echo.

echo This script will help you configure your environment variables.
echo.

echo REQUIRED CREDENTIALS:
echo.
echo 1. Gmail Account for Email OTP:
echo    - Go to https://myaccount.google.com/apppasswords
echo    - Generate an App Password (not your regular password)
echo.
echo 2. Google Gemini API Key (100%% FREE!):
echo    - Go to https://makersuite.google.com/app/apikey
echo    - Sign in with your Google account
echo    - Click "Create API Key" - NO CREDIT CARD NEEDED!
echo.
echo 3. JWT Secret:
echo    - Any random string (e.g., use online generator)
echo.
echo ========================================
echo.

set /p "EMAIL_USER=Enter your Gmail address: "
set /p "EMAIL_PASS=Enter your Gmail App Password: "
set /p "GEMINI_KEY=Enter your Google Gemini API Key (FREE): "
set /p "JWT_SECRET=Enter JWT Secret (or press Enter for auto-generated): "

if "%JWT_SECRET%"=="" (
    set "JWT_SECRET=%RANDOM%%RANDOM%%RANDOM%%RANDOM%%RANDOM%"
    echo [INFO] Generated JWT Secret: %JWT_SECRET%
)

echo.
echo ========================================
echo Updating backend\.env file...
echo ========================================
echo.

(
echo NODE_ENV=development
echo PORT=5000
echo.
echo # MongoDB
echo MONGODB_URI=mongodb://localhost:27017/studybridge
echo.
echo # JWT Configuration
echo JWT_SECRET=%JWT_SECRET%
echo JWT_EXPIRE=7d
echo JWT_COOKIE_EXPIRE=7
echo.
echo # Email Configuration
echo EMAIL_HOST=smtp.gmail.com
echo EMAIL_PORT=587
echo EMAIL_USER=%EMAIL_USER%
echo EMAIL_PASSWORD=%EMAIL_PASS%
echo EMAIL_FROM=StudyBridge AI ^^^<%EMAIL_USER%^^^>
echo.
echo # AI Configuration - Google Gemini (FREE!)
echo GEMINI_API_KEY=%GEMINI_KEY%
echo AI_MODEL=gemini-pro
echo.
echo # Security
echo BCRYPT_ROUNDS=12
echo OTP_EXPIRY=600000
echo MAX_LOGIN_ATTEMPTS=5
echo LOCK_TIME=900000
echo.
echo # CORS
echo CLIENT_URL=http://localhost:5173
echo.
echo # Rate Limiting
echo RATE_LIMIT_WINDOW=900000
echo RATE_LIMIT_MAX=100
) > backend\.env

echo [OK] Backend environment configured!
echo.

echo ========================================
echo Updating frontend\.env file...
echo ========================================
echo.

echo VITE_API_URL=http://localhost:5000 > frontend\.env

echo [OK] Frontend environment configured!
echo.

echo ========================================
echo Configuration Complete!
echo ========================================
echo.
echo Your credentials have been saved to:
echo - backend\.env
echo - frontend\.env
echo.
echo Next steps:
echo 1. Make sure MongoDB is running
echo 2. Run start-backend.bat
echo 3. Run start-frontend.bat (in a new terminal)
echo.
pause
