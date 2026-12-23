
@echo off
setlocal EnableExtensions

set "REPO=samay15jan/Sparklines"
set "ASSET=sparklines-tui-windows-x64.exe"
set "INSTALL_DIR=%LOCALAPPDATA%\Programs\Sparklines\bin"
set "MPV_DIR=C:\Program Files\MPV Player"
set "TEMP_DIR=%TEMP%\sparklines-install"
set "EXE=%TEMP_DIR%\%ASSET%"
set "CHECKSUMS=%TEMP_DIR%\SHA256SUMS"

echo.
echo  Sparklines TUI Installer
echo  -----------------------
echo.

if /i not "%PROCESSOR_ARCHITECTURE%"=="AMD64" (
    if /i not "%PROCESSOR_ARCHITEW6432%"=="AMD64" (
        echo Error: Only Windows x64 is currently supported.
        exit /b 1
    )
)

where curl >nul 2>&1
if errorlevel 1 (
    echo Error: curl is required. Install or update Windows first.
    exit /b 1
)

if not exist "%TEMP_DIR%" mkdir "%TEMP_DIR%"
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

echo Downloading Sparklines TUI...
curl -fL --retry 3 ^
    "https://github.com/%REPO%/releases/latest/download/%ASSET%" ^
    -o "%EXE%"
if errorlevel 1 goto :download_error

echo Downloading checksums...
curl -fL --retry 3 ^
    "https://github.com/%REPO%/releases/latest/download/SHA256SUMS" ^
    -o "%CHECKSUMS%"
if errorlevel 1 goto :download_error

echo Verifying download...

set "EXPECTED="
for /f "tokens=1" %%H in ('findstr /i /c:"%ASSET%" "%CHECKSUMS%"') do (
    set "EXPECTED=%%H"
)

if not defined EXPECTED (
    echo Error: Checksum entry not found.
    exit /b 1
)

set "ACTUAL="
for /f "skip=1 tokens=*" %%H in ('certutil -hashfile "%EXE%" SHA256') do (
    if not defined ACTUAL set "ACTUAL=%%H"
)

set "ACTUAL=%ACTUAL: =%"

if /i not "%EXPECTED%"=="%ACTUAL%" (
    echo Error: Checksum verification failed.
    del "%EXE%" 2>nul
    exit /b 1
)

echo Checksum verified.

echo Installing Sparklines TUI...
copy /y "%EXE%" "%INSTALL_DIR%\sparklines-tui.exe" >nul
if errorlevel 1 (
    echo Error: Could not install executable.
    exit /b 1
)

echo.
echo Checking MPV installation...

if exist "%MPV_DIR%\mpv.exe" (
    echo MPV is already installed.
) else (
    where mpv >nul 2>&1
    if errorlevel 1 (
        echo MPV is required for audio playback.

        where winget >nul 2>&1
        if errorlevel 1 (
            echo WinGet was not found. Install MPV manually.
        ) else (
            choice /m "Install MPV using WinGet"
            if errorlevel 2 goto :update_path

            winget install --id shinchiro.mpv --exact
        )
    ) else (
        echo MPV is already available.
    )
)

:update_path
echo.
echo Updating user PATH...

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$userPath = [Environment]::GetEnvironmentVariable('Path', 'User');" ^
    "$entries = @($userPath -split ';' | Where-Object { $_.Trim() });" ^
    "$additions = @('%INSTALL_DIR%', '%MPV_DIR%');" ^
    "foreach ($entry in $additions) {" ^
    "  if (-not (Test-Path -LiteralPath $entry)) {" ^
    "    if ($entry -eq '%MPV_DIR%') { Write-Host 'MPV directory not found. Skipping.' };" ^
    "    continue" ^
    "  };" ^
    "  if (-not ($entries | Where-Object { $_.TrimEnd('\') -ieq $entry.TrimEnd('\') })) {" ^
    "    $entries += $entry;" ^
    "    Write-Host ('Added to PATH: ' + $entry)" ^
    "  } else {" ^
    "    Write-Host ('Already in PATH: ' + $entry)" ^
    "  }" ^
    "};" ^
    "[Environment]::SetEnvironmentVariable('Path', ($entries -join ';'), 'User')"

if errorlevel 1 (
    echo Warning: Could not update user PATH.
) else (
    echo User PATH updated.
)

:finish
echo.
echo Installation complete.
echo.
echo Run these commands in a new terminal:
echo   sparklines-tui
echo   mpv
echo.
echo You may need to reopen your terminal for PATH changes.

rmdir /s /q "%TEMP_DIR%" 2>nul
exit /b 0

:download_error
echo.
echo Error: Download failed. Check your internet connection
echo and confirm that a GitHub Release is available.
exit /b 1
