import { test, beforeAll, afterAll, expect, beforeEach } from 'vitest';
import supertest from 'supertest';
import { app } from '../src/app.js';
import { execSync } from 'node:child_process';
import { knex } from '../src/database.js';

beforeAll(async () => {
  await app.ready();
  execSync('npx knex migrate:latest', { env: process.env });
});

beforeEach(async () => {
  await knex('transactions').truncate();
});

afterAll(async () => {
  await app.close();
  execSync('npx knex migrate:rollback --all', { env: process.env });
});

test('User create a transaction', async () => {
  await supertest(app.server)
    .post('/transactions')
    .send({
      title: 'New Transaction',
      amount: 5000,
      type: 'credit',
    })
    .expect(201);
});

test('User list all transactions', async () => {
  const createTransactionResponse = await supertest(app.server)
    .post('/transactions')
    .send({
      title: 'New Transaction',
      amount: 5000,
      type: 'credit',
    });
  const cookies = createTransactionResponse.get('Set-Cookie');

  if (!cookies) {
    throw new Error('Cookies not received from the server.');
  }

  const listTransactionsResponse = await supertest(app.server)
    .get('/transactions/list')
    .set('Cookie', cookies)
    .expect(200);

  expect(listTransactionsResponse.body.list).toEqual([
    expect.objectContaining({
      title: 'New Transaction',
      amount: 5000,
    }),
  ]);
});

test('User get a specific transaction by id', async () => {
  const createTransactionResponse = await supertest(app.server)
    .post('/transactions')
    .send({
      title: 'New Transaction',
      amount: 5000,
      type: 'credit',
    });
  const cookies = createTransactionResponse.get('Set-Cookie');

  if (!cookies) {
    throw new Error('Cookies not received from the server.');
  }

  const listTransactionsResponse = await supertest(app.server)
    .get('/transactions/list')
    .set('Cookie', cookies)
    .expect(200);

  const id = listTransactionsResponse.body.list[0].id;
  const getTransactionResponse = await supertest(app.server)
    .get(`/transactions/${id}`)
    .set('Cookie', cookies)
    .expect(200);

  expect(getTransactionResponse.body.transaction).toEqual(
    expect.objectContaining({
      id: id,
      title: 'New Transaction',
      amount: 5000,
    }),
  );
});

test('shoud be able to get transactions summary', async () => {
  const createTransactionResponse = await supertest(app.server)
    .post('/transactions')
    .send({
      title: 'New Transaction',
      amount: 5000,
      type: 'credit',
    });
  const cookies = createTransactionResponse.get('Set-Cookie');

  if (!cookies) {
    throw new Error('Cookies not received from the server.');
  }

  await supertest(app.server)
    .post('/transactions')
    .set('Cookie', cookies)
    .send({
      title: ' Debit Transaction',
      amount: 2000,
      type: 'debit',
    });

  const listTransactionsResponse = await supertest(app.server)
    .get('/transactions/summary')
    .set('Cookie', cookies)
    .expect(200);

  expect(listTransactionsResponse.body.summary).toEqual({
    amount: 3000,
  });
});
