
1: 'use strict';
2: 
3: const { execFileSync } = require('child_process');
4: 
5: const port = parseInt(process.env.PORT || '5000', 10);
6: 
7: function run(command, args) {
8:   try {
9:     return execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
10:   } catch {
11:     return '';
12:   }
13: }
14: 
15: function killPid(pid) {
16:   if (!pid || pid === process.pid) return false;
17: 
18:   try {
19:     if (process.platform === 'win32') {
20:       execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
21:     } else {
22:       process.kill(pid, 'SIGTERM');
23:     }
24:     return true;
25:   } catch {
26:     return false;
27:   }
28: }
29: 
30: function windowsPids() {
31:   const pids = new Set();
32: 
33:   const connections = run('powershell.exe', [
34:     '-NoProfile',
35:     '-Command',
36:     `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess`,
37:   ]);
38: 
39:   connections
40:     .split(/\r?\n/)
41:     .map((line) => parseInt(line.trim(), 10))
42:     .filter(Boolean)
43:     .forEach((pid) => pids.add(pid));
44: 
45:   const serverProcesses = run('powershell.exe', [
46:     '-NoProfile',
47:     '-Command',
48:     "Get-CimInstance Win32_Process -Filter \"name = 'node.exe'\" | Where-Object { $_.CommandLine -match 'server\\.js' } | Select-Object -ExpandProperty ProcessId",
49:   ]);
50: 
51:   serverProcesses
52:     .split(/\r?\n/)
53:     .map((line) => parseInt(line.trim(), 10))
54:     .filter(Boolean)
55:     .forEach((pid) => pids.add(pid));
56: 
57:   return [...pids];
58: }
59: 
60: function unixPids() {
61:   const pids = new Set();
62: 
63:   run('lsof', ['-ti', `tcp:${port}`])
64:     .split(/\r?\n/)
65:     .map((line) => parseInt(line.trim(), 10))
66:     .filter(Boolean)
67:     .forEach((pid) => pids.add(pid));
68: 
69:   run('pgrep', ['-f', 'node .*server\\.js'])
70:     .split(/\r?\n/)
71:     .map((line) => parseInt(line.trim(), 10))
72:     .filter(Boolean)
73:     .forEach((pid) => pids.add(pid));
74: 
75:   return [...pids];
76: }
77: 
78: const pids = process.platform === 'win32' ? windowsPids() : unixPids();
79: const killed = pids.filter(killPid);
80: 
81: if (killed.length > 0) {
82:   console.log(`Freed backend dev port ${port} by stopping process(es): ${killed.join(', ')}`);
83: }

(End of file - total 83 lines)
