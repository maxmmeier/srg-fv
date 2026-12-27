const prefix = 'data:image/jpeg;base64,';

// "/9j/" is the base64 form of the first bytes of every JPEG file
const signaturePattern = /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/;

// Size of the TEXT columns in the database
export const maxSignatureLength = 65_535;

export function isSignature(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= maxSignatureLength &&
    signaturePattern.test(value)
  );
}

// Always hand pdfkit a buffer: it opens any other string as a file path
export function decodeSignature(value: unknown): Buffer {
  if (!isSignature(value)) {
    throw new Error('Signature is not a valid JPEG data URI');
  }

  return Buffer.from(value.slice(prefix.length), 'base64');
}
