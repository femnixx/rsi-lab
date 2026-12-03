import app from './app.js';
import { config } from './config.js';

const port = config.port;

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`sikom-workshop backend listening on :${port} (${config.nodeEnv})`);
});
