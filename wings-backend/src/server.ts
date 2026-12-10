import { createApp } from './app';
import { env } from './config/env';
import { seedDefaultUser } from './db/memoryDb';

seedDefaultUser();

const app = createApp();

app.listen(env.port, () => {
  console.log(`WINGS backend running on http://localhost:${env.port}`);
});