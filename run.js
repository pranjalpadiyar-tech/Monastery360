const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ROOT_DIR = __dirname;
const SERVER_DIR = path.join(ROOT_DIR, 'server');
const CLIENT_DIR = path.join(ROOT_DIR, 'client');
const AI_DIR = path.join(ROOT_DIR, 'ai-service');

// ANSI Colors
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const GREEN = '\x1b[32m';
const CYAN = '\x1b[36m';
const MAGENTA = '\x1b[35m';
const YELLOW = '\x1b[33m';
const RED = '\x1b[31m';
const GRAY = '\x1b[90m';

console.log(`${BOLD}${YELLOW}=======================================================${RESET}`);
console.log(`${BOLD}${CYAN}          Monastery360 Full Stack Application          ${RESET}`);
console.log(`${BOLD}${YELLOW}=======================================================${RESET}`);
console.log(`${GRAY}Starting all microservices with one single command...${RESET}\n`);

// Free conflicting ports on Windows
function freePort(port) {
  if (process.platform !== 'win32') return;
  try {
    const stdout = execSync(`netstat -ano | findstr :${port}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    const lines = stdout.split('\n');
    for (const line of lines) {
      if (line.includes('LISTENING') || line.includes('Listen')) {
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && pid !== '0' && pid !== `${process.pid}`) {
          try {
            execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
            console.log(`${YELLOW}[PORT] Freed lingering port ${port} (PID ${pid})${RESET}`);
          } catch (e) {}
        }
      }
    }
  } catch (e) {
    // Port is already free
  }
}

// Clean ports before startup
freePort(3000);
freePort(5000);
freePort(8000);

// Detect available Python command
function detectPython() {
  const candidates = ['python', 'py', 'python3'];
  for (const cmd of candidates) {
    try {
      execSync(`${cmd} --version`, { stdio: 'ignore' });
      return cmd;
    } catch (e) {}
  }
  return null;
}

const processes = [];

function prefixStream(stream, prefix, color) {
  if (!stream) return;
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop(); // Keep partial line in buffer
    for (const line of lines) {
      if (line.trim().length > 0) {
        console.log(`${color}${prefix}${RESET} ${line}`);
      }
    }
  });
}

function startProcess(name, cmd, args, cwd, color) {
  console.log(`${color}[STARTING]${RESET} ${name} in ${path.relative(ROOT_DIR, cwd)}...`);
  const child = spawn(cmd, args, {
    cwd,
    shell: true,
    env: { ...process.env, FORCE_COLOR: '1' }
  });

  prefixStream(child.stdout, `[${name}]`, color);
  prefixStream(child.stderr, `[${name}]`, color);

  child.on('error', (err) => {
    console.error(`${RED}[${name}] Failed to start:${RESET} ${err.message}`);
  });

  child.on('exit', (code, signal) => {
    if (code !== 0 && code !== null) {
      console.log(`${YELLOW}[${name}] Exited with code ${code}${RESET}`);
    }
  });

  processes.push({ name, child });
  return child;
}

// 1. Start Backend Server (Port 5000)
startProcess('SERVER', 'node', ['src/index.js'], SERVER_DIR, GREEN);

// 2. Start Frontend Client (Port 3000)
startProcess('CLIENT', 'npm', ['run', 'dev'], CLIENT_DIR, CYAN);

// 3. Start AI Microservice (Port 8000) if Python is available
const pythonCmd = detectPython();
if (pythonCmd) {
  startProcess('AI-SERVICE', pythonCmd, ['main.py'], AI_DIR, MAGENTA);
} else {
  console.log(`${YELLOW}[AI-SERVICE] Python not found in PATH; running with Express internal RAG engine.${RESET}`);
}

// Print dashboard summary after small delay
setTimeout(() => {
  console.log(`\n${BOLD}${GREEN}=======================================================${RESET}`);
  console.log(`${BOLD}${GREEN}        🚀 Monastery360 is Live and Accessible!        ${RESET}`);
  console.log(`${BOLD}${GREEN}=======================================================${RESET}`);
  console.log(`  🌐 Frontend Client:    ${BOLD}${CYAN}http://localhost:3000${RESET}`);
  console.log(`  ⚙️  Backend Server API: ${BOLD}${GREEN}http://localhost:5000${RESET}`);
  console.log(`  🧠 AI Microservice:    ${BOLD}${MAGENTA}http://localhost:8000${RESET}`);
  console.log(`  🔑 Admin Credentials:  ${BOLD}admin${RESET} / ${BOLD}admin${RESET}`);
  console.log(`${BOLD}${GREEN}=======================================================${RESET}`);
  console.log(`${GRAY}Press Ctrl + C anytime to stop all services cleanly.${RESET}\n`);
}, 2500);

// Graceful cleanup on exit
function shutdown() {
  console.log(`\n${YELLOW}[SHUTDOWN] Stopping all Monastery360 microservices...${RESET}`);
  for (const { name, child } of processes) {
    try {
      if (process.platform === 'win32') {
        execSync(`taskkill /F /T /PID ${child.pid}`, { stdio: 'ignore' });
      } else {
        child.kill('SIGINT');
      }
      console.log(`${GRAY}[SHUTDOWN] Stopped ${name}${RESET}`);
    } catch (e) {}
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
