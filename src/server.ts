import { app, log } from './app';

const DEFAULT_PORT = 3000;
const PORT_PATTERN = /^\d+$/;

/** Returns the port to bind: the parsed `PORT`, else 3000; a rejected value is reported on stderr with one warn line. */
export function resolvePort(raw: string | undefined): number {
  if (raw === undefined) {
    return DEFAULT_PORT;
  }
  const parsed = PORT_PATTERN.test(raw) ? Number(raw) : Number.NaN;
  if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535) {
    return parsed;
  }
  log('warn', `Ignoring invalid PORT value ${JSON.stringify(raw)}; listening on ${DEFAULT_PORT}`);
  return DEFAULT_PORT;
}

const port = resolvePort(process.env.PORT);

// Docker's published port arrives on the container's network interface, not loopback, so the process
// listens on 0.0.0.0. The project's async/await-only rule, which forbids callbacks and .then()
// chains, yields here: Node reports bind success and failure only through callbacks, and a
// try/catch around listen never observes a failed bind. The listen callback below binds and
// reports the assigned port; the 'error' listener below reports a failed bind and binds nothing.
const server = app.listen(port, '0.0.0.0', (): void => {
  const address = server.address();
  const bound = typeof address === 'object' && address !== null ? address.port : port;
  log('info', `hello-service listening on port ${bound}`);
});

server.on('error', (err: Error): void => {
  if (server.listening) {
    log('error', `Server error after binding: ${err.message}`);
    return;
  }
  log('error', `Failed to bind port ${port}: ${err.message}`);
  process.exitCode = 1;
  server.close();
});
