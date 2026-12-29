import { MembershipPdf } from '@srg-fv/srg-fv-contract/membershipPdf';
import { Membership } from '../entities/membership';
import nodemailer from 'nodemailer';
import type { Options } from 'nodemailer/lib/mailer';
import { promisify } from 'util';
import fs from 'fs';
import { assetPath } from '../helper/assets';
import { ContactOptions } from '../schemas/contactSchemas';

const readFileAsync = promisify(fs.readFile);

function getTransporter() {
  const host = process.env.EMAIL_HOST ?? '';
  const port = parseInt(process.env.EMAIL_PORT ?? '0');

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    // Never send unencrypted, except to the local mail catcher
    requireTLS: !['localhost', '127.0.0.1'].includes(host),
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return transporter;
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendTemplate(
  to: string,
  subject: string,
  template: string,
  values: Record<string, string>,
  {
    attachments = [],
    ...options
  }: Pick<Options, 'attachments' | 'replyTo'> = {},
) {
  const html = await readFileAsync(assetPath(template), 'utf-8');
  const logo = await readFileAsync(assetPath('full_logo.png'));

  const info = await getTransporter().sendMail({
    ...options,
    from: process.env.EMAIL_USER,
    to,
    subject,
    html: html.replace(/{{(\w+)}}/g, (_match, key) =>
      // Outlook ignores the CSS that would keep the line breaks
      escapeHtml(values[key] ?? '').replace(/\r?\n/g, '<br />'),
    ),
    attachments: [
      ...attachments,
      { filename: 'fv-logo.png', content: logo, cid: 'uniqueImageCID' },
    ],
  });

  if (info.accepted.length === 0) {
    throw new Error('Email was not accepted');
  }
}

export async function sendEmail(membership: Membership, pdf: MembershipPdf) {
  await sendTemplate(
    membership.email,
    'Deine Beitrittserklärung zum Förderverein ist angekommen!',
    'emailTemplate.html',
    {
      title: 'Beitrittserklärung zum Förderverein der SRG Stuttgart',
      Recipient: membership.firstName,
    },
    {
      attachments: [
        { filename: pdf.fileName, content: pdf.base64, encoding: 'base64' },
      ],
    },
  );
}

// Goes to an unverified address, so it must not contain anything the
// applicant typed in: otherwise the form could be used to send spam
export async function sendConfirmationEmail(email: string, token: string) {
  // CORS_URL is the address of the app
  const link = new URL('/bestaetigen', process.env.CORS_URL);
  link.searchParams.set('token', token);

  await sendTemplate(
    email,
    'Bitte bestätige Deine E-Mail-Adresse',
    'confirmationEmailTemplate.html',
    { title: 'Bitte bestätige Deine E-Mail-Adresse', link: link.toString() },
  );
}

// For members who were added by an admin and have not signed yet
export async function sendSignatureEmail(
  email: string,
  firstName: string,
  token: string,
) {
  const link = new URL('/unterschreiben', process.env.CORS_URL);
  link.searchParams.set('token', token);

  await sendTemplate(
    email,
    'Bitte unterschreibe Deine Beitrittserklärung',
    'signatureEmailTemplate.html',
    {
      title: 'Bitte unterschreibe Deine Beitrittserklärung',
      Recipient: firstName,
      link: link.toString(),
    },
  );
}

// The message from the contact form, only goes to the association
export async function sendContactMessageEmail({
  name,
  email,
  phone,
  message,
}: ContactOptions) {
  await sendTemplate(
    process.env.EMAIL_USER ?? '',
    `Kontaktformular: Nachricht von ${name}`,
    'contactMessageEmailTemplate.html',
    {
      title: 'Neue Nachricht über das Kontaktformular',
      name,
      email,
      phone,
      message,
    },
    { replyTo: { name, address: email } },
  );
}

// Goes to an unverified address, so it must not contain anything the visitor
// typed in, see sendConfirmationEmail
export async function sendContactConfirmationEmail(email: string) {
  await sendTemplate(
    email,
    'Deine Nachricht an den Förderverein SRG Stuttgart',
    'contactEmailTemplate.html',
    { title: 'Deine Nachricht an den Förderverein SRG Stuttgart' },
  );
}
