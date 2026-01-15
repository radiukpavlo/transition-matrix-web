# Transition Matrix Web - Development Orchestrator
# Run this script to start both backend and frontend

Write-Host "=== Transition Matrix Web Development ===" -ForegroundColor Cyan

# Start Backend in new window
Write-Host "Starting Backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$PSScriptRoot\dev_backend.bat'"

# Wait a moment for backend to initialize
Start-Sleep -Seconds 3

# Start Frontend in new window
Write-Host "Starting Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$PSScriptRoot\dev_frontend.bat'"

Write-Host "`n=== Services Starting ===" -ForegroundColor Green
Write-Host "Backend API: http://localhost:8000" -ForegroundColor White
Write-Host "API Docs:    http://localhost:8000/docs" -ForegroundColor White
Write-Host "Frontend:    http://localhost:5173" -ForegroundColor White
