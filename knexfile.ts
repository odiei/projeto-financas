import type { Knex } from 'knex';
import * as path from 'path';
import { fileURLToPath } from 'url';

// 1. Define __filename e __dirname em ambiente ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const basePath = __dirname;

// Configuração principal para múltiplos ambientes
const config: { [key: string]: Knex.Config } = {
  development: {
    client: 'sqlite3',
    connection: {
      // Usa o caminho absoluto fixo para o arquivo do banco
      filename: path.resolve(basePath, 'db', 'mydb.sqlite'),
    },

    useNullAsDefault: true,

    migrations: {
      extension: 'ts',
      // Usa o caminho absoluto fixo para a pasta de migrations
      directory: path.resolve(basePath, 'db', 'migrations'),
    },
  },

  test: {
    client: 'sqlite3',
    connection: {
      // ✅ O Knex CLI usará esta URL (geralmente lida do .env.test)
      filename: path.resolve(basePath, 'db', 'test.sqlite'),
    },
    useNullAsDefault: true,
    migrations: {
      extension: 'ts',
      directory: path.resolve(basePath, 'db', 'migrations'),
    },
  },

  staging: {
    client: 'postgresql',
    connection: {
      database: 'my_db',
      user: 'username',
      password: 'password',
    },
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      tableName: 'knex_migrations',
    },
  },

  production: {
    client: 'postgresql',
    connection: {
      database: 'my_db',
      user: 'username',
      password: 'password',
    },
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      tableName: 'knex_migrations',
    },
  },
};

export default config;
