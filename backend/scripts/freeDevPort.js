'use strict';

const { execFileSync } = require('child_process');

const port = parseInt(process.env.PORT || '5000', 10);

function run(command, args) {
  try {
    return execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch {
    return '';
  }
}

function killPid(pid) {
  if (!pid || pid === process.pid) return false;

  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      process.kill(pid, 'SIGTERM');
    }
    return true;
  } catch {
    return false;
  }
}

function windowsPids() {
  const pids = new Set();

  const connections = run('powershell.exe', [
    '-NoProfile',
    '-Command',
    `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess`,
  ]);

  connections
    .split(/\r?\n/)
    .map((line) => parseInt(line.trim(), 10))
    .filter(Boolean)
    .forEach((pid) => pids.add(pid));

  const serverProcesses = run('powershell.exe', [
    '-NoProfile',
    '-Command',
    "Get-CimInstance Win32_Process -Filter \"name = 'node.exe'\" | Where-Object { $_.CommandLine -match 'server\\.js' } | Select-Object -ExpandProperty ProcessId",
  ]);

  serverProcesses
    .split(/\r?\n/)
    .map((line) => parseInt(line.trim(), 10))
    .filter(Boolean)
    .forEach((pid) => pids.add(pid));

  return [...pids];
}

function unixPids() {
  const pids = new Set();

  run('lsof', ['-ti', `tcp:${port}`])
    .split(/\r?\n/)
    .map((line) => parseInt(line.trim(), 10))
    .filter(Boolean)
    .forEach((pid) => pids.add(pid));

  run('pgrep', ['-f', 'node .*server\\.js'])
    .split(/\r?\n/)
    .map((line) => parseInt(line.trim(), 10))
    .filter(Boolean)
    .forEach((pid) => pids.add(pid));

  return [...pids];
}

const pids = process.platform === 'win32' ? windowsPids() : unixPids();
const killed = pids.filter(killPid);

if (killed.length > 0) {
  console.log(`Freed backend dev port ${port} by stopping process(es): ${killed.join(', ')}`);
}
