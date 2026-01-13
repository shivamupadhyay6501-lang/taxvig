@echo off
echo ========================================
echo TaxVig Test Data Generator
echo ========================================
echo.

echo Checking if xlsx is installed...
call npm list xlsx >nul 2>&1
if errorlevel 1 (
    echo Installing xlsx package...
    call npm install xlsx
    echo.
)

echo Generating test files...
echo.
node scripts/generate-test-data.js

echo.
echo ========================================
echo Done! Check the test-data folder
echo ========================================
pause
