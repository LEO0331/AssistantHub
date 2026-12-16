import { databaseConfig, serverConfig } from './config.mjs';
import { createSequelize } from './db/connection.mjs';
import { createApp } from './app.mjs';
import { createOutcomeMetrics } from './observability/outcomeMetrics.mjs';

const settings = serverConfig();
const db = createSequelize(databaseConfig());
const metrics = createOutcomeMetrics();
const app = createApp({ db, corsOrigin: settings.corsOrigin, jwtSecret: settings.jwtSecret,
  requestMetrics: event => metrics.observe(event) });
const server = app.listen(settings.port, settings.host, () => {
  console.log('AssistantHub API listening on ' + settings.host + ':' + settings.port);
});

async function shutdown() {
  server.close(async () => {
    await db.close();
    console.info(JSON.stringify({ event: 'api_shutdown_metrics', ...metrics.snapshot() }));
    process.exitCode = 0;
  });
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
