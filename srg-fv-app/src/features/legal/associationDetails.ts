// Used by both the imprint and the privacy policy
export const associationDetails = {
  name: 'Förderverein der Schiedsrichtergruppe Stuttgart e. V.',
  street: 'Nagoldstraße 47e',
  city: '70376 Stuttgart',
  email: 'foerderverein@srg-stuttgart.de',
  phone: '+49 170 1007118',
  // Has to match the board members who represent the association according to
  // its statutes and the register of associations
  representatives: ['Stipe Brnić (Vorstandsvorsitzender)'],
  registerCourt: 'Amtsgericht Stuttgart',
  registerNumber: 'VR 720253',
  hostingProvider:
    'ITsinn, Inhaber Markus Sinn, Rotkehlchenweg 5, 70794 Filderstadt',
  serverLogRetention:
    'Logfiles werden täglich rotiert und spätestens nach 14 Tagen gelöscht, sofern sie nicht im Einzelfall zur Aufklärung eines Sicherheitsvorfalls länger benötigt werden.',
  emailProvider:
    'ITsinn, Inhaber Markus Sinn, Rotkehlchenweg 5, 70794 Filderstadt',
  // Only true if the app, the API and Keycloak are not proxied by Cloudflare,
  // their backups and logs do not go to Google Drive (abseits.biz uses both),
  // and the email provider processes the data in the EU/EEA
  thirdCountries:
    'Die Website wird auf einem Server in Deutschland betrieben. Eine Übermittlung Deiner Daten in Länder außerhalb der EU und des EWR findet nicht statt.',
  privacyPolicyDate: 'Januar 2027',
};
