const { spawn } = require('child_process');

const port = 32199;
const child = spawn(process.execPath, ['server.js'], {
  cwd: require('path').resolve(__dirname, '..'),
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), JWT_SECRET: 'local-smoke-test-only' },
  stdio: ['ignore', 'pipe', 'pipe'],
});

const timeout = setTimeout(() => finish(new Error('Server did not start within 10 seconds')), 10000);

async function verify() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      if (!response.ok) throw new Error(`Unexpected HTTP ${response.status}`);
      return finish();
    } catch (error) {
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  }
  finish(new Error('Server root route was not reachable'));
}

function finish(error) {
  clearTimeout(timeout);
  child.kill();
  if (error) {
    console.error(error.message);
    process.exitCode = 1;
  } else {
    console.log('Server root route smoke test passed');
  }
}

child.once('exit', code => {
  if (code && process.exitCode !== 1) finish(new Error(`Server exited with code ${code}`));
});
verify();
