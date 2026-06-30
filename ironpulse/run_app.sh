#!/bin/bash

# --- IronPulse Automation Script V2 (Venv Support) ---

# 1. Kill any existing processes on these ports
echo "Cleaning up existing processes..."
fuser -k 9000/tcp 2>/dev/null
fuser -k 3000/tcp 2>/dev/null

# 2. Start Backend (Using venv)
echo "Starting Backend on port 9000..."
# If venv exists, activate it
if [ -d "venv" ]; then
    source venv/bin/activate
fi
python -m uvicorn backend.main:app --host 0.0.0.0 --port 9000 &

# 3. Start Frontend (React)
echo "Starting Frontend on port 3000..."
cd frontend
# Ensure nvm is loaded if present
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 20
npm run dev -- --host 0.0.0.0 --port 3000 &

echo "------------------------------------------------"
echo "IRONPULSE IS PULSING! 🚀"
echo "Backend: http://YOUR_SERVER_IP:9000"
echo "Frontend: http://YOUR_SERVER_IP:3000"
echo "------------------------------------------------"
wait
