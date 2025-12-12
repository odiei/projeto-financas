import { env } from './env/index.js';
import { app } from './app.js';

app.listen({ port: env.PORT }, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
