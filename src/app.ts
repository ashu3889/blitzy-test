import express from 'express';
import { Request, Response, NextFunction } from 'express';

type Level = 'info' | 'warn' | 'error';

const STREAMS: Record<Level, NodeJS.WriteStream> = {
  info: process.stdout,
  warn: process.stderr,
  error: process.stderr,
};

// A closed log pipe surfaces as an 'error' event; unhandled, it would end the process.
for (const stream of new Set(Object.values(STREAMS))) {
  stream.on('error', () => undefined);
}

const NAME_PATTERN = /^[A-Za-z]{1,50}$/;

const GREETING = { message: 'Hello, World!' };
const HEALTH = { status: 'ok' };
const NOT_FOUND = { error: 'Not Found' };
const INVALID_NAME = { error: 'Invalid name' };
const SERVER_ERROR = { error: 'Internal Server Error' };

/** Writes one `[<level>] <message>` line; traffic goes to stdout and warnings or errors to stderr. */
export function log(level: Level, message: string): void {
  STREAMS[level].write(`[${level}] ${message}\n`);
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function clientErrorStatus(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null) {
    return undefined;
  }
  const status = 'status' in err && typeof err.status === 'number' ? err.status : undefined;
  const statusCode = 'statusCode' in err && typeof err.statusCode === 'number' ? err.statusCode : undefined;
  const candidate = status ?? statusCode;
  return candidate !== undefined && candidate >= 400 && candidate < 500 ? candidate : undefined;
}

/** Express's four-argument error handler: answers with a fixed JSON body and keeps the diagnostic on stderr, delegating to next(err) once headers are sent. */
export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (clientErrorStatus(err) !== undefined) {
    log('warn', `${req.method} ${req.originalUrl} rejected: ${messageOf(err)}`);
    res.status(400).json(INVALID_NAME);
    return;
  }
  log('error', `${req.method} ${req.originalUrl} failed: ${messageOf(err)}`);
  res.status(500).json(SERVER_ERROR);
}

/** The configured application: three GET routes, a JSON 404 catch-all and the JSON error handler. */
export const app = express();

app.disable('x-powered-by');

app.use((req: Request, res: Response, next: NextFunction): void => {
  log('info', `${req.method} ${req.originalUrl}`);
  next();
});

app.get('/', (req: Request, res: Response): void => {
  res.status(200).json(GREETING);
});

app.get('/hello/:name', (req: Request, res: Response): void => {
  // The segment arrives percent-decoded, so it is validated before it is echoed back in the greeting.
  const name = req.params.name;
  if (name === undefined || !NAME_PATTERN.test(name)) {
    res.status(400).json(INVALID_NAME);
    return;
  }
  res.status(200).json({ message: `Hello, ${name}!` });
});

app.get('/health', (req: Request, res: Response): void => {
  res.status(200).json(HEALTH);
});

app.use((req: Request, res: Response): void => {
  res.status(404).json(NOT_FOUND);
});

app.use(errorHandler);
