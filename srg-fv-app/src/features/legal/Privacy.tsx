import Link from '@mui/material/Link';
import { associationDetails as details } from './associationDetails';
import { LegalSection } from './LegalSection';

// Describes what the app and the server really do. Please keep it up to date
// when the form, the emails, the login or the retention periods change.
export function Privacy() {
  return (
    <>
      <LegalSection title='1. Verantwortlicher'>
        <p>
          Verantwortlich für die Verarbeitung Deiner personenbezogenen Daten auf
          dieser Website ist:
        </p>
        <p>
          {details.name}
          <br />
          {details.street}
          <br />
          {details.city}
          <br />
          E-Mail: {details.email}
        </p>
      </LegalSection>

      <LegalSection title='2. Aufruf der Website'>
        <p>
          Beim Aufruf der Website überträgt Dein Browser technisch notwendige
          Daten an den Server, insbesondere Deine IP-Adresse, Datum und Uhrzeit,
          die aufgerufene Adresse sowie Angaben zu Browser und Betriebssystem.
          Ohne diese Daten kann die Website nicht angezeigt werden. Sie können
          außerdem in Server-Protokollen gespeichert werden, um Fehler und
          Angriffe zu erkennen.
        </p>
        <p>{details.serverLogRetention}</p>
        <p>
          Die Website wird bei folgendem Anbieter betrieben:{' '}
          {details.hostingProvider}
        </p>
        <p>
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes
          Interesse ist der sichere und zuverlässige Betrieb der Website.
        </p>
      </LegalSection>

      <LegalSection title='3. Anmeldung und Speicherung in Deinem Browser'>
        <p>
          Für den internen Bereich nutzen wir den Anmeldedienst Keycloak. Auf
          den öffentlichen Seiten wird er nicht aufgerufen, solange Du Dich
          nicht anmeldest. Wenn Du Dich anmeldest oder den internen Bereich
          öffnest, wird Dein Browser zum Anmeldedienst weitergeleitet, der dabei
          Deine IP-Adresse erhält. Dafür werden Einträge im lokalen Speicher
          Deines Browsers angelegt und Cookies des Anmeldedienstes gesetzt. Ein
          Eintrag merkt sich, dass Du angemeldet bist, damit Deine Anmeldung
          auch auf den öffentlichen Seiten erkannt wird. Er wird gelöscht, wenn
          Du Dich abmeldest oder beim nächsten Besuch nicht mehr angemeldet
          bist.
        </p>
        <p>
          Bei Personen mit einem Benutzerkonto verarbeiten wir zusätzlich die
          Daten des Kontos, zum Beispiel den Benutzernamen, und die Daten der
          Sitzung.
        </p>
        <p>
          Rechtsgrundlagen sind § 25 Abs. 2 Nr. 2 TDDDG für die Speicherung in
          Deinem Browser und Art. 6 Abs. 1 lit. f DSGVO für die weitere
          Verarbeitung. Unser berechtigtes Interesse ist der Schutz des internen
          Bereichs vor unbefugtem Zugriff.
        </p>
        <p>Wir verwenden keine Analyse-, Tracking- oder Werbedienste.</p>
      </LegalSection>

      <LegalSection title='4. Mitgliedsantrag'>
        <p>Wenn Du die Mitgliedschaft beantragst, verarbeiten wir:</p>
        <ul>
          <li>Vorname, Nachname, Geburtsdatum und Anschrift</li>
          <li>E-Mail-Adresse</li>
          <li>
            Bank, BIC, IBAN und Mandatsreferenz für das SEPA-Lastschriftmandat
          </li>
          <li>
            Name und Anschrift der Kontoinhaberin oder des Kontoinhabers, falls
            abweichend
          </li>
          <li>
            die Unterschriften unter dem Antrag und dem Lastschriftmandat, bei
            Minderjährigen die Unterschrift der Erziehungsberechtigten
          </li>
          <li>den Zeitpunkt des Antrags</li>
        </ul>
        <p>
          Wir verwenden die Daten, um Deinen Antrag zu bearbeiten, die
          Mitgliedschaft zu verwalten und den Mitgliedsbeitrag einzuziehen.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Daten von abweichenden
          Kontoinhaberinnen und Kontoinhabern sowie von Erziehungsberechtigten
          verarbeiten wir auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Unser
          berechtigtes Interesse ist der wirksame Beitritt und der Einzug des
          Mitgliedsbeitrags.
        </p>
        <p>
          Gibst Du Daten einer anderen Person an, zum Beispiel die der
          Kontoinhaberin, informiere sie bitte über diese Datenschutzerklärung.
          Wir erhalten diese Daten dann von Dir.
        </p>
        <p>
          Die Angaben im Formular sind für den Beitritt erforderlich. Ohne sie
          können wir Deinen Antrag nicht bearbeiten. IBAN und BIC speichern wir
          verschlüsselt.
        </p>
      </LegalSection>

      <LegalSection title='5. Bestätigung per E-Mail'>
        <p>
          Nach dem Absenden des Antrags schicken wir Dir eine E-Mail mit einem
          Link, über den Du Deine E-Mail-Adresse bestätigst. So stellen wir
          sicher, dass niemand eine fremde E-Mail-Adresse verwendet. Danach
          erhältst Du Deine Beitrittserklärung als PDF per E-Mail. Die IBAN ist
          darin bis auf wenige Stellen unkenntlich gemacht.
        </p>
        <p>
          Für den Versand nutzen wir folgenden Anbieter: {details.emailProvider}
        </p>
        <p>
          Rechtsgrundlagen sind Art. 6 Abs. 1 lit. b DSGVO und, für den Schutz
          vor Missbrauch, Art. 6 Abs. 1 lit. f DSGVO.
        </p>
      </LegalSection>

      <LegalSection title='6. Schutz vor Missbrauch der Formulare'>
        <p>
          Wir begrenzen, wie viele Anträge und Nachrichten von einer IP-Adresse
          gesendet werden können. Dafür wird die IP-Adresse beim Absenden für
          höchstens zwei Stunden im Arbeitsspeicher des Servers gehalten. Beim
          Kontaktformular begrenzen wir auf die gleiche Weise auch die
          Nachrichten je E-Mail-Adresse. Rechtsgrundlage ist Art. 6 Abs. 1 lit.
          f DSGVO. Unser berechtigtes Interesse ist der Schutz vor massenhaften
          und missbräuchlichen Anträgen und Nachrichten.
        </p>
        <p>
          Das Kontaktformular ist zusätzlich durch ALTCHA vor Bots geschützt.
          Dabei löst Dein Browser eine kleine Rechenaufgabe, die unser Server
          stellt und prüft. ALTCHA läuft vollständig auf unserem Server. Es
          werden keine Daten an Dritte übertragen, keine Cookies gesetzt und
          kein Nutzerverhalten ausgewertet. Rechtsgrundlage ist Art. 6 Abs. 1
          lit. f DSGVO. Unser berechtigtes Interesse ist der Schutz vor
          automatisierten Nachrichten.
        </p>
      </LegalSection>

      <LegalSection title='7. Kontaktaufnahme'>
        <p>
          Wenn Du uns kontaktierst, verarbeiten wir Deine Angaben, um Deine
          Anfrage zu beantworten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b
          DSGVO, wenn es um Deine Mitgliedschaft geht, sonst Art. 6 Abs. 1 lit.
          f DSGVO. Unser berechtigtes Interesse ist die Beantwortung von
          Anfragen. Wir löschen die Anfrage, sobald sie erledigt ist und keine
          gesetzlichen Aufbewahrungspflichten bestehen.
        </p>
        <p>
          Über das Kontaktformular im Impressum verarbeiten wir Deinen Namen,
          Deine E-Mail-Adresse, Deine Telefonnummer und Deine Nachricht. Alle
          Angaben sind Pflichtfelder. Die Telefonnummer verwenden wir, um Dich
          bei Rückfragen zu Deiner Anfrage anzurufen. Möchtest Du sie nicht
          angeben, schreibe uns bitte direkt eine E-Mail. Deine Angaben werden
          über den oben genannten Anbieter für den E-Mail-Versand per E-Mail an
          uns gesendet. An die angegebene E-Mail-Adresse schicken wir eine
          Bestätigung ohne Deine Angaben. In der Datenbank der Website speichern
          wir sie nicht.
        </p>
      </LegalSection>

      <LegalSection title='8. Empfänger der Daten'>
        <p>
          Innerhalb des Vereins haben nur die Personen Zugriff, die die Daten
          für ihre Aufgaben benötigen. Außerdem erhalten Daten, soweit
          erforderlich:
        </p>
        <ul>
          <li>die beteiligten Kreditinstitute für den Einzug des Beitrags</li>
          <li>die oben genannten Anbieter für Hosting und E-Mail-Versand</li>
          <li>Behörden, wenn wir gesetzlich dazu verpflichtet sind</li>
        </ul>
        <p>{details.thirdCountries}</p>
      </LegalSection>

      <LegalSection title='9. Speicherdauer'>
        <ul>
          <li>
            Bestätigst Du Deine E-Mail-Adresse nicht, wird Dein Antrag 7 Tage
            nach dem Versand der E-Mail automatisch gelöscht. Kann die E-Mail
            nicht versendet werden, löschen wir ihn spätestens nach 30 Tagen.
          </li>
          <li>
            Mitgliedsdaten speichern wir für die Dauer der Mitgliedschaft und
            löschen sie danach, sobald sie nicht mehr benötigt werden.
          </li>
          <li>
            Daten, für die gesetzliche Aufbewahrungspflichten gelten,
            insbesondere nach § 147 AO, bewahren wir bis zum Ablauf der
            jeweiligen Frist auf, je nach Unterlage bis zu zehn Jahre.
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. c DSGVO.
          </li>
          <li>
            Gelöschte Daten können noch in Sicherungskopien der Datenbank
            enthalten sein. Diese löschen wir nach 90 Tagen.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title='10. Deine Rechte'>
        <p>Du hast uns gegenüber das Recht auf:</p>
        <ul>
          <li>Auskunft über Deine Daten (Art. 15 DSGVO)</li>
          <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
          <li>Löschung (Art. 17 DSGVO)</li>
          <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
        </ul>
        <p>
          Eine Nachricht an die oben genannte Kontaktadresse genügt. Eine
          automatisierte Entscheidungsfindung einschließlich Profiling findet
          nicht statt.
        </p>
        <p>
          Du kannst Dich außerdem bei einer Datenschutzaufsichtsbehörde
          beschweren. Für uns zuständig ist der Landesbeauftragte für den
          Datenschutz und die Informationsfreiheit Baden-Württemberg:{' '}
          <Link href='https://www.baden-wuerttemberg.datenschutz.de'>
            www.baden-wuerttemberg.datenschutz.de
          </Link>
        </p>
      </LegalSection>

      <LegalSection title='11. Widerspruchsrecht'>
        <p>
          <strong>
            Soweit wir Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO
            verarbeiten, kannst Du dieser Verarbeitung jederzeit aus Gründen
            widersprechen, die sich aus Deiner besonderen Situation ergeben
            (Art. 21 DSGVO).
          </strong>
        </p>
      </LegalSection>

      <p>Stand: {details.privacyPolicyDate}</p>
    </>
  );
}
