import PDFDocument from 'pdfkit';
import { buffer } from 'stream/consumers';
import { MembershipPdf } from '@srg-fv/srg-fv-contract/membershipPdf';
import { Membership } from '../entities/membership';
import { assetPath } from './assets';

// Looks like Helvetica, but pdfkit's built-in Helvetica only knows Western
// European letters and would garble names like Łukasz or Şahin
const regularFont = assetPath('fonts/Arimo_400Regular.ttf');
const boldFont = assetPath('fonts/Arimo_700Bold.ttf');

type FieldRow = [
  label: string,
  value: string | undefined,
  label: string,
  value: string | undefined,
];

const fontSize = 10;
const labelWidths = [50, 85];
const columnGap = 5;
const paddingX = 2.5;
const paddingTop = 5;

// The database driver returns dates as Date objects
function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('de-DE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

// Draws rows of [label, value, label, value] with the values underlined.
// Not doc.table(): it wraps long values and sometimes replaces the last word
// with "…". Here a value stays on one line and shrinks if it is too long.
function drawFields(doc: PDFKit.PDFDocument, rows: FieldRow[]) {
  const left = doc.page.margins.left;
  const valueWidth =
    (doc.page.width -
      doc.page.margins.left -
      doc.page.margins.right -
      labelWidths[0] -
      labelWidths[1] -
      columnGap) /
    2;
  doc.font(regularFont).fontSize(fontSize);
  const rowHeight = paddingTop + doc.currentLineHeight(true);
  let y = doc.y;

  for (const row of rows) {
    const baseline = y + rowHeight - 3;
    let x = left;

    labelWidths.forEach((labelWidth, index) => {
      const label = row[index * 2] ?? '';
      const text = (row[index * 2 + 1] ?? '').replace(/\s+/g, ' ').trim();
      const options = { lineBreak: false, baseline: 'alphabetic' } as const;

      doc.fontSize(fontSize).text(label, x + paddingX, baseline, options);
      x += labelWidth;

      const available = valueWidth - 2 * paddingX;
      const scale = Math.min(1, available / doc.widthOfString(text));
      doc
        .fontSize(fontSize * scale)
        .text(text, x + paddingX, baseline, options);
      doc
        .lineWidth(1)
        .moveTo(x, y + rowHeight)
        .lineTo(x + valueWidth, y + rowHeight)
        .stroke('black');
      x += valueWidth + columnGap;
    });

    y += rowHeight;
  }

  doc.fontSize(fontSize);
  doc.x = left;
  doc.y = y;
}

export async function generateMembershipPdf(
  membership: Membership,
  // Without a signature the space stays empty, to sign on paper
  signatures: { member?: Buffer; sepa?: Buffer },
): Promise<MembershipPdf> {
  const doc = new PDFDocument({ size: 'A4' });

  doc.image(assetPath('full_logo.jpg'), 370, 10, {
    align: 'right',
    height: 100,
  });

  doc.moveDown();
  doc.moveDown();
  doc.moveDown();

  doc
    .font(boldFont)
    .fontSize(20)
    .text(
      'Beitrittserklärung zum Förderverein der Schiedsrichtergruppe Stuttgart e.V.',
      { align: 'center' },
    );

  doc.moveDown();

  doc
    .font(regularFont)
    .fontSize(10)
    .text(
      'Hiermit erkläre ich meinen Beitritt zum Förderverein der Schiedsrichtergruppe Stuttgart e.V. Der Mitgliedsbeitrag beträgt 30,- EUR pro Jahr. Bei Minderjährigen ist die Unterschrift des/der Erziehungsberechtigen erforderlich.',
    );

  doc.moveDown();

  drawFields(doc, [
    ['Name:', membership.lastName, 'Vorname:', membership.firstName],
    [
      'E-Mail:',
      membership.email,
      'Geb.-Datum:',
      formatDate(membership.dateOfBirth),
    ],
    [
      'Straße:',
      membership.street,
      'PLZ, Ort:',
      `${membership.zip} ${membership.city}`,
    ],
  ]);

  doc.moveDown();

  doc.text(`Stuttgart, den ${formatDate(membership.created)}`);

  if (signatures.member) {
    doc.image(signatures.member, 80, 310, {
      fit: [440, 50],
    });
  }

  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();

  doc
    .font(boldFont)
    .fontSize(20)
    .text('SEPA-Lastschriftmandat', { align: 'center' });

  doc.moveDown();

  doc
    .font(regularFont)
    .fontSize(10)
    .text(
      'Ich ermächtige den Förderverein der Schiedsrichtergruppe Stuttgart e. V. den Mitgliedsbeitrag von meinem Konto mittels Lastschrift einzuziehen. Zugleich weise ich mein Kreditinstitut an, die von dem Förderverein der Schiedsrichtergruppe Stuttgart e. V. auf mein Konto gezogenen Lastschriften einzulösen.',
    );

  doc.moveDown();

  doc
    .font(regularFont)
    .fontSize(8)
    .text(
      'Hinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen. Es gelten dabei die mit meinem Kreditinstitut vereinbarten Bedingungen.',
    );

  doc.moveDown();

  doc
    .font(boldFont)
    .fontSize(10)
    .text('Gläubiger-Identifikationsnummer: DE89ZZZ00001897918')
    .font(regularFont);

  doc.moveDown();

  const accountHolder = membership.isMemberNotAccountHolder
    ? {
        lastName: membership.lastNameSepa,
        firstName: membership.firstNameSepa,
        street: membership.streetSepa,
        zip: membership.zipSepa,
        city: membership.citySepa,
      }
    : membership;

  drawFields(doc, [
    ['Name:', accountHolder.lastName, 'Vorname:', accountHolder.firstName],
    [
      'Straße:',
      accountHolder.street,
      'PLZ, Ort:',
      `${accountHolder.zip} ${accountHolder.city}`,
    ],
    ['Bank:', membership.bank, 'BIC:', membership.bic],
    ['IBAN:', membership.iban, 'Mandatsreferenz:', membership.mandate],
  ]);

  doc.moveDown();

  doc.text(`Stuttgart, den ${formatDate(membership.created)}`);

  if (signatures.sepa) {
    doc.image(signatures.sepa, 80, 660, {
      fit: [440, 50],
    });
  }

  doc.end();

  // pdfkit writes asynchronously, so wait until the whole document is there
  const data = await buffer(doc);

  return {
    id: membership.id,
    base64: data.toString('base64'),
    fileName: `${membership.firstName}_${membership.lastName}.pdf`,
  };
}
