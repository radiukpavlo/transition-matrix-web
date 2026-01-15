@echo off
echo === Transition Matrix Frontend Setup ===

cd /d "%~dp0..\frontend"

:: Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

:: Run dev server
echo Starting Vite dev server on http://localhost:5173
npm run dev
