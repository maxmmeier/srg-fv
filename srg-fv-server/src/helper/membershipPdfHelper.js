import PDFDocument from 'pdfkit';
import { buffer } from 'stream/consumers';

const fontSize = 10;
const labelWidths = [50, 85];
const columnGap = 5;
const paddingX = 2.5;
const paddingTop = 5;

// Draws rows of [label, value, label, value] with the values underlined.
// Not doc.table(): it wraps long values and sometimes replaces the last word
// with "…". Here a value stays on one line and shrinks if it is too long.
function drawFields(doc, rows) {
  const left = doc.page.margins.left;
  const valueWidth =
    (doc.page.contentWidth - labelWidths[0] - labelWidths[1] - columnGap) / 2;
  doc.font('Helvetica').fontSize(fontSize);
  const rowHeight = paddingTop + doc.currentLineHeight(true);
  let y = doc.y;

  for (const row of rows) {
    const baseline = y + rowHeight - 3;
    let x = left;

    labelWidths.forEach((labelWidth, index) => {
      const [label, value] = row.slice(index * 2, index * 2 + 2);
      const text = String(value ?? '')
        .replace(/\s+/g, ' ')
        .trim();
      const options = { lineBreak: false, baseline: 'alphabetic' };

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

export async function generateMembershipPdf(membership, signatures) {
  const doc = new PDFDocument({ size: 'A4' });

  doc.image('./src/assets/full_logo.jpg', 370, 10, {
    align: 'right',
    height: 100,
  });

  doc.moveDown();
  doc.moveDown();
  doc.moveDown();

  doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .text(
      'Beitrittserklärung zum Förderverein der Schiedsrichter-Gruppe Stuttgart e.V.',
      { align: 'center' },
    );

  doc.moveDown();

  doc
    .font('Helvetica')
    .fontSize(10)
    .text(
      'Hiermit erkläre ich meinen Beitritt zum Förderverein der Schiedsrichter-Gruppe Stuttgart e.V. Der Mitgliedsbeitrag beträgt 30,- EUR pro Jahr. Bei Minderjährigen ist die Unterschrift des/der Erziehungsberechtigen erforderlich.',
    );

  doc.moveDown();

  drawFields(doc, [
    ['Name:', membership.lastName, 'Vorname:', membership.firstName],
    [
      'E-Mail:',
      membership.email,
      'Geb.-Datum:',
      membership.dateOfBirth.toLocaleDateString('de-DE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }),
    ],
    [
      'Straße:',
      membership.street,
      'PLZ, Ort:',
      `${membership.zip} ${membership.city}`,
    ],
  ]);

  doc.moveDown();

  doc.text(
    `Stuttgart, den ${membership.created.toLocaleDateString('de-DE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })}`,
  );

  doc.image(signatures.member, 80, 310, {
    height: 50,
    width: 440,
    align: 'left',
  });

  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();
  doc.moveDown();

  doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .text('SEPA-Lastschriftmandat', { align: 'center' });

  doc.moveDown();

  doc
    .font('Helvetica')
    .fontSize(10)
    .text(
      'Ich ermächtige den Förderverein der Schiedsrichter-Gruppe Stuttgart e. V. den Mitgliedsbeitrag von meinem Konto mittels Lastschrift einzuziehen. Zugleich weise ich mein Kreditinstitut an, die von dem Förderverein der Schiedsrichter-Gruppe Stuttgart e. V. auf mein Konto gezogenen Lastschriften einzulösen.',
    );

  doc.moveDown();

  doc
    .font('Helvetica')
    .fontSize(8)
    .text(
      'Hinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen. Es gelten dabei die mit meinem Kreditinstitut vereinbarten Bedingungen.',
    );

  doc.moveDown();

  doc
    .font('Helvetica-Bold')
    .fontSize(10)
    .text('Gläubiger-Identifikationsnummer: DE89ZZZ00001897918')
    .font('Helvetica');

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

  doc.text(
    `Stuttgart, den ${membership.created.toLocaleDateString('de-DE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })}`,
  );

  doc.image(signatures.sepa, 80, 660, {
    height: 50,
    width: 440,
    align: 'left',
  });

  doc.end();

  // pdfkit writes asynchronously, so wait until the whole document is there
  const data = await buffer(doc);

  return {
    id: membership.id,
    base64: data.toString('base64'),
    fileName: `${membership.firstName}_${membership.lastName}.pdf`,
  };
}
