import { createApp } from "./app";
import { env } from "./lib/env";

const app = createApp();

app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`🎰 Vibe Coders Casino backend escuchando en http://localhost:${env.PORT}`);
});
