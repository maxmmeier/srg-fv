import PDFDocument from 'pdfkit';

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

// Only the PDF needs the signatures, so check if they can be drawn there.
// Otherwise the PDF of this member could never be created.
export function isDrawableSignature(value: string): boolean {
  if (!isSignature(value)) return false;

  try {
    new PDFDocument().image(decodeSignature(value), 0, 0, { fit: [440, 50] });
    return true;
  } catch {
    return false;
  }
}

// Removes the EXIF data, which is in the APP1 segments at the start of the file.
// pdfkit parses it, and a crafted block keeps that busy for a long time. Safari
// adds a harmless one to every signature, so such images cannot be rejected.
function removeExif(image: Buffer): Buffer {
  const parts = [image.subarray(0, 2)];
  let position = 2;

  while (position + 4 <= image.length) {
    const marker = image.readUInt16BE(position);
    if (marker < 0xffe0 || marker > 0xffef) break;

    const end = position + 2 + image.readUInt16BE(position + 2);
    if (marker !== 0xffe1) parts.push(image.subarray(position, end));
    position = end;
  }

  return Buffer.concat([...parts, image.subarray(position)]);
}

// Always hand pdfkit a buffer: it opens any other string as a file path
export function decodeSignature(value: unknown): Buffer {
  if (!isSignature(value)) {
    throw new Error('Signature is not a valid JPEG data URI');
  }

  return removeExif(Buffer.from(value.slice(prefix.length), 'base64'));
}
