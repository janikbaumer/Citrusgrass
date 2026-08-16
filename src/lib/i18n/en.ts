// English translation dictionary. `de.ts` is type-checked against the keys
// exported here (via TranslationKey), so a missing/extra key in either file
// is a compile error rather than a silent runtime gap.
const en = {
  // Shared across multiple pages.
  "common.loading": "Loading...",
  "common.somethingWrong": "Something went wrong.",
  "common.save": "Save",
  "common.saving": "Saving...",
  "common.saved": "Saved.",
  "common.propertyNotFound": "Property not found.",
  "common.notYourProperty": "This isn't your property.",
  "common.listingUnavailable": "This listing was removed by the landlord",
  "common.logIn": "Log in",
  "common.welcome": "Welcome,",
  "common.menu": "Menu",
  "common.cancel": "Cancel",
  "common.readMore": "Read more",

  // Shared form field labels (register, landlord profile, tenant profile).
  "field.firstName": "First name",
  "field.lastName": "Last name",
  "field.email": "Email",
  "field.phone": "Phone",
  "field.password": "Password",

  // Shared property form fields (add + edit property).
  "property.street": "Street (+ house number)",
  "property.zip": "PLZ (zip code)",
  "property.city": "City",
  "property.rooms": "Rooms",
  "property.size": "Size (m²)",
  "property.rent": "Rent (CHF/month)",
  "property.additionalCosts": "Additional costs (Nebenkosten, CHF/month)",
  "property.availableFrom": "Available from",
  "property.description": "Description",
  "property.optional": "(optional)",
  "property.publiclyListed": "Publicly listed",
  "property.publiclyListedHelp":
    "Show this property in public search results on Citrusgrass. Turn off to keep it invite-only, reachable only via a direct apply link.",
  "property.status": "Status",
  "property.statusActive": "Active",
  "property.statusRented": "Rented",

  // The word for each role, used to build sentences like "Create your {role} account".
  "roles.landlord": "landlord",
  "roles.tenant": "tenant",

  // src/components/ProfileHeader.tsx
  "profile.changePhoto": "Change photo",
  "profile.removePhoto": "Remove photo",
  "profile.completion": "{percent}% complete",
  "profile.photoTooLarge": "Image must be smaller than 5 MB.",
  "profile.photoInvalidType": "Please choose an image file.",
  "profile.documentTooLarge": "File must be smaller than 10 MB.",
  "profile.documentInvalidType": "Please choose a PDF or image file.",

  // src/components/PublicHeader.tsx
  "publicHeader.brand": "Citrusgrass",
  "publicHeader.browse": "Browse",
  "publicHeader.about": "About us",
  "publicHeader.faq": "FAQ",
  "publicHeader.contact": "Contact",

  // src/components/RoleNav.tsx
  "roleNav.dashboard": "Dashboard",
  "roleNav.profile": "Profile",
  "roleNav.applications": "Applications",
  "roleNav.properties": "Properties",
  "roleNav.settings": "Settings",
  "roleNav.signOut": "Sign out",
  "roleNav.accountMenu": "Account menu",

  // Language switcher (PublicHeader + RoleNav).
  "languageSwitcher.english": "Switch to English",
  "languageSwitcher.german": "Switch to German",

  // src/app/page.tsx
  "home.title": "Welcome to Citrusgrass",
  "home.valueProp":
    "The fully automated way to manage rental applications - for landlords and tenants alike.",
  "home.subtitle": "To get started, tell us who you are.",
  "home.landlordCardTitle": "I'm a Landlord",
  "home.landlordCardSubtitle": "List and manage your property",
  "home.tenantCardTitle": "I'm a Tenant",
  "home.tenantCardSubtitle": "Find a place to call home",
  "home.haveAccount": "Already have an account?",

  // src/app/page.tsx - landing page sections below the hero
  "landing.benefitsTitle": "Why Citrusgrass",
  "landing.benefit1Title": "Search or get invited - your choice",
  "landing.benefit1Description":
    "Browse every publicly listed property right on Citrusgrass, or apply directly through a private link a landlord shared with you elsewhere.",
  "landing.benefit2Title": "Apply in one click",
  "landing.benefit2Description":
    "Tenants apply using their saved profile - no forms to refill for every listing.",
  "landing.benefit3Title": "Track every application",
  "landing.benefit3Description":
    "Both sides follow the same status board, from received to accepted.",
  "landing.howItWorksTitle": "How it works",
  "landing.landlordStepsTitle": "For landlords",
  "landing.landlordStep1": "Add your property, then list it publicly or keep it invite-only with a private apply link.",
  "landing.landlordStep2": "Optionally publish viewing time slots tenants can book straight from the listing.",
  "landing.landlordStep3": "Review applicants and track them on your pipeline board.",
  "landing.tenantStepsTitle": "For tenants",
  "landing.tenantStep1": "Browse public listings on Citrusgrass, or open a private apply link a landlord shared with you.",
  "landing.tenantStep2": "Apply using your saved profile and book a viewing slot, if one's offered - no repeated forms.",
  "landing.tenantStep3": "Track exactly where your application stands.",
  "landing.getInTouch": "Get in touch",
  "landing.partnersTitle": "Landlords on Citrusgrass",
  "landing.partnersSubtitle":
    "We're just getting started - landlord partners will be featured here soon.",

  // src/app/login/page.tsx
  "login.title": "Log in",
  "login.googleSignIn": "Sign in with Google",
  "login.or": "or",
  "login.submitting": "Logging in...",
  "login.noAccount": "Don't have an account?",
  "login.signUp": "Sign up",
  "login.forgotPassword": "Forgot password?",
  "login.enterEmailFirst": "Enter your email above first.",
  "login.resetEmailSent": "Password reset email sent - please check your inbox, including your spam folder.",

  // src/app/register/page.tsx
  "register.whichAreYou": "Which are you?",
  "register.pickRoleFirst": "Pick a role first so we can set up your account correctly.",
  "register.chooseRole": "Choose landlord or tenant",
  "register.title": "Create your {role} account",
  "register.notRole": "Not a {role}?",
  "register.switch": "Switch",
  "register.googleSignUp": "Sign up with Google",
  "register.submitting": "Creating account...",
  "register.submit": "Create account",
  "register.haveAccount": "Already have an account?",

  // src/app/onboarding/page.tsx
  "onboarding.title": "One more step",
  "onboarding.subtitle": "Are you here as a landlord or a tenant?",
  "onboarding.landlord": "I'm a Landlord",
  "onboarding.tenant": "I'm a Tenant",

  // src/app/landlord/dashboard/page.tsx
  "landlordDashboard.subtitle": "Your landlord dashboard.",
  "landlordDashboard.moreComing": "More coming soon.",

  // src/app/landlord/profile/page.tsx
  "landlordProfile.landlordType": "Landlord type",
  "landlordProfile.private": "Private",
  "landlordProfile.company": "Company",

  // src/app/landlord/properties/page.tsx
  "landlordProperties.title": "Your Properties",
  "landlordProperties.addProperty": "Add property",
  "landlordProperties.empty": "You haven't added a property yet.",
  "landlordProperties.addFirstOne": "Add your first one",
  "landlordProperties.inviteOnly": "Invite-only",

  // src/app/landlord/properties/new/page.tsx
  "landlordPropertiesNew.title": "Add a property",
  "landlordPropertiesNew.submitting": "Adding...",
  "landlordPropertiesNew.submit": "Add property",

  // src/app/landlord/properties/[id]/edit/EditPropertyClient.tsx
  "landlordPropertyEdit.title": "Edit property",
  "landlordPropertyEdit.submit": "Save changes",

  // src/app/landlord/properties/[id]/PropertyPipelineClient.tsx
  "landlordPropertyDetail.linkCopied": "Link copied!",
  "landlordPropertyDetail.copyApplyLink": "Copy apply link",
  "landlordPropertyDetail.copyRequestDateLink": "Copy viewing link",
  "landlordPropertyDetail.edit": "Edit",
  "landlordPropertyDetail.deleting": "Deleting...",
  "landlordPropertyDetail.delete": "Delete",
  "landlordPropertyDetail.confirmAccept":
    "Accepting this applicant will automatically decline every other applicant for this property. Continue?",
  "landlordPropertyDetail.confirmDelete":
    "Delete this property? Its apply link will stop working. Existing applications aren't deleted, but they'll no longer show a matching listing. This can't be undone.",
  "landlordPropertyDetail.confirmAcceptButton": "Accept applicant",

  // src/app/tenant/dashboard/page.tsx
  "tenantDashboard.subtitle": "Here's where your applications stand.",

  // Shared between tenant dashboard + tenant listings (identical empty state).
  "applications.empty":
    "You haven't applied to anything yet. Applications you submit via a landlord's apply link will show up here.",

  // src/app/tenant/profile/page.tsx
  "tenantProfile.personalInfoTitle": "Personal information",
  "tenantProfile.aboutMeTitle": "About me",
  "tenantProfile.documentsTitle": "Relevant documents",
  "tenantProfile.salaryRange": "Salary range",
  "tenantProfile.selectRange": "Select a range",
  "tenantProfile.about": "About you",
  "tenantProfile.jobTitle": "Job title",
  "tenantProfile.debtRegisterLabel": "Debt-enforcement register extract",
  "tenantProfile.idDocumentLabel": "Copy of ID/residence permit",
  "tenantProfile.salaryStatementLabel": "Salary statement",
  "tenantProfile.uploadDocument": "Upload document",
  "tenantProfile.replaceDocument": "Replace",
  "tenantProfile.removeDocument": "Remove",

  // Salary range option labels. The stored Firestore *value* stays the
  // original English string for backwards compatibility with existing
  // tenant profiles — only the displayed label is translated.
  "salaryRange.under30k": "Under $30,000",
  "salaryRange.30to50k": "$30,000 - $50,000",
  "salaryRange.50to75k": "$50,000 - $75,000",
  "salaryRange.75to100k": "$75,000 - $100,000",
  "salaryRange.100to150k": "$100,000 - $150,000",
  "salaryRange.over150k": "$150,000+",
  "salaryRange.preferNotToSay": "Prefer not to say",

  // src/app/tenant/listings/page.tsx
  "tenantListings.title": "Your Applications",
  "tenantListings.status": "Status:",

  // src/app/apply/[propertyId]/ApplyPageClient.tsx
  "apply.notFound": "This listing wasn't found.",
  "apply.logInPrompt": "Log in or create a tenant account to apply.",
  "apply.signUpAsTenant": "Sign up as a tenant",
  "apply.finishSetup": "Finish setting up your account to apply.",
  "apply.continue": "Continue",
  "apply.wrongRole": "You're signed in as a landlord. Log in with a tenant account to apply.",
  "apply.logOut": "Log out",
  "apply.checkingStatus": "Checking your application status...",
  "apply.applyUsingProfile": "Apply using your existing tenant profile ({name}).",
  "apply.propertyRented": "This property has already been rented.",
  "apply.submitting": "Applying...",
  "apply.submit": "Apply now",
  "apply.alreadyApplied": "You already applied. Status:",
  "apply.chooseViewing": "Choose a viewing time",
  "apply.bookViewing": "Book this viewing",
  "apply.booking": "Booking...",
  "apply.spotsLeft": "{count} spots left",
  "apply.noOpenSlots": "There are no open viewing times right now. Check back later.",
  "apply.needsViewingFirst": "Book a viewing before you can apply.",
  "apply.goToBooking": "Find a viewing time",
  "apply.missingRequirements": "Complete your profile before applying:",
  "apply.completeProfile": "Complete your profile",

  // src/app/requestdate/[propertyId]/RequestDatePageClient.tsx
  "requestDate.viewingBooked": "You've booked a viewing. Status:",

  // src/lib/applicationRequirements.ts
  "applyGate.photo": "Profile photo",

  // src/app/landlord/properties/[id]/PropertyPipelineClient.tsx (viewing slots)
  "viewingSlots.title": "Viewing slots",
  "viewingSlots.date": "Date",
  "viewingSlots.startTime": "Start time",
  "viewingSlots.endTime": "End time",
  "viewingSlots.capacity": "Capacity (max. visitors)",
  "viewingSlots.addSlot": "Add slot",
  "viewingSlots.adding": "Adding...",
  "viewingSlots.remove": "Remove",
  "viewingSlots.removing": "Removing...",
  "viewingSlots.confirmRemoveMessage":
    "{count} tenant(s) have booked this slot - they'll be notified by email that it's cancelled.",
  "viewingSlots.confirmRemoveButton": "Cancel viewing & notify",
  "viewingSlots.noSlots": "No viewing slots yet.",
  "viewingSlots.booked": "{booked}/{capacity} booked",

  // src/components/PipelineBoard.tsx + TenantPipelineBoard.tsx
  "pipelineBoard.viewingTime": "Viewing:",
  "pipelineBoard.viewingCancelled": "Viewing cancelled",

  // src/app/about/page.tsx
  "about.title": "About us",
  "about.p1":
    "Citrusgrass connects landlords renting out a property with tenants looking for one — search our listings directly, or apply through a link shared elsewhere, like Flatfox or ImmoScout.",
  "about.p2":
    "Browse and search every publicly listed property right on Citrusgrass, or apply directly if a landlord has shared a private link with you — either way, your application and its status live in one place.",
  "about.p3":
    "Once someone applies, both sides can track where that application stands — from received, to reviewed, to a decision — on a shared status board.",

  // src/app/contact/page.tsx
  "contact.title": "Contact",
  "contact.intro": "Questions, feedback, or something not working as expected? Reach out at",

  // src/app/faq/page.tsx
  "faq.title": "Frequently asked questions",
  "faq.q1": "How do I apply for a property?",
  "faq.a1":
    "You need a direct apply link from the landlord listing it. Open that link, sign up or log in, and submit your application from there.",
  "faq.q2": "How do I find a property to apply for?",
  "faq.a2":
    "Search and browse publicly listed properties right on Citrusgrass, or use a direct apply link a landlord shared with you elsewhere (e.g. on Flatfox or ImmoScout) — both work the same way from there.",
  "faq.q3": "What happens after I apply?",
  "faq.a3":
    "The landlord sees your application on their pipeline board and moves it through stages as they review it. You can follow the same status from your own dashboard.",
  "faq.q4": "I'm a landlord — how do I list a property?",
  "faq.a4":
    "Sign up as a landlord, add your property from your dashboard, and share the apply link it generates with whoever you want to be able to apply.",

  // src/app/landlord/settings/page.tsx + src/app/tenant/settings/page.tsx
  "settings.title": "Settings",

  // src/components/ChangePasswordSection.tsx
  "changePassword.title": "Change password",
  "changePassword.googleAccount": "You signed in with Google, so there's no password to change here.",
  "changePassword.currentPassword": "Current password",
  "changePassword.newPassword": "New password",
  "changePassword.confirmPassword": "Confirm new password",
  "changePassword.mismatchError": "New passwords don't match.",
  "changePassword.submit": "Change password",

  // src/components/DeleteAccountSection.tsx
  "deleteAccount.title": "Delete account",
  "deleteAccount.warningLandlord":
    "This permanently deletes your account, every property you've listed, and every application submitted to them.",
  "deleteAccount.warningTenant":
    "This permanently deletes your account and every application you've submitted.",
  "deleteAccount.cannotBeUndone": "This can't be undone.",
  "deleteAccount.typeToConfirm": "Type DELETE to confirm",
  "deleteAccount.confirmPassword": "Confirm your password to continue",
  "deleteAccount.enterPasswordError": "Enter your password to confirm.",
  "deleteAccount.confirmGoogleIdentity": "Click delete again to confirm your identity with Google.",
  "deleteAccount.deleting": "Deleting...",
  "deleteAccount.submit": "Delete my account permanently",

  // Pipeline status labels, shown to landlords.
  "pipeline.viewingRequested": "Viewing requested",
  "pipeline.applicationReceived": "Application received",
  "pipeline.underReview": "Under review",
  "pipeline.accepted": "Accepted",
  "pipeline.declined": "Declined",
  // Tenant-facing override for the same "application_received" status.
  "pipeline.applicationSent": "Application sent",

  // src/components/PipelineBoard.tsx (landlord-facing)
  "pipelineBoard.salary": "Salary:",
  "pipelineBoard.debtRegisterAvailable": "Debt-enforcement register extract available",
  "pipelineBoard.idDocumentAvailable": "Copy of ID/residence permit available",
  "pipelineBoard.salaryStatementAvailable": "Salary statement available",

  // src/app/browse/page.tsx
  "browse.title": "Browse listings",
  "browse.min": "Min",
  "browse.max": "Max",
  "browse.noResults": "No listings match your search.",
  "pipelineBoard.noApplicants": "No applicants.",

  // src/components/TenantPipelineBoard.tsx
  "tenantPipelineBoard.nothingHere": "Nothing here.",

  // src/components/Footer.tsx
  "footer.copyright": "© {year} Citrusgrass - Connecting people to homes.",
  "footer.terms": "Terms of Use",
  "footer.privacy": "Privacy Policy",

  // src/app/terms/page.tsx
  "terms.title": "Terms of Use",
  "terms.updated": "Last updated: August 2026",
  "terms.intro":
    "These Terms of Use govern your access to and use of Citrusgrass (the \"Platform\"), a web application that connects landlords and tenants for residential rental applications in Switzerland. By creating an account or otherwise using the Platform, you agree to these terms.",
  "terms.s1Title": "1. What Citrusgrass Is",
  "terms.s1Body":
    "Citrusgrass lets landlords list rental properties and lets tenants search, apply, and book viewings for those properties directly through the Platform. Citrusgrass is not a party to any tenancy agreement that may result from an application - we provide the tools that connect landlords and tenants, but the resulting lease, its terms, and its performance are exclusively between the landlord and the tenant.",
  "terms.s2Title": "2. Accounts",
  "terms.s2Body":
    "You need an account to use most of the Platform's features. You agree to provide accurate information, keep your login credentials secure, and notify us if you suspect unauthorized access to your account. You're responsible for all activity under your account.",
  "terms.s3Title": "3. Landlord Responsibilities",
  "terms.s3Body":
    "If you list a property, you're responsible for the accuracy of the listing (address, rent, availability, and any other details) and for complying with applicable Swiss tenancy law, including how you screen and select tenants. Citrusgrass does not verify listings on your behalf.",
  "terms.s4Title": "4. Tenant Responsibilities",
  "terms.s4Body":
    "If you apply to a property, you're responsible for the accuracy of the information and documents in your profile and application, including any debt-enforcement register extract, ID/residence permit copy, or salary statement you choose to upload. Only upload documents you're authorized to share.",
  "terms.s5Title": "5. No Guarantee & Due Diligence",
  "terms.s5Body":
    "Citrusgrass does not guarantee that any application will result in a lease, verify the identity, creditworthiness, or trustworthiness of any landlord or tenant beyond what they submit, or mediate disputes between landlords and tenants. You're responsible for your own due diligence before entering into any agreement with another user.",
  "terms.s6Title": "6. Limitation of Liability",
  "terms.s6Body":
    "To the extent permitted by Swiss law, Citrusgrass is provided \"as is,\" and we're not liable for any dispute, loss, or damage arising from interactions or agreements between landlords and tenants, or from reliance on information submitted by other users.",
  "terms.s7Title": "7. Account Termination",
  "terms.s7Body":
    "You can delete your account at any time from your settings, which permanently removes your account and the data described in the deletion warning shown at that time. We may suspend or terminate accounts that misuse the Platform, for example by submitting fraudulent listings or documents.",
  "terms.s8Title": "8. Changes to These Terms",
  "terms.s8Body":
    "We may update these terms from time to time. We'll update the date at the top of this page when we do; continued use of the Platform after a change means you accept the updated terms.",
  "terms.s9Title": "9. Governing Law & Contact",
  "terms.s9Body":
    "These terms are governed by Swiss law. Citrusgrass is currently operated by Janik Baumer as an unincorporated project, not yet a registered company. Questions about these terms can be sent to info@citrusgrass.com.",

  // src/app/privacy/page.tsx
  "privacy.title": "Privacy Policy",
  "privacy.updated": "Last updated: August 2026",
  "privacy.intro":
    "This Privacy Policy explains what personal data Citrusgrass collects, why, and how it's protected, in accordance with the Swiss Federal Act on Data Protection (FADP).",
  "privacy.s1Title": "1. Who Is Responsible",
  "privacy.s1Body":
    "Citrusgrass is currently operated by Janik Baumer as an unincorporated project - Citrusgrass is not yet a registered company. For any data protection question or request, contact info@citrusgrass.com.",
  "privacy.s2Title": "2. What Data We Collect",
  "privacy.s2Body":
    "Account data: name, email address, and phone number. Profile data: for landlords, whether you're a private landlord or a company; for tenants, job title, salary range, a short \"about\" text, and an optional profile photo. Application data: when you apply to a property, a snapshot of your profile is attached to that application. Documents (tenants only, optional): a debt-enforcement register extract, a copy of your ID or residence permit, and/or a salary statement, if you choose to upload them. Property data: for landlords, the details of any property you list.",
  "privacy.s3Title": "3. How We Use Your Data",
  "privacy.s3Body":
    "We use your data to operate the Platform: to show landlords a tenant's application when they apply, to show tenants a landlord's listing when they browse or receive an apply link, and to run the account and login system. We don't use your data for advertising, and we don't sell it.",
  "privacy.s4Title": "4. How Sensitive Documents Are Protected",
  "privacy.s4Body":
    "The debt-enforcement register extract, ID/residence permit copy, and salary statement are the most sensitive documents you can share on Citrusgrass, so they're deliberately locked down: only you can ever read the files you upload. A landlord reviewing your application only ever sees a yes/no indicator for whether each document was provided - never the file itself. Your profile photo is the one exception, since it's meant to be seen: it's visible to any other signed-in user, the same as on any profile-based platform.",
  "privacy.s5Title": "5. Hosting & Sub-Processors",
  "privacy.s5Body":
    "Citrusgrass is built on Firebase (Google), which provides account login, our database, and file storage. Google acts as our data sub-processor for this infrastructure. We don't use any other third-party service to process your personal data.",
  "privacy.s6Title": "6. Cookies & Local Storage",
  "privacy.s6Body":
    "Citrusgrass doesn't use advertising or tracking cookies. Your browser's local storage is used to remember your language preference (English/German), and Firebase Authentication manages your login session so you stay signed in between visits.",
  "privacy.s7Title": "7. Data Retention & Deletion",
  "privacy.s7Body":
    "We keep your data for as long as your account is active. You can permanently delete your account and its data at any time from your account settings - for landlords, this also removes every property you've listed and every application submitted to them; for tenants, this also removes every application you've submitted.",
  "privacy.s8Title": "8. Your Rights",
  "privacy.s8Body":
    "Under the FADP, you can request access to, correction of, or deletion of your personal data at any time. Most of this you can already do yourself directly in your profile and account settings; for anything else, contact info@citrusgrass.com.",
  "privacy.s9Title": "9. Changes to This Policy",
  "privacy.s9Body": "We may update this policy from time to time. We'll update the date at the top of this page when we do.",
  "privacy.s10Title": "10. Contact",
  "privacy.s10Body": "Questions about this policy or your data can be sent to info@citrusgrass.com.",
} as const;

export type TranslationKey = keyof typeof en;

export default en;
