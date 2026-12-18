# Nikah Pakka — Professional Matrimony Staging Readiness

This checklist is the acceptance baseline for staging. It is not a statement that every item is already implemented or passed. Production remains unchanged until the owner approves a release after all required checks pass.

## Product capabilities to retain and verify

- [ ] Public home page explains the local Yanam and Godavari community, verification process, privacy, and support route.
- [ ] Email registration, email verification, sign-in, sign-out, password recovery, and session isolation work on mobile and desktop.
- [ ] Candidate biodata supports age (18+), gender, marital status, education, profession, income range, district/city, religious preferences, family details, guardian/wali details, and partner preferences.
- [ ] Profile editing preserves existing customer records and validates required fields.
- [ ] Search and filters cover gender, age range, location/district, marital status, education, and relevant profile attributes.
- [ ] Match cards show only approved/verified public-preview fields; private registration data and guardian contacts never enter public documents.
- [ ] Profile details, saved shortlist, and interest requests support send, accept, decline, and cancellation without exposing private contacts.
- [x] Candidate-controlled photo visibility and candidate-controlled name visibility are separate, explicit consents. Hidden names are replaced with “Verified member”; public previews independently include name and photo only when each is allowed.
- [x] Admin refresh/approval flow publishes approved, verified homepage previews using separate name/photo consent and removes stale previews when consent or approval is withdrawn. End-to-end homepage display still requires staging QA.
- [ ] Membership plan descriptions and prices are informational until payment collection, reconciliation, refund handling, and admin approval are tested. No automatic paid access.
- [x] Admin dashboard supports pending/approved/rejected/suspended profiles, private document review, explicit document verification, audit history, and slideshow refresh. Payment-request review remains part of existing code and needs end-to-end QA.
- [ ] Accessibility: keyboard navigation, visible focus, readable contrast, labelled inputs, useful validation, and touch-friendly mobile controls.
- [ ] English, Telugu, and Urdu layouts are checked, including right-to-left rendering for Urdu.
- [ ] PWA install, offline fallback, loading/error/empty states, and mobile responsive layouts are tested.

## Security and launch gates

- [x] Hosted staging blocks new profile-photo Firestore writes.
- [x] Hosted staging blocks new identity-document Firestore writes.
- [x] Client upload functions fail closed unless the local Firebase Emulator is explicitly enabled.
- [x] A separate `firebase.emulator.json` and `firestore.emulator.rules` keep bounded media-write permissions local; the normal staging/deployment config continues to use the deny-write hosted rules.
- [x] Local-only browser messaging is disabled until server-side authorization, reporting, and blocking exist.
- [ ] Existing customer photo and identity records remain readable only under the approved owner/admin/consented-public rules.
- [x] Admin approval UI requires an adult profile, candidate photo, and every submitted identity document to be marked verified by an authorized admin after preview. Emulator/rules tests must still prove the server-side rule matches this UI guard.
- [x] Name and photo consent are independently enforced in Firestore rules and public-preview publishing, including protection against stale previews.
- [ ] Firestore and Storage emulator tests pass, including negative tests for unauthorized reads/writes.
- [ ] Registration, sign-in, profile edit, admin approval/rejection, consent changes, shortlist, interest requests, and public slideshow are manually tested end-to-end.
- [ ] Dependency, TypeScript, unit, admin, security, production-build, and accessibility checks pass.
- [ ] Staging deployment and hosted smoke tests pass; exact Firebase project ID is verified as `nikah-pakka-staging`.
- [ ] No secrets are printed in logs; production credentials and production project are not used by staging workflows.

## Explicitly deferred until a separate approval

- Secure hosted photo/ID uploads and any Firebase Storage billing change.
- Server-side member messaging, blocking, and abuse-report workflows.
- Live payment collection, QR checkout, refunds, and automatic membership activation.
- Production data migrations, production rules changes, production deployment, and PR merges into `main`.

## Local-only upload test setup

Use the emulator config, not the standard staging config, for local media-upload tests:

1. Start emulators with `npx firebase-tools emulators:start --config firebase.emulator.json --project nikah-pakka-staging`.
2. Start the app with `VITE_USE_FIREBASE_EMULATORS=true npm run dev`.
3. Never deploy `firebase.emulator.json` or `firestore.emulator.rules`; hosted workflows continue to deploy only `firebase.json` and `firestore.rules`.

## Release decision

A successful build alone is not a release approval. All security tests, end-to-end permission checks, manual mobile checks, staging smoke tests, and a review of the exact production diff must pass. The owner must explicitly approve the production release after reviewing the staging result.
