import * as crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';

function getKey(): Buffer {
  const secret =
    process.env.ENCRYPTION_KEY || 'odontologico_clinico_encryption_key_32b';
  // Derivamos siempre una clave de 32 bytes a partir del secreto configurado
  return crypto.createHash('sha256').update(secret).digest();
}

export function cifrar(texto: string): string {
  if (!texto) return texto;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(texto, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  // Formato almacenado: iv:authTag:ciphertext (todo en hex)
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function descifrar(textoCifrado: string): string {
  if (!textoCifrado || !textoCifrado.includes(':')) return textoCifrado;
  try {
    const [ivHex, authTagHex, dataHex] = textoCifrado.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const data = Buffer.from(dataHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(data),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch (error) {
    return '[Error al descifrar]';
  }
}

// Transformer de TypeORM: cifra al guardar, descifra al leer
export const EncryptedColumnTransformer = {
  to: (value: string) => cifrar(value),
  from: (value: string) => descifrar(value),
};
