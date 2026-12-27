import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const algorithm = 'aes-256-gcm';
const prefix = 'enc:v1:';
const ivLength = 12;
const tagLength = 16;

function getKey(): Buffer {
  const key = Buffer.from(process.env.DATA_ENCRYPTION_KEY ?? '', 'base64');

  if (key.length !== 32) {
    throw new Error(
      'DATA_ENCRYPTION_KEY must be 32 bytes in base64. Create one with: ' +
        `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`,
    );
  }

  return key;
}

export function assertEncryptionKey() {
  getKey();
}

function isEncrypted(value: string): boolean {
  return value.startsWith(prefix);
}

export function encrypt(text: string): string {
  const iv = randomBytes(ivLength);
  const cipher = createCipheriv(algorithm, getKey(), iv, {
    authTagLength: tagLength,
  });
  const content = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);

  return (
    prefix +
    Buffer.concat([iv, cipher.getAuthTag(), content]).toString('base64')
  );
}

export function decrypt(value: string): string {
  if (!isEncrypted(value)) {
    throw new Error('Value is not encrypted');
  }

  const data = Buffer.from(value.slice(prefix.length), 'base64');
  const decipher = createDecipheriv(
    algorithm,
    getKey(),
    data.subarray(0, ivLength),
    { authTagLength: tagLength },
  );
  decipher.setAuthTag(data.subarray(ivLength, ivLength + tagLength));

  return Buffer.concat([
    decipher.update(data.subarray(ivLength + tagLength)),
    decipher.final(),
  ]).toString('utf8');
}
