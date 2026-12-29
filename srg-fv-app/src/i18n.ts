import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
  debug: true,
  fallbackLng: 'de',
  interpolation: {
    escapeValue: false,
  },
  resources: {
    de: {
      translation: {
        applyForMembership: 'Mitgliedsantrag',
        supportAssociationSrgStuttgart: 'Förderverein SRG Stuttgart',
        supportAssociationSrgStuttgartShort: 'Förderverein',
        applyForMembershipIntro:
          'Hiermit erkläre ich meinen Beitritt zum Förderverein der Schiedsrichtergruppe Stuttgart e.V.\nDer Mitgliedsbeitrag beträgt 30,- EUR pro Jahr. Bei Minderjährigen ist die Unterschrift des/der Erziehungsberechtigen erforderlich.',
        lastName: 'Nachname',
        lastNamePlaceholder: 'Bitte Nachname eintragen',
        firstName: 'Vorname',
        firstNamePlaceholder: 'Bitte Vorname eintragen',
        lastNameSepa: 'Nachname',
        lastNameSepaPlaceholder: 'Bitte Nachname eintragen',
        firstNameSepa: 'Vorname',
        firstNameSepaPlaceholder: 'Bitte Vorname eintragen',
        dateOfBirth: 'Geburtsdatum',
        email: 'E-Mail',
        emailPlaceholder: 'Bitte E-Mail Adresse eintragen',
        street: 'Straße',
        streetPlaceholder: 'Bitte Straße eintragen',
        zip: 'PLZ',
        city: 'Ort',
        zipPlaceholder: 'Bitte PLZ eintragen',
        cityPlaceholder: 'Bitte Ort eintragen',
        streetSepa: 'Straße',
        streetSepaPlaceholder: 'Bitte Straße eintragen',
        zipSepa: 'PLZ',
        citySepa: 'Ort',
        zipSepaPlaceholder: 'Bitte PLZ eintragen',
        citySepaPlaceholder: 'Bitte Ort eintragen',
        submit: 'Mitgliedschaft beantragen',
        memberSignature: 'Unterschrift Mitglied / Erziehungsberechtigte/r',
        Sepa: 'SEPA Lastschriftmandat',
        SepaIntro:
          'Ich ermächtige den Förderverein der Schiedsrichtergruppe Stuttgart e. V. den Mitgliedsbeitrag von meinem Konto mittels Lastschrift einzuziehen. Zugleich weise ich mein Kreditinstitut an, die von dem Förderverein der Schiedsrichtergruppe Stuttgart e. V. auf mein Konto gezogenen Lastschriften einzulösen.',
        SepaNotice:
          'Hinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen. Es gelten dabei die mit meinem Kreditinstitut vereinbarten Bedingungen.',
        SepaInfos: 'Gläubiger-Identifikationsnummer: DE89ZZZ00001897918',
        isMemberNotAccountHolder: 'Abweichende/r Kontoinhaber/in',
        bank: 'Bank',
        bankPlaceholder: 'Bitte Namen der Bank eintragen',
        bic: 'BIC',
        bicPlaceholder: 'Bitte BIC eintragen',
        sepaSignature: 'Unterschrift Kontoinhaber/in',
        iban: 'IBAN',
        ibanPlaceholder: 'Bitte IBAN eintragen',
        mandate: 'Mandatsreferenz',
        mandatePlaceholder: 'Bitte Mandatsreferenz eingeben',
        lastNameFeedback: 'Bitte Nachnamen eintragen!',
        firstNameFeedback: 'Bitte Vornamen eintragen!',
        emailFeedback: 'Bitte E-Mail Adresse eintragen!',
        dateOfBirthFeedback: 'Bitte Geburtstag eintragen!',
        streetFeedback: 'Bitte Straße eintragen!',
        zipFeedback: 'Bitte PLZ eintragen!',
        cityFeedback: 'Bitte Ort eintragen!',
        bankFeedback: 'Bitte Namen der Bank eintragen!',
        bicFeedback: 'Bitte BIC eintragen!',
        ibanFeedback: 'Bitte IBAN eintragen!',
        ibanInvalidFeedback: 'Die eingegebene IBAN ist nicht valide.',
        mandateFeedback: 'Bitte Mandatsreferenz eintragen!',
        signatureFeedback: 'Bitte unterschreiben!',
        maxLengthFeedback: 'Bitte höchstens {{max}} Zeichen eintragen!',
        login: 'Login',
        logout: 'Logout',
        members: 'Mitglieder',
        pageNotFound: 'Die Seite wurde nicht gefunden',
        id: '#',
        downloadPdf: 'Download PDF',
        delete: 'Entfernen',
        edit: 'Bearbeiten',
        save: 'Speichern',
        close: 'Schließen',
        send: 'Senden',
        requestSignature: 'Unterschrift anfordern',
        signatureRequested: 'Unterschrift angefordert',
        requestSignatureTitle: 'Unterschrift anfordern',
        requestSignatureMessage: `'{{name}}' erhält eine E-Mail mit einem Link, um die Daten zu prüfen und zu unterschreiben. Der Link ist 7 Tage gültig. Erst danach kann die E-Mail erneut gesendet werden, oder wenn die Daten vorher bearbeitet werden.`,
        signaturesDeletedWarning:
          'Kontoinhaber/in, Bankdaten oder Mandatsreferenz wurden geändert. Beim Speichern werden deshalb die Unterschriften gelöscht und müssen neu angefordert werden. Lade vorher das PDF herunter, wenn Du die unterschriebene Fassung behalten möchtest.',
        memberConflict:
          'Deine Änderungen wurden nicht gespeichert, weil sich dieses Mitglied inzwischen geändert hat, zum Beispiel durch eine Unterschrift oder eine andere Bearbeitung. Wenn Du erneut speicherst, wird der aktuelle Stand mit Deinen Eingaben überschrieben. Um ihn vorher zu sehen, schließe das Fenster und öffne das Mitglied erneut.',
        signatureRequestCancelledWarning:
          'Die Daten wurden geändert. Beim Speichern wird deshalb der bereits versendete Link zum Unterschreiben ungültig und die Unterschrift muss neu angefordert werden.',
        signMembership: 'Beitrittserklärung unterschreiben',
        signMembershipIntro:
          'Bitte prüfe Deine Daten. Wenn etwas nicht stimmt, unterschreibe bitte nicht und melde Dich bei {{email}}.',
        signMembershipSubmit: 'Daten bestätigen und unterschreiben',
        signMembershipSuccess:
          'Vielen Dank! Du erhältst in Kürze eine E-Mail mit Deiner unterschriebenen Beitrittserklärung.',
        signMembershipInvalid:
          'Dieser Link ist ungültig, abgelaufen oder wurde bereits verwendet. Bei Fragen melde Dich bitte bei {{email}}.',
        signMembershipLoadFailed:
          'Deine Daten konnten nicht geladen werden. Bitte versuche es später erneut.',
        signMembershipFailed:
          'Deine Unterschrift konnte nicht gespeichert werden. Bitte versuche es später erneut.',
        accountHolder: 'Kontoinhaber/in',
        addMember: 'Mitglied hinzufügen',
        editMemberTitle: `Mitglied '{{name}}' bearbeiten`,
        deleteMemberTitle: `Mitglied '{{name}}' entfernen`,
        deleteMemberMessage: `Sind Sie sicher, dass sie das Mitgleid '{{name}}' entfernen wollen? Diese Aktion kann nicht rückgängig gemacht werden.`,
        deleteAppointmentTitle: `Termin '{{name}}' entfernen`,
        deleteAppointmentMessage: `Sind Sie sicher, dass sie den Termin '{{name}}' entfernen wollen? Diese Aktion kann nicht rückgängig gemacht werden.`,
        boardImageAlt: 'Der Vorstand des Fördervereins',
        fromLeftToRight: 'v. l. n. r.',
        noAppointments: 'Zurzeit sind keine Termine geplant.',
        appointmentsFailed:
          'Die Termine konnten nicht geladen werden. Bitte versuche es später erneut.',
        board: 'Vorstand',
        appointments: 'Termine',
        notAMemberYet: 'Noch kein Mitglied?',
        joinIntro:
          'Unterstütze die Schiedsrichtergruppe Stuttgart mit Deiner Mitgliedschaft im Förderverein.',
        becomeMember: 'Jetzt Mitglied werden',
        date: 'Datum',
        time: 'Uhrzeit',
        appointmentName: 'Termin',
        location: 'Ort',
        copyRightSupportAssociation: 'Förderverein SRG Stuttgart',
        privacy: 'Datenschutz',
        imprint: 'Impressum',
        source: 'Source',
        add: 'Hinzufügen',
        addAppointment: 'Termin hinzufügen',
        appointmentNamePlaceholder: 'Bitte Termin eintragen',
        locationPlaceholder: 'Bitte Ort eintragen',
        appointmentNameFeedback: 'Bitte Termin eintragen!',
        locationFeedback: 'Bitte Ort eintragen!',
        dateFeedback: 'Bitte Datum eintragen!',
        futureFeedback: 'Der Termin muss in der Zukunft liegen!',
        timeFeedback: 'Bitte Uhrzeit eintragen!',
        thankYou:
          'Fast geschafft! Wir haben Dir eine E-Mail geschickt. Bitte bestätige darin Deine E-Mail-Adresse innerhalb von 7 Tagen, damit wir Deinen Antrag bearbeiten können.',
        applyFailed:
          'Dein Antrag konnte nicht gesendet werden. Bitte prüfe Deine Angaben und versuche es erneut.',
        applyTooMany:
          'Es wurden zu viele Anträge gesendet. Bitte versuche es später erneut.',
        sessionExpired:
          'Deine Anmeldung ist abgelaufen. Bitte melde Dich neu an und versuche es erneut.',
        requestFailed:
          'Das hat nicht funktioniert. Bitte versuche es später erneut.',
        confirmEmail: 'E-Mail-Adresse bestätigen',
        confirmEmailIntro:
          'Bitte bestätige Deine E-Mail-Adresse, um Deinen Mitgliedsantrag abzuschließen.',
        confirmEmailSuccess:
          'Deine E-Mail-Adresse ist bestätigt. Du erhältst in Kürze eine E-Mail mit Deiner Beitrittserklärung. Danke für Deine Unterstützung!',
        confirmEmailInvalid:
          'Dieser Link ist ungültig, abgelaufen oder wurde bereits verwendet.',
        confirmEmailFailed:
          'Die Bestätigung hat nicht funktioniert. Bitte versuche es später erneut.',
        search: 'Suchen',
        contactForm: 'Kontaktformular',
        contactName: 'Name',
        contactNamePlaceholder: 'Bitte Namen eintragen',
        contactNameFeedback: 'Bitte Namen eintragen!',
        contactPhone: 'Telefonnummer',
        contactPhonePlaceholder: 'Bitte Telefonnummer eintragen',
        contactPhoneFeedback: 'Bitte gültige Telefonnummer eintragen!',
        captchaFeedback: 'Bitte bestätige, dass Du kein Bot bist!',
        captchaFailed:
          'Die Prüfung, ob Du ein Bot bist, ist fehlgeschlagen. Bitte bestätige sie erneut.',
        contactMessage: 'Nachricht',
        contactMessagePlaceholder: 'Bitte Nachricht eintragen',
        contactMessageFeedback: 'Bitte Nachricht eintragen!',
        contactPrivacy:
          'Wir verwenden Deine Angaben, um Deine Anfrage zu beantworten. Mehr dazu:',
        contactSuccess:
          'Vielen Dank für Deine Nachricht! Du erhältst in Kürze eine Bestätigung per E-Mail. Wir melden uns bei Dir.',
        contactFailed:
          'Deine Nachricht konnte nicht gesendet werden. Bitte versuche es später erneut oder schreibe uns eine E-Mail.',
        contactTooMany:
          'Es wurden zu viele Nachrichten gesendet. Bitte versuche es später erneut oder schreibe uns eine E-Mail.',
      },
    },
  },
});

export default i18n;
