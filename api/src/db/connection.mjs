import { Sequelize } from 'sequelize';
import { readFileSync } from 'node:fs';
import { createPublicKey } from 'node:crypto';

export function createSequelize(settings) {
  const dialectOptions = { connectTimeout: 5000 };
  if (settings.serverPublicKeyFile) {
    // Trust only an operator-provisioned key, never a key retrieved over plaintext TCP.
    try {
      const pem = readFileSync(settings.serverPublicKeyFile, 'utf8');
      if (!/^-----BEGIN (?:RSA )?PUBLIC KEY-----\r?\n/.test(pem.trim())) throw new Error('Not a public key');
      const key = createPublicKey(pem);
      if (key.asymmetricKeyType !== 'rsa') throw new Error('Not an RSA key');
      dialectOptions.serverPublicKey = key.export({ type: 'spki', format: 'pem' });
    } catch {
      throw new Error('DB_SERVER_PUBLIC_KEY_FILE must contain a readable RSA public key');
    }
  }
  return new Sequelize({
    dialect: 'mysql',
    host: settings.host,
    port: settings.port,
    database: settings.database,
    username: settings.username,
    password: settings.password,
    logging: false,
    pool: { max: 5, min: 0, acquire: 10000, idle: 10000 },
    dialectOptions
  });
}
