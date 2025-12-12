import fastifyCookie from '@fastify/cookie';
import fastify from 'fastify';
import { TransactionRoutes } from './controllers/transactions.js';

const app = fastify();
app.register(fastifyCookie);

app.register(TransactionRoutes, {
  prefix: '/transactions',
});

export { app };
