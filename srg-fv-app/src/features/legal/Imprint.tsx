import { associationDetails as details } from './associationDetails';
import { LegalSection } from './LegalSection';

export function Imprint() {
  return (
    <>
      <LegalSection title='Angaben gemäß § 5 DDG'>
        {details.name}
        <br />
        {details.street}
        <br />
        {details.city}
      </LegalSection>

      <LegalSection title='Vertreten durch den Vorstand'>
        {details.representatives.map((name) => (
          <div key={name}>{name}</div>
        ))}
      </LegalSection>

      <LegalSection title='Kontakt'>
        E-Mail: {details.email}
        <br />
        Telefon: {details.phone}
      </LegalSection>

      <LegalSection title='Registereintrag'>
        Eingetragen im Vereinsregister
        <br />
        Registergericht: {details.registerCourt}
        <br />
        Registernummer: {details.registerNumber}
      </LegalSection>
    </>
  );
}
