import type { TranslationKey } from "./en";

// German translation dictionary. Typed as Record<TranslationKey, string> so
// TypeScript enforces exact key parity with en.ts in both directions.
const de: Record<TranslationKey, string> = {
  "common.loading": "Lädt...",
  "common.somethingWrong": "Etwas ist schiefgelaufen.",
  "common.save": "Speichern",
  "common.saving": "Wird gespeichert...",
  "common.saved": "Gespeichert.",
  "common.propertyNotFound": "Immobilie nicht gefunden.",
  "common.notYourProperty": "Das ist nicht deine Immobilie.",
  "common.listingUnavailable": "Dieses Inserat wurde vom Vermieter entfernt",
  "common.logIn": "Anmelden",
  "common.welcome": "Willkommen,",
  "common.menu": "Menü",
  "common.cancel": "Abbrechen",
  "common.readMore": "Mehr erfahren",

  "field.firstName": "Vorname",
  "field.lastName": "Nachname",
  "field.email": "E-Mail",
  "field.phone": "Telefon",
  "field.password": "Passwort",

  "property.street": "Strasse (+ Hausnummer)",
  "property.zip": "PLZ",
  "property.city": "Ort",
  "property.rooms": "Zimmer",
  "property.size": "Fläche (m²)",
  "property.rent": "Miete (CHF/Monat)",
  "property.additionalCosts": "Nebenkosten (CHF/Monat)",
  "property.availableFrom": "Verfügbar ab",
  "property.description": "Beschreibung",
  "property.optional": "(optional)",
  "property.publiclyListed": "Öffentlich gelistet",
  "property.publiclyListedHelp":
    "Diese Immobilie in den öffentlichen Suchergebnissen auf Citrusgrass anzeigen. Deaktivieren, um sie nur auf Einladung zugänglich zu machen (nur über einen direkten Bewerbungslink erreichbar).",
  "property.status": "Status",
  "property.statusActive": "Aktiv",
  "property.statusRented": "Vermietet",

  "roles.landlord": "Vermieter",
  "roles.tenant": "Mieter",

  "profile.changePhoto": "Foto ändern",
  "profile.removePhoto": "Foto entfernen",
  "profile.completion": "{percent}% vollständig",
  "profile.photoTooLarge": "Das Bild muss kleiner als 5 MB sein.",
  "profile.photoInvalidType": "Bitte wähle eine Bilddatei aus.",
  "profile.documentTooLarge": "Die Datei muss kleiner als 10 MB sein.",
  "profile.documentInvalidType": "Bitte wähle eine PDF- oder Bilddatei aus.",

  "publicHeader.brand": "Citrusgrass",
  "publicHeader.browse": "Durchsuchen",
  "publicHeader.about": "Über uns",
  "publicHeader.faq": "FAQ",
  "publicHeader.contact": "Kontakt",

  "roleNav.dashboard": "Übersicht",
  "roleNav.profile": "Profil",
  "roleNav.applications": "Bewerbungen",
  "roleNav.properties": "Immobilien",
  "roleNav.settings": "Einstellungen",
  "roleNav.signOut": "Abmelden",
  "roleNav.accountMenu": "Kontomenü",

  "languageSwitcher.english": "Auf Englisch wechseln",
  "languageSwitcher.german": "Auf Deutsch wechseln",

  "home.title": "Willkommen bei Citrusgrass",
  "home.valueProp":
    "Der vollständig automatisierte Weg, Mietbewerbungen zu verwalten - für Vermieter und Mieter.",
  "home.subtitle": "Um loszulegen, sag uns, wer du bist.",
  "home.landlordCardTitle": "Ich bin Vermieter",
  "home.landlordCardSubtitle": "Verwalte und inseriere deine Immobilie",
  "home.tenantCardTitle": "Ich bin Mieter",
  "home.tenantCardSubtitle": "Finde ein Zuhause",
  "home.haveAccount": "Schon ein Konto?",

  "landing.benefitsTitle": "Warum Citrusgrass",
  "landing.benefit1Title": "Suchen oder eingeladen werden - deine Wahl",
  "landing.benefit1Description":
    "Durchsuche jede öffentlich gelistete Immobilie direkt auf Citrusgrass, oder bewirb dich direkt über einen privaten Link, den dir ein Vermieter anderswo geteilt hat.",
  "landing.benefit2Title": "Bewerbung mit einem Klick",
  "landing.benefit2Description":
    "Mieter bewerben sich mit ihrem gespeicherten Profil - kein erneutes Ausfüllen für jedes Inserat.",
  "landing.benefit3Title": "Jede Bewerbung im Blick",
  "landing.benefit3Description":
    "Beide Seiten verfolgen denselben Status - von eingegangen bis angenommen.",
  "landing.howItWorksTitle": "So funktioniert's",
  "landing.landlordStepsTitle": "Für Vermieter",
  "landing.landlordStep1": "Füge deine Immobilie hinzu und liste sie öffentlich - oder halte sie nur per privatem Bewerbungslink zugänglich.",
  "landing.landlordStep2": "Veröffentliche optional Besichtigungstermine, die Mieter direkt über das Inserat buchen können.",
  "landing.landlordStep3": "Prüfe Bewerber und verfolge sie auf deiner Pipeline.",
  "landing.tenantStepsTitle": "Für Mieter",
  "landing.tenantStep1": "Durchsuche öffentliche Inserate auf Citrusgrass oder öffne einen privaten Bewerbungslink von einem Vermieter.",
  "landing.tenantStep2": "Bewirb dich mit deinem gespeicherten Profil und buche einen Besichtigungstermin, falls angeboten - ohne erneutes Ausfüllen.",
  "landing.tenantStep3": "Verfolge genau, wo deine Bewerbung steht.",
  "landing.getInTouch": "Kontakt aufnehmen",
  "landing.partnersTitle": "Vermieter auf Citrusgrass",
  "landing.partnersSubtitle":
    "Wir stehen noch am Anfang - hier werden bald Vermieter-Partner vorgestellt.",

  "login.title": "Anmelden",
  "login.googleSignIn": "Mit Google anmelden",
  "login.or": "oder",
  "login.submitting": "Wird angemeldet...",
  "login.noAccount": "Noch kein Konto?",
  "login.signUp": "Registrieren",
  "login.forgotPassword": "Passwort vergessen?",
  "login.enterEmailFirst": "Bitte gib zuerst deine E-Mail-Adresse oben ein.",
  "login.resetEmailSent": "E-Mail zum Zurücksetzen des Passworts gesendet - bitte prüfe dein Postfach, auch den Spam-Ordner.",

  "register.whichAreYou": "Was bist du?",
  "register.pickRoleFirst": "Wähle zuerst eine Rolle, damit wir dein Konto richtig einrichten können.",
  "register.chooseRole": "Vermieter oder Mieter wählen",
  "register.title": "Erstelle dein {role}-Konto",
  "register.notRole": "Kein {role}?",
  "register.switch": "Wechseln",
  "register.googleSignUp": "Mit Google registrieren",
  "register.submitting": "Konto wird erstellt...",
  "register.submit": "Konto erstellen",
  "register.haveAccount": "Schon ein Konto?",

  "onboarding.title": "Noch ein Schritt",
  "onboarding.subtitle": "Bist du hier als Vermieter oder als Mieter?",
  "onboarding.landlord": "Ich bin Vermieter",
  "onboarding.tenant": "Ich bin Mieter",

  "landlordDashboard.subtitle": "Deine Vermieter-Übersicht.",
  "landlordDashboard.moreComing": "Mehr folgt in Kürze.",

  "landlordProfile.landlordType": "Vermietertyp",
  "landlordProfile.private": "Privat",
  "landlordProfile.company": "Firma",

  "landlordProperties.title": "Deine Immobilien",
  "landlordProperties.addProperty": "Immobilie hinzufügen",
  "landlordProperties.empty": "Du hast noch keine Immobilie hinzugefügt.",
  "landlordProperties.addFirstOne": "Füge deine erste hinzu",
  "landlordProperties.inviteOnly": "Nur auf Einladung",

  "landlordPropertiesNew.title": "Immobilie hinzufügen",
  "landlordPropertiesNew.submitting": "Wird hinzugefügt...",
  "landlordPropertiesNew.submit": "Immobilie hinzufügen",

  "landlordPropertyEdit.title": "Immobilie bearbeiten",
  "landlordPropertyEdit.submit": "Änderungen speichern",

  "landlordPropertyDetail.linkCopied": "Link kopiert!",
  "landlordPropertyDetail.copyApplyLink": "Bewerbungslink kopieren",
  "landlordPropertyDetail.copyRequestDateLink": "Termin-Link kopieren",
  "landlordPropertyDetail.edit": "Bearbeiten",
  "landlordPropertyDetail.deleting": "Wird gelöscht...",
  "landlordPropertyDetail.delete": "Löschen",
  "landlordPropertyDetail.confirmAccept":
    "Wenn du diese Bewerbung annimmst, werden automatisch alle anderen Bewerbungen für diese Immobilie abgelehnt. Fortfahren?",
  "landlordPropertyDetail.confirmDelete":
    "Diese Immobilie löschen? Der Bewerbungslink funktioniert danach nicht mehr. Bestehende Bewerbungen werden nicht gelöscht, zeigen aber kein passendes Inserat mehr an. Dies kann nicht rückgängig gemacht werden.",
  "landlordPropertyDetail.confirmAcceptButton": "Bewerber akzeptieren",

  "tenantDashboard.subtitle": "Hier siehst du den Stand deiner Bewerbungen.",

  "applications.empty":
    "Du hast dich noch nirgends beworben. Bewerbungen, die du über den Bewerbungslink eines Vermieters einreichst, erscheinen hier.",

  "tenantProfile.personalInfoTitle": "Persönliche Angaben",
  "tenantProfile.aboutMeTitle": "Über mich",
  "tenantProfile.documentsTitle": "Relevante Dokumente",
  "tenantProfile.salaryRange": "Gehaltsbereich",
  "tenantProfile.selectRange": "Bereich auswählen",
  "tenantProfile.about": "Über dich",
  "tenantProfile.jobTitle": "Berufsbezeichnung",
  "tenantProfile.debtRegisterLabel": "Betreibungsregisterauszug",
  "tenantProfile.idDocumentLabel": "Kopie von Ausweis oder Aufenthaltsbewilligung",
  "tenantProfile.salaryStatementLabel": "Lohnausweis",
  "tenantProfile.uploadDocument": "Dokument hochladen",
  "tenantProfile.replaceDocument": "Ersetzen",
  "tenantProfile.removeDocument": "Entfernen",

  "salaryRange.under30k": "Unter $30'000",
  "salaryRange.30to50k": "$30'000 - $50'000",
  "salaryRange.50to75k": "$50'000 - $75'000",
  "salaryRange.75to100k": "$75'000 - $100'000",
  "salaryRange.100to150k": "$100'000 - $150'000",
  "salaryRange.over150k": "$150'000+",
  "salaryRange.preferNotToSay": "Keine Angabe",

  "tenantListings.title": "Deine Bewerbungen",
  "tenantListings.status": "Status:",

  "apply.notFound": "Dieses Inserat wurde nicht gefunden.",
  "apply.logInPrompt": "Melde dich an oder erstelle ein Mieterkonto, um dich zu bewerben.",
  "apply.signUpAsTenant": "Als Mieter registrieren",
  "apply.finishSetup": "Schliesse die Einrichtung deines Kontos ab, um dich zu bewerben.",
  "apply.continue": "Weiter",
  "apply.wrongRole":
    "Du bist als Vermieter angemeldet. Melde dich mit einem Mieterkonto an, um dich zu bewerben.",
  "apply.logOut": "Abmelden",
  "apply.checkingStatus": "Bewerbungsstatus wird geprüft...",
  "apply.applyUsingProfile": "Bewirb dich mit deinem bestehenden Mieterprofil ({name}).",
  "apply.propertyRented": "Diese Immobilie wurde bereits vermietet.",
  "apply.submitting": "Bewerbung wird gesendet...",
  "apply.submit": "Jetzt bewerben",
  "apply.alreadyApplied": "Du hast dich bereits beworben. Status:",
  "apply.chooseViewing": "Wähle einen Besichtigungstermin",
  "apply.bookViewing": "Diesen Termin buchen",
  "apply.booking": "Wird gebucht...",
  "apply.spotsLeft": "{count} Plätze frei",
  "apply.noOpenSlots": "Aktuell sind keine Besichtigungstermine verfügbar. Schau später wieder vorbei.",
  "apply.needsViewingFirst": "Buche zuerst eine Besichtigung, bevor du dich bewirbst.",
  "apply.goToBooking": "Besichtigungstermin finden",
  "apply.missingRequirements": "Vervollständige dein Profil, bevor du dich bewirbst:",
  "apply.completeProfile": "Profil vervollständigen",

  // src/app/requestdate/[propertyId]/RequestDatePageClient.tsx
  "requestDate.viewingBooked": "Du hast eine Besichtigung gebucht. Status:",

  // src/lib/applicationRequirements.ts
  "applyGate.photo": "Profilfoto",

  "viewingSlots.title": "Besichtigungstermine",
  "viewingSlots.date": "Datum",
  "viewingSlots.startTime": "Startzeit",
  "viewingSlots.endTime": "Endzeit",
  "viewingSlots.capacity": "Kapazität (max. Besucher)",
  "viewingSlots.addSlot": "Termin hinzufügen",
  "viewingSlots.adding": "Wird hinzugefügt...",
  "viewingSlots.remove": "Entfernen",
  "viewingSlots.removing": "Wird entfernt...",
  "viewingSlots.confirmRemoveMessage":
    "{count} Mieter haben diesen Termin gebucht - sie werden per E-Mail über die Absage informiert.",
  "viewingSlots.confirmRemoveButton": "Absagen & informieren",
  "viewingSlots.noSlots": "Noch keine Besichtigungstermine.",
  "viewingSlots.booked": "{booked}/{capacity} gebucht",

  "pipelineBoard.viewingTime": "Besichtigung:",
  "pipelineBoard.viewingCancelled": "Besichtigung abgesagt",

  "about.title": "Über uns",
  "about.p1":
    "Citrusgrass verbindet Vermieter, die eine Immobilie vermieten, mit Mietern, die eine suchen — durchsuche unsere Inserate direkt, oder bewirb dich über einen Link, der anderswo geteilt wurde, z. B. auf Flatfox oder ImmoScout.",
  "about.p2":
    "Durchsuche jede öffentlich gelistete Immobilie direkt auf Citrusgrass, oder bewirb dich direkt, wenn dir ein Vermieter einen privaten Link geteilt hat — so oder so bleiben deine Bewerbung und ihr Status an einem Ort.",
  "about.p3":
    "Sobald sich jemand beworben hat, können beide Seiten den Stand der Bewerbung verfolgen — von eingegangen über geprüft bis zur Entscheidung — auf einer gemeinsamen Statusübersicht.",

  "contact.title": "Kontakt",
  "contact.intro": "Fragen, Feedback oder funktioniert etwas nicht wie erwartet? Schreib uns an",

  "faq.title": "Häufig gestellte Fragen",
  "faq.q1": "Wie bewerbe ich mich für eine Immobilie?",
  "faq.a1":
    "Du brauchst einen direkten Bewerbungslink vom Vermieter, der die Immobilie inseriert. Öffne den Link, registriere dich oder melde dich an und reiche deine Bewerbung von dort aus ein.",
  "faq.q2": "Wie finde ich eine Immobilie, um mich zu bewerben?",
  "faq.a2":
    "Durchsuche öffentlich gelistete Immobilien direkt auf Citrusgrass, oder nutze einen direkten Bewerbungslink, den dir ein Vermieter anderswo geteilt hat (z. B. auf Flatfox oder ImmoScout) — beides funktioniert von dort an gleich.",
  "faq.q3": "Was passiert, nachdem ich mich beworben habe?",
  "faq.a3":
    "Der Vermieter sieht deine Bewerbung auf seiner Pipeline-Übersicht und bewegt sie durch die einzelnen Phasen, während er sie prüft. Du kannst denselben Status auf deiner eigenen Übersicht mitverfolgen.",
  "faq.q4": "Ich bin Vermieter — wie inseriere ich eine Immobilie?",
  "faq.a4":
    "Registriere dich als Vermieter, füge deine Immobilie über deine Übersicht hinzu und teile den generierten Bewerbungslink mit allen, die sich bewerben können sollen.",

  "settings.title": "Einstellungen",

  "changePassword.title": "Passwort ändern",
  "changePassword.googleAccount":
    "Du hast dich mit Google angemeldet, daher gibt es hier kein Passwort zu ändern.",
  "changePassword.currentPassword": "Aktuelles Passwort",
  "changePassword.newPassword": "Neues Passwort",
  "changePassword.confirmPassword": "Neues Passwort bestätigen",
  "changePassword.mismatchError": "Die neuen Passwörter stimmen nicht überein.",
  "changePassword.submit": "Passwort ändern",

  "deleteAccount.title": "Konto löschen",
  "deleteAccount.warningLandlord":
    "Dies löscht dein Konto, alle deine inserierten Immobilien und alle dafür eingereichten Bewerbungen dauerhaft.",
  "deleteAccount.warningTenant": "Dies löscht dein Konto und alle deine eingereichten Bewerbungen dauerhaft.",
  "deleteAccount.cannotBeUndone": "Dies kann nicht rückgängig gemacht werden.",
  "deleteAccount.typeToConfirm": "Gib DELETE ein, um zu bestätigen",
  "deleteAccount.confirmPassword": "Bestätige dein Passwort, um fortzufahren",
  "deleteAccount.enterPasswordError": "Gib dein Passwort ein, um zu bestätigen.",
  "deleteAccount.confirmGoogleIdentity": "Klicke erneut auf Löschen, um deine Identität mit Google zu bestätigen.",
  "deleteAccount.deleting": "Wird gelöscht...",
  "deleteAccount.submit": "Mein Konto endgültig löschen",

  "pipeline.viewingRequested": "Besichtigung angefragt",
  "pipeline.applicationReceived": "Bewerbung eingegangen",
  "pipeline.underReview": "In Prüfung",
  "pipeline.accepted": "Angenommen",
  "pipeline.declined": "Abgelehnt",
  "pipeline.applicationSent": "Bewerbung gesendet",

  "pipelineBoard.salary": "Gehalt:",
  "pipelineBoard.debtRegisterAvailable": "Betreibungsregisterauszug verfügbar",
  "pipelineBoard.idDocumentAvailable": "Kopie von Ausweis oder Aufenthaltsbewilligung verfügbar",
  "pipelineBoard.salaryStatementAvailable": "Lohnausweis verfügbar",

  "browse.title": "Immobilien durchsuchen",
  "browse.min": "Min.",
  "browse.max": "Max.",
  "browse.noResults": "Keine Inserate entsprechen deiner Suche.",
  "pipelineBoard.noApplicants": "Keine Bewerber.",

  "tenantPipelineBoard.nothingHere": "Nichts hier.",

  "footer.copyright": "© {year} Citrusgrass - Menschen mit einem Zuhause verbinden.",
  "footer.terms": "Nutzungsbedingungen",
  "footer.privacy": "Datenschutzerklärung",

  "terms.title": "Nutzungsbedingungen",
  "terms.updated": "Zuletzt aktualisiert: August 2026",
  "terms.intro":
    "Diese Nutzungsbedingungen regeln deinen Zugang zu und die Nutzung von Citrusgrass (die «Plattform»), einer Webanwendung, die Vermieter und Mieter für Mietbewerbungen in der Schweiz miteinander verbindet. Mit der Erstellung eines Kontos oder der sonstigen Nutzung der Plattform stimmst du diesen Bedingungen zu.",
  "terms.s1Title": "1. Was Citrusgrass ist",
  "terms.s1Body":
    "Citrusgrass ermöglicht es Vermietern, Mietobjekte zu inserieren, und Mietern, direkt über die Plattform danach zu suchen, sich zu bewerben und Besichtigungen zu buchen. Citrusgrass ist nicht Partei eines allfälligen Mietvertrags, der aus einer Bewerbung entsteht - wir stellen die Werkzeuge bereit, die Vermieter und Mieter zusammenbringen, aber der daraus entstehende Mietvertrag, seine Bedingungen und seine Erfüllung liegen ausschliesslich zwischen Vermieter und Mieter.",
  "terms.s2Title": "2. Konten",
  "terms.s2Body":
    "Für die meisten Funktionen der Plattform benötigst du ein Konto. Du verpflichtest dich, wahrheitsgetreue Angaben zu machen, deine Zugangsdaten sicher aufzubewahren und uns zu informieren, falls du einen unbefugten Zugriff auf dein Konto vermutest. Du bist für sämtliche Aktivitäten unter deinem Konto verantwortlich.",
  "terms.s3Title": "3. Verantwortung der Vermieter",
  "terms.s3Body":
    "Wenn du eine Immobilie inserierst, bist du für die Richtigkeit des Inserats (Adresse, Miete, Verfügbarkeit und weitere Angaben) sowie für die Einhaltung des anwendbaren schweizerischen Mietrechts verantwortlich, einschliesslich der Art und Weise, wie du Mieter prüfst und auswählst. Citrusgrass prüft Inserate nicht in deinem Auftrag.",
  "terms.s4Title": "4. Verantwortung der Mieter",
  "terms.s4Body":
    "Wenn du dich auf eine Immobilie bewirbst, bist du für die Richtigkeit der Angaben und Dokumente in deinem Profil und deiner Bewerbung verantwortlich, einschliesslich eines allfällig hochgeladenen Betreibungsregisterauszugs, einer Kopie deines Ausweises oder deiner Aufenthaltsbewilligung oder eines Lohnausweises. Lade nur Dokumente hoch, zu deren Weitergabe du berechtigt bist.",
  "terms.s5Title": "5. Keine Garantie & Sorgfaltspflicht",
  "terms.s5Body":
    "Citrusgrass garantiert nicht, dass eine Bewerbung zu einem Mietvertrag führt, prüft die Identität, Bonität oder Vertrauenswürdigkeit von Vermietern oder Mietern nicht über die von ihnen gemachten Angaben hinaus und vermittelt nicht bei Streitigkeiten zwischen Vermietern und Mietern. Du bist für deine eigene Sorgfaltsprüfung verantwortlich, bevor du mit einem anderen Nutzer eine Vereinbarung eingehst.",
  "terms.s6Title": "6. Haftungsbeschränkung",
  "terms.s6Body":
    "Soweit nach schweizerischem Recht zulässig, wird Citrusgrass «wie besehen» bereitgestellt, und wir haften nicht für Streitigkeiten, Verluste oder Schäden, die aus Interaktionen oder Vereinbarungen zwischen Vermietern und Mietern oder aus dem Vertrauen auf von anderen Nutzern gemachte Angaben entstehen.",
  "terms.s7Title": "7. Kontobeendigung",
  "terms.s7Body":
    "Du kannst dein Konto jederzeit in den Einstellungen löschen; dabei werden dein Konto und die zum jeweiligen Zeitpunkt in der Löschwarnung genannten Daten dauerhaft entfernt. Wir können Konten sperren oder löschen, die die Plattform missbräuchlich nutzen, zum Beispiel durch betrügerische Inserate oder Dokumente.",
  "terms.s8Title": "8. Änderungen dieser Bedingungen",
  "terms.s8Body":
    "Wir können diese Bedingungen von Zeit zu Zeit aktualisieren. Bei einer Änderung passen wir das Datum oben auf dieser Seite an; die weitere Nutzung der Plattform nach einer Änderung gilt als Zustimmung zu den aktualisierten Bedingungen.",
  "terms.s9Title": "9. Anwendbares Recht & Kontakt",
  "terms.s9Body":
    "Diese Bedingungen unterstehen schweizerischem Recht. Citrusgrass wird derzeit von Janik Baumer als nicht eingetragenes Projekt betrieben, noch keine registrierte Firma. Fragen zu diesen Bedingungen können an info@citrusgrass.com gerichtet werden.",

  "privacy.title": "Datenschutzerklärung",
  "privacy.updated": "Zuletzt aktualisiert: August 2026",
  "privacy.intro":
    "Diese Datenschutzerklärung erläutert, welche Personendaten Citrusgrass erhebt, wozu und wie sie geschützt werden, im Einklang mit dem schweizerischen Bundesgesetz über den Datenschutz (DSG).",
  "privacy.s1Title": "1. Verantwortliche Stelle",
  "privacy.s1Body":
    "Citrusgrass wird derzeit von Janik Baumer als nicht eingetragenes Projekt betrieben - Citrusgrass ist noch keine registrierte Firma. Für Fragen oder Anliegen zum Datenschutz wende dich an info@citrusgrass.com.",
  "privacy.s2Title": "2. Welche Daten wir erheben",
  "privacy.s2Body":
    "Kontodaten: Name, E-Mail-Adresse und Telefonnummer. Profildaten: bei Vermietern, ob du privater Vermieter oder eine Firma bist; bei Mietern Berufsbezeichnung, Gehaltsbereich, ein kurzer «Über mich»-Text und ein optionales Profilfoto. Bewerbungsdaten: Wenn du dich auf eine Immobilie bewirbst, wird eine Momentaufnahme deines Profils an diese Bewerbung angehängt. Dokumente (nur Mieter, optional): ein Betreibungsregisterauszug, eine Kopie deines Ausweises oder deiner Aufenthaltsbewilligung und/oder ein Lohnausweis, sofern du diese hochlädst. Immobiliendaten: bei Vermietern die Angaben zu jeder von dir inserierten Immobilie.",
  "privacy.s3Title": "3. Wie wir deine Daten verwenden",
  "privacy.s3Body":
    "Wir verwenden deine Daten, um die Plattform zu betreiben: um Vermietern die Bewerbung eines Mieters anzuzeigen, um Mietern das Inserat eines Vermieters anzuzeigen, wenn sie es durchsuchen oder einen Bewerbungslink erhalten, und um das Konto- und Anmeldesystem zu betreiben. Wir verwenden deine Daten nicht für Werbung und verkaufen sie nicht.",
  "privacy.s4Title": "4. Schutz sensibler Dokumente",
  "privacy.s4Body":
    "Der Betreibungsregisterauszug, die Ausweiskopie und der Lohnausweis sind die sensibelsten Dokumente, die du auf Citrusgrass teilen kannst, weshalb sie besonders geschützt sind: Nur du selbst kannst die von dir hochgeladenen Dateien einsehen. Ein Vermieter, der deine Bewerbung prüft, sieht für jedes Dokument lediglich, ob es vorhanden ist - nie die Datei selbst. Dein Profilfoto ist die einzige Ausnahme, da es dazu bestimmt ist, gesehen zu werden: Es ist für jeden anderen angemeldeten Nutzer sichtbar, wie auf jeder profilbasierten Plattform.",
  "privacy.s5Title": "5. Hosting & Auftragsverarbeiter",
  "privacy.s5Body":
    "Citrusgrass basiert auf Firebase (Google), das Kontoanmeldung, unsere Datenbank und Dateispeicherung bereitstellt. Google fungiert für diese Infrastruktur als unser Auftragsverarbeiter. Wir setzen keine weiteren Drittanbieter zur Verarbeitung deiner Personendaten ein.",
  "privacy.s6Title": "6. Cookies & lokaler Speicher",
  "privacy.s6Body":
    "Citrusgrass verwendet keine Werbe- oder Tracking-Cookies. Der lokale Speicher deines Browsers wird verwendet, um deine Sprachpräferenz (Deutsch/Englisch) zu merken, und Firebase Authentication verwaltet deine Anmeldesitzung, damit du zwischen Besuchen angemeldet bleibst.",
  "privacy.s7Title": "7. Aufbewahrung & Löschung",
  "privacy.s7Body":
    "Wir bewahren deine Daten auf, solange dein Konto aktiv ist. Du kannst dein Konto und deine Daten jederzeit in den Kontoeinstellungen dauerhaft löschen - bei Vermietern werden dabei auch alle von dir inserierten Immobilien und alle dafür eingereichten Bewerbungen entfernt; bei Mietern werden dabei auch alle von dir eingereichten Bewerbungen entfernt.",
  "privacy.s8Title": "8. Deine Rechte",
  "privacy.s8Body":
    "Gemäss DSG kannst du jederzeit Auskunft, Berichtigung oder Löschung deiner Personendaten verlangen. Vieles davon kannst du bereits selbst direkt in deinem Profil und deinen Kontoeinstellungen erledigen; für alles Weitere wende dich an info@citrusgrass.com.",
  "privacy.s9Title": "9. Änderungen dieser Erklärung",
  "privacy.s9Body": "Wir können diese Erklärung von Zeit zu Zeit aktualisieren. Bei einer Änderung passen wir das Datum oben auf dieser Seite an.",
  "privacy.s10Title": "10. Kontakt",
  "privacy.s10Body": "Fragen zu dieser Erklärung oder zu deinen Daten kannst du an info@citrusgrass.com richten.",
};

export default de;
