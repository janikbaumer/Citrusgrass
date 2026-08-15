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
  "common.listingUnavailable": "This listing was removed by the homeowner",
  "common.logIn": "Log in",
  "common.welcome": "Welcome,",
  "common.menu": "Menu",
  "common.cancel": "Cancel",
  "common.readMore": "Read more",

  // Shared form field labels (register, homeowner profile, renter profile).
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
  "roles.homeowner": "homeowner",
  "roles.renter": "renter",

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
    "The fully automated way to manage rental applications - for homeowners and renters alike.",
  "home.subtitle": "To get started, tell us who you are.",
  "home.homeownerCardTitle": "I'm a Homeowner",
  "home.homeownerCardSubtitle": "List and manage your property",
  "home.renterCardTitle": "I'm a Renter",
  "home.renterCardSubtitle": "Find a place to call home",
  "home.haveAccount": "Already have an account?",

  // src/app/page.tsx - landing page sections below the hero
  "landing.benefitsTitle": "Why Citrusgrass",
  "landing.benefit1Title": "Search or get invited - your choice",
  "landing.benefit1Description":
    "Browse every publicly listed property right on Citrusgrass, or apply directly through a private link a homeowner shared with you elsewhere.",
  "landing.benefit2Title": "Apply in one click",
  "landing.benefit2Description":
    "Renters apply using their saved profile - no forms to refill for every listing.",
  "landing.benefit3Title": "Track every application",
  "landing.benefit3Description":
    "Both sides follow the same status board, from received to accepted.",
  "landing.howItWorksTitle": "How it works",
  "landing.homeownerStepsTitle": "For homeowners",
  "landing.homeownerStep1": "Add your property, then list it publicly or keep it invite-only with a private apply link.",
  "landing.homeownerStep2": "Optionally publish viewing time slots renters can book straight from the listing.",
  "landing.homeownerStep3": "Review applicants and track them on your pipeline board.",
  "landing.renterStepsTitle": "For renters",
  "landing.renterStep1": "Browse public listings on Citrusgrass, or open a private apply link a homeowner shared with you.",
  "landing.renterStep2": "Apply using your saved profile and book a viewing slot, if one's offered - no repeated forms.",
  "landing.renterStep3": "Track exactly where your application stands.",
  "landing.getInTouch": "Get in touch",
  "landing.partnersTitle": "Homeowners on Citrusgrass",
  "landing.partnersSubtitle":
    "We're just getting started - homeowner partners will be featured here soon.",

  // src/app/login/page.tsx
  "login.title": "Log in",
  "login.googleSignIn": "Sign in with Google",
  "login.or": "or",
  "login.submitting": "Logging in...",
  "login.noAccount": "Don't have an account?",
  "login.signUp": "Sign up",
  "login.forgotPassword": "Forgot password?",
  "login.enterEmailFirst": "Enter your email above first.",
  "login.resetEmailSent": "Password reset email sent - check your inbox.",

  // src/app/register/page.tsx
  "register.whichAreYou": "Which are you?",
  "register.pickRoleFirst": "Pick a role first so we can set up your account correctly.",
  "register.chooseRole": "Choose homeowner or renter",
  "register.title": "Create your {role} account",
  "register.notRole": "Not a {role}?",
  "register.switch": "Switch",
  "register.googleSignUp": "Sign up with Google",
  "register.submitting": "Creating account...",
  "register.submit": "Create account",
  "register.haveAccount": "Already have an account?",

  // src/app/onboarding/page.tsx
  "onboarding.title": "One more step",
  "onboarding.subtitle": "Are you here as a homeowner or a renter?",
  "onboarding.homeowner": "I'm a Homeowner",
  "onboarding.renter": "I'm a Renter",

  // src/app/homeowner/dashboard/page.tsx
  "homeownerDashboard.subtitle": "Your homeowner dashboard.",
  "homeownerDashboard.moreComing": "More coming soon.",

  // src/app/homeowner/profile/page.tsx
  "homeownerProfile.landlordType": "Landlord type",
  "homeownerProfile.private": "Private",
  "homeownerProfile.company": "Company",

  // src/app/homeowner/properties/page.tsx
  "homeownerProperties.title": "Your Properties",
  "homeownerProperties.addProperty": "Add property",
  "homeownerProperties.empty": "You haven't added a property yet.",
  "homeownerProperties.addFirstOne": "Add your first one",
  "homeownerProperties.inviteOnly": "Invite-only",

  // src/app/homeowner/properties/new/page.tsx
  "homeownerPropertiesNew.title": "Add a property",
  "homeownerPropertiesNew.submitting": "Adding...",
  "homeownerPropertiesNew.submit": "Add property",

  // src/app/homeowner/properties/[id]/edit/EditPropertyClient.tsx
  "homeownerPropertyEdit.title": "Edit property",
  "homeownerPropertyEdit.submit": "Save changes",

  // src/app/homeowner/properties/[id]/PropertyPipelineClient.tsx
  "homeownerPropertyDetail.linkCopied": "Link copied!",
  "homeownerPropertyDetail.copyApplyLink": "Copy apply link",
  "homeownerPropertyDetail.edit": "Edit",
  "homeownerPropertyDetail.deleting": "Deleting...",
  "homeownerPropertyDetail.delete": "Delete",
  "homeownerPropertyDetail.confirmAccept":
    "Accepting this applicant will automatically decline every other applicant for this property. Continue?",
  "homeownerPropertyDetail.confirmDelete":
    "Delete this property? Its apply link will stop working. Existing applications aren't deleted, but they'll no longer show a matching listing. This can't be undone.",
  "homeownerPropertyDetail.confirmAcceptButton": "Accept applicant",

  // src/app/renter/dashboard/page.tsx
  "renterDashboard.subtitle": "Here's where your applications stand.",

  // Shared between renter dashboard + renter listings (identical empty state).
  "applications.empty":
    "You haven't applied to anything yet. Applications you submit via a landlord's apply link will show up here.",

  // src/app/renter/profile/page.tsx
  "renterProfile.personalInfoTitle": "Personal information",
  "renterProfile.aboutMeTitle": "About me",
  "renterProfile.documentsTitle": "Relevant documents",
  "renterProfile.salaryRange": "Salary range",
  "renterProfile.selectRange": "Select a range",
  "renterProfile.about": "About you",
  "renterProfile.jobTitle": "Job title",
  "renterProfile.debtRegisterLabel": "Debt-enforcement register extract",
  "renterProfile.idDocumentLabel": "Copy of ID/residence permit",
  "renterProfile.salaryStatementLabel": "Salary statement",
  "renterProfile.uploadDocument": "Upload document",
  "renterProfile.replaceDocument": "Replace",
  "renterProfile.removeDocument": "Remove",

  // Salary range option labels. The stored Firestore *value* stays the
  // original English string for backwards compatibility with existing
  // renter profiles — only the displayed label is translated.
  "salaryRange.under30k": "Under $30,000",
  "salaryRange.30to50k": "$30,000 - $50,000",
  "salaryRange.50to75k": "$50,000 - $75,000",
  "salaryRange.75to100k": "$75,000 - $100,000",
  "salaryRange.100to150k": "$100,000 - $150,000",
  "salaryRange.over150k": "$150,000+",
  "salaryRange.preferNotToSay": "Prefer not to say",

  // src/app/renter/listings/page.tsx
  "renterListings.title": "Your Applications",
  "renterListings.status": "Status:",

  // src/app/apply/[propertyId]/ApplyPageClient.tsx
  "apply.notFound": "This listing wasn't found.",
  "apply.logInPrompt": "Log in or create a renter account to apply.",
  "apply.signUpAsRenter": "Sign up as a renter",
  "apply.finishSetup": "Finish setting up your account to apply.",
  "apply.continue": "Continue",
  "apply.wrongRole": "You're signed in as a homeowner. Log in with a renter account to apply.",
  "apply.logOut": "Log out",
  "apply.checkingStatus": "Checking your application status...",
  "apply.applyUsingProfile": "Apply using your existing renter profile ({name}).",
  "apply.propertyRented": "This property has already been rented.",
  "apply.submitting": "Applying...",
  "apply.submit": "Apply now",
  "apply.alreadyApplied": "You already applied. Status:",
  "apply.chooseViewing": "Choose a viewing time",
  "apply.bookViewing": "Book this viewing",
  "apply.booking": "Booking...",
  "apply.spotsLeft": "{count} spots left",
  "apply.orApplyDirectly": "Or apply without a viewing",

  // src/app/homeowner/properties/[id]/PropertyPipelineClient.tsx (viewing slots)
  "viewingSlots.title": "Viewing slots",
  "viewingSlots.date": "Date",
  "viewingSlots.startTime": "Start time",
  "viewingSlots.endTime": "End time",
  "viewingSlots.capacity": "Capacity (max. visitors)",
  "viewingSlots.addSlot": "Add slot",
  "viewingSlots.adding": "Adding...",
  "viewingSlots.remove": "Remove",
  "viewingSlots.noSlots": "No viewing slots yet.",
  "viewingSlots.booked": "{booked}/{capacity} booked",

  // src/components/PipelineBoard.tsx + RenterPipelineBoard.tsx
  "pipelineBoard.viewingTime": "Viewing:",

  // src/app/about/page.tsx
  "about.title": "About us",
  "about.p1":
    "Citrusgrass connects homeowners renting out a property with renters looking for one — search our listings directly, or apply through a link shared elsewhere, like Flatfox or ImmoScout.",
  "about.p2":
    "Browse and search every publicly listed property right on Citrusgrass, or apply directly if a homeowner has shared a private link with you — either way, your application and its status live in one place.",
  "about.p3":
    "Once someone applies, both sides can track where that application stands — from received, to reviewed, to a decision — on a shared status board.",

  // src/app/contact/page.tsx
  "contact.title": "Contact",
  "contact.intro": "Questions, feedback, or something not working as expected? Reach out at",

  // src/app/faq/page.tsx
  "faq.title": "Frequently asked questions",
  "faq.q1": "How do I apply for a property?",
  "faq.a1":
    "You need a direct apply link from the homeowner listing it. Open that link, sign up or log in, and submit your application from there.",
  "faq.q2": "How do I find a property to apply for?",
  "faq.a2":
    "Search and browse publicly listed properties right on Citrusgrass, or use a direct apply link a homeowner shared with you elsewhere (e.g. on Flatfox or ImmoScout) — both work the same way from there.",
  "faq.q3": "What happens after I apply?",
  "faq.a3":
    "The homeowner sees your application on their pipeline board and moves it through stages as they review it. You can follow the same status from your own dashboard.",
  "faq.q4": "I'm a homeowner — how do I list a property?",
  "faq.a4":
    "Sign up as a homeowner, add your property from your dashboard, and share the apply link it generates with whoever you want to be able to apply.",

  // src/app/homeowner/settings/page.tsx + src/app/renter/settings/page.tsx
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
  "deleteAccount.warningHomeowner":
    "This permanently deletes your account, every property you've listed, and every application submitted to them.",
  "deleteAccount.warningRenter":
    "This permanently deletes your account and every application you've submitted.",
  "deleteAccount.cannotBeUndone": "This can't be undone.",
  "deleteAccount.typeToConfirm": "Type DELETE to confirm",
  "deleteAccount.confirmPassword": "Confirm your password to continue",
  "deleteAccount.enterPasswordError": "Enter your password to confirm.",
  "deleteAccount.confirmGoogleIdentity": "Click delete again to confirm your identity with Google.",
  "deleteAccount.deleting": "Deleting...",
  "deleteAccount.submit": "Delete my account permanently",

  // Pipeline status labels, shown to homeowners.
  "pipeline.viewingRequested": "Viewing requested",
  "pipeline.applicationReceived": "Application received",
  "pipeline.underReview": "Under review",
  "pipeline.accepted": "Accepted",
  "pipeline.declined": "Declined",
  // Renter-facing override for the same "application_received" status.
  "pipeline.applicationSent": "Application sent",

  // src/components/PipelineBoard.tsx (homeowner-facing)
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

  // src/components/RenterPipelineBoard.tsx
  "renterPipelineBoard.nothingHere": "Nothing here.",

  // src/components/Footer.tsx
  "footer.tagline": "Connecting homeowners and renters through a fully automated application process.",
  "footer.copyright": "© {year} Citrusgrass. All rights reserved.",
} as const;

export type TranslationKey = keyof typeof en;

export default en;
