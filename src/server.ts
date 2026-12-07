import { app, log } from './app';

const DEFAULT_PORT = 3000;
const PORT_PATTERN = /^\d+$/;

/** Returns the port to bind: the parsed `PORT` when it names one, otherwise the default of 3000. */
export function resolvePort(raw: string | undefined): number {
  if (raw === undefined) {
    return DEFAULT_PORT;
  }
  const parsed = PORT_PATTERN.test(raw) ? Number(raw) : Number.NaN;
  if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535) {
    return parsed;
  }
  log('warn', `Ignoring invalid PORT value "${raw}"; listening on ${DEFAULT_PORT}`);
  return DEFAULT_PORT;
}

const port = resolvePort(process.env.PORT);

// Bind every interface, not loopback: a published Docker port reaches the process only through 0.0.0.0.
// The no-callbacks rule stops at these two listeners: Node reports bind success and failure only through them.
const server = app.listen(port, '0.0.0.0', (): void => {
  const address = server.address();
  const bound = typeof address === 'object' && address !== null ? address.port : port;
  log('info', `hello-service listening on port ${bound}`);
});

server.on('error', (err: Error): void => {
  log('error', `Failed to bind port ${port}: ${err.message}`);
  process.exitCode = 1;
  server.close();
});
