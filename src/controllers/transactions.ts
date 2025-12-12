import type { FastifyInstance } from 'fastify';
import { knex } from '../database.js';
import crypto from 'node:crypto';
import { z } from 'zod';
import { checkSessionIdExists } from '../middleware/check-session-id-existis.js';

export async function TransactionRoutes(app: FastifyInstance, opts: any) {
  app.addHook('preHandler', async (request, reply) => {
    console.log(`[${request.method}] ${request.url}`);
  });

  app.post('/', async (request, reply) => {
    const createdTransaction = z.object({
      title: z.string(),
      amount: z.number(),
      type: z.enum(['credit', 'debit']),
    });

    const { title, amount, type } = createdTransaction.parse(request.body);

    let sessionId = request.cookies.sessionId;

    if (!sessionId) {
      sessionId = crypto.randomUUID();
      reply.cookie('sessionId', sessionId, {
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
    }
    await knex('transactions').insert({
      id: crypto.randomUUID(),
      title,
      amount: type === 'credit' ? amount : amount * -1,
      session_id: sessionId,
    });

    return reply.status(201).send();
  });

  app.get(
    '/list',
    {
      preHandler: [checkSessionIdExists],
    },
    async (request, reply) => {
      const { sessionId } = request.cookies;

      const list = await knex('transactions').select('*');
      return {
        list,
      };
    },
  );

  //id por param
  app.get(
    '/:id',
    {
      preHandler: [checkSessionIdExists],
    },
    async (request) => {
      const getTransactionSqchema = z.object({
        id: z.string().uuid(),
      });
      const { id } = getTransactionSqchema.parse(request.params);
      const { sessionId } = request.cookies;
      const transaction = await knex('transactions')
        .where({ id })
        .andWhere('session_id', sessionId)
        .first();
      return {
        transaction,
      };
    },
  );

  app.get(
    '/summary',
    {
      preHandler: [checkSessionIdExists],
    },
    async (request) => {
      const { sessionId } = request.cookies;
      const summary = await knex('transactions')
        .sum('amount', { as: 'amount' })
        .where('session_id', sessionId)
        .first();

      return {
        summary,
      };
    },
  );
}
