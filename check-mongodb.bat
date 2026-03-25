@echo off
echo ========================================
echo Checking MongoDB Status
echo ========================================
echo.

sc query MongoDB >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] MongoDB service is installed
    sc query MongoDB | findstr "RUNNING" >nul
    if %ERRORLEVEL% EQU 0 (
        echo [OK] MongoDB is RUNNING
        echo.
        echo MongoDB Connection URL:
        echo mongodb://localhost:27017/studybridge
    ) else (
        echo [WARNING] MongoDB service exists but is NOT running
        echo.
        echo Starting MongoDB service...
        net start MongoDB
        if %ERRORLEVEL% EQU 0 (
            echo [OK] MongoDB started successfully!
        ) else (
            echo [ERROR] Could not start MongoDB service
            echo Please start it manually:
            echo   net start MongoDB
            echo.
            echo Or run MongoDB manually:
            echo   mongod --dbpath C:\data\db
        )
    )
) else (
    echo [WARNING] MongoDB service not found
    echo.
    echo Checking if MongoDB is installed...
    where mongod >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [OK] MongoDB is installed but not running as a service
        echo.
        echo To start MongoDB manually, run:
        echo   mongod --dbpath C:\data\db
        echo.
        echo Or in a separate terminal:
        echo   mongod
    ) else (
        echo [ERROR] MongoDB is not installed!
        echo.
        echo Please install MongoDB from:
        echo https://www.mongodb.com/try/download/community
    )
)

echo.
echo ========================================
pause
