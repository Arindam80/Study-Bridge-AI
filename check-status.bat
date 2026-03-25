@echo off
echo ========================================
echo StudyBridge AI - Status Check
echo ========================================
echo.

echo [1] Checking Node.js...
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    node --version
    echo [OK] Node.js installed
) else (
    echo [ERROR] Node.js not found!
)
echo.

echo [2] Checking MongoDB...
where mongod >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    mongod --version | findstr "version"
    sc query MongoDB | findstr "RUNNING" >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [OK] MongoDB service running
    ) else (
        echo [WARNING] MongoDB installed but not running
    )
) else (
    echo [ERROR] MongoDB not found!
)
echo.

echo [3] Checking Dependencies...
if exist backend\node_modules (
    echo [OK] Backend dependencies installed
) else (
    echo [!] Backend dependencies NOT installed - run install.bat
)

if exist frontend\node_modules (
    echo [OK] Frontend dependencies installed
) else (
    echo [!] Frontend dependencies NOT installed - run install.bat
)
echo.

echo [4] Checking Environment Files...
if exist backend\.env (
    echo [OK] backend\.env exists
    findstr /C:"EMAIL_USER=" backend\.env | findstr /V /C:"your-email" >nul
    if %ERRORLEVEL% EQU 0 (
        echo [OK] EMAIL_USER configured
    ) else (
        echo [!] EMAIL_USER needs configuration
    )
    
    findstr /C:"AI_API_KEY=" backend\.env | findstr /V /C:"your-openai-api-key" >nul
    if %ERRORLEVEL% EQU 0 (
        echo [OK] AI_API_KEY configured
    ) else (
        echo [!] AI_API_KEY needs configuration
    )
) else (
    echo [!] backend\.env NOT found - run setup-env.bat
)

if exist frontend\.env (
    echo [OK] frontend\.env exists
) else (
    echo [!] frontend\.env NOT found - run setup-env.bat
)
echo.

echo [5] Checking Ports...
netstat -ano | findstr ":5000" >nul
if %ERRORLEVEL% EQU 0 (
    echo [INFO] Port 5000 in use (backend might be running)
) else (
    echo [OK] Port 5000 available
)

netstat -ano | findstr ":5173" >nul
if %ERRORLEVEL% EQU 0 (
    echo [INFO] Port 5173 in use (frontend might be running)
) else (
    echo [OK] Port 5173 available
)
echo.

echo ========================================
echo Status Check Complete
echo ========================================
echo.

REM Summary
set READY=1

if not exist backend\node_modules set READY=0
if not exist frontend\node_modules set READY=0
if not exist backend\.env set READY=0
if not exist frontend\.env set READY=0

sc query MongoDB | findstr "RUNNING" >nul 2>&1
if %ERRORLEVEL% NEQ 0 set READY=0

if %READY% EQU 1 (
    echo [✓] System is READY to run!
    echo.
    echo To start the application:
    echo   1. Run start-backend.bat
    echo   2. Run start-frontend.bat
    echo   3. Open http://localhost:5173
) else (
    echo [!] System NOT ready yet
    echo.
    echo Recommended action:
    echo   Run QUICK-START.bat for automated setup
)

echo.
pause
