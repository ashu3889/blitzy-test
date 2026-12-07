import express from 'express';
import request from 'supertest';
import { app, errorHandler } from '../src/app';

const JSON_TYPE = 'application/json; charset=utf-8';

describe('GET /', () => {
  it('returns the greeting as JSON', async () => {
    const res = await request(app).get('/').expect(200);
    expect(res.headers['content-type']).toBe(JSON_TYPE);
    expect(res.body).toEqual({ message: 'Hello, World!' });
  });
  it('returns 404 for POST /', async () => {
    const res = await request(app).post('/').expect(404);
    expect(res.body).toEqual({ error: 'Not Found' });
  });
});

describe('GET /hello/:name', () => {
  it('greets a valid name', async () => {
    const res = await request(app).get('/hello/Ada').expect(200);
    expect(res.headers['content-type']).toBe(JSON_TYPE);
    expect(res.body).toEqual({ message: 'Hello, Ada!' });
    for (const n of ['ada', 'a']) expect((await request(app).get(`/hello/${n}`).expect(200)).body).toEqual({ message: `Hello, ${n}!` });
  });
  it('decodes the segment before greeting it', async () => {
    const res = await request(app).get('/hello/%41da').expect(200);
    expect(res.body).toEqual({ message: 'Hello, Ada!' });
  });
  it('accepts a trailing slash and a 50-letter name', async () => {
    const trailing = await request(app).get('/hello/Ada/').expect(200);
    const longest = await request(app).get(`/hello/${'a'.repeat(50)}`).expect(200);
    expect(trailing.body).toEqual({ message: 'Hello, Ada!' });
    expect(longest.body).toEqual({ message: `Hello, ${'a'.repeat(50)}!` });
  });
  it('rejects 51 letters with 400', async () => {
    const res = await request(app).get(`/hello/${'a'.repeat(51)}`).expect(400);
    expect(res.headers['content-type']).toBe(JSON_TYPE);
    expect(res.body).toEqual({ error: 'Invalid name' });
  });
  it('rejects a non-letter segment with 400', async () => {
    for (const bad of ['Ada%20Lovelace', '%ZZ', '%E0%A4%A', 'a-b', 'a_b', 'a1', 'a%2Fb']) {
      const res = await request(app).get(`/hello/${bad}`).expect(400);
      expect(res.headers['content-type']).toBe(JSON_TYPE);
      expect(res.body).toEqual({ error: 'Invalid name' });
    }
  });
  it('returns 404 for an empty or absent segment', async () => {
    for (const path of ['/hello/', '/hello']) {
      expect((await request(app).get(path).expect(404)).body).toEqual({ error: 'Not Found' });
    }
  });
  it('returns 404 for a non-GET method', async () => {
    for (const method of ['post', 'put', 'delete', 'patch', 'options'] as const) {
      expect((await request(app)[method]('/hello/Ada').expect(404)).body).toEqual({ error: 'Not Found' });
    }
  });
});

describe('GET /health', () => {
  it('returns ok as JSON', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.headers['content-type']).toBe(JSON_TYPE);
    expect(res.body).toEqual({ status: 'ok' });
    const head = await request(app).head('/health').expect(200);
    expect(head.text ?? '').toBe('');
  });
  it('returns 404 for a non-GET method', async () => {
    for (const method of ['post', 'options'] as const) {
      expect((await request(app)[method]('/health').expect(404)).body).toEqual({ error: 'Not Found' });
    }
  });
});

describe('not found and error boundaries', () => {
  it('returns the JSON 404 body for an unregistered path', async () => {
    const res = await request(app).get('/nope').expect(404);
    expect(res.headers['content-type']).toBe(JSON_TYPE);
    expect(res.body).toEqual({ error: 'Not Found' });
    expect((await request(app).delete('/nope').expect(404)).body).toEqual({ error: 'Not Found' });
  });
  it('ignores a query string and a request body', async () => {
    const query = await request(app).get('/health?verbose=1').expect(200);
    expect(query.body).toEqual({ status: 'ok' });
    await request(app).put('/').send({ message: 'ignored' }).expect(404);
    await request(app).put('/').send('{').set('Content-Type', 'application/json').expect(404);
  });
  // The product app registers no throwing route, so the 500 case mounts the exported handler on its own app.
  it('answers 500 for a throwing route without leaking internals', async () => {
    const marker = 'internal detail from /srv/app/internal.ts';
    const throwing = express();
    throwing.get('/boom', () => { throw new Error(marker); });
    throwing.use(errorHandler);
    const res = await request(throwing).get('/boom').expect(500);
    expect(res.headers['content-type']).toBe(JSON_TYPE);
    expect(res.body).toEqual({ error: 'Internal Server Error' });
    expect(res.text).not.toContain(marker);
  });
});
