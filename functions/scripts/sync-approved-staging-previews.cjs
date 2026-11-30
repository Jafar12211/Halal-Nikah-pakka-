'use strict';

const { toPublicProfile, toProfilePreview } = require('./migrate-approved-public-profiles.cjs');

async function main() {
  const stagingCredentialsRaw = process.env.FIREBASE_SERVICE_ACCOUNT_STAGING;
  const productionCredentialsRaw = process.env.FIREBASE_SERVICE_ACCOUNT_PRODUCTION;
  if (!stagingCredentialsRaw || !productionCredentialsRaw) {
    throw new Error('Both FIREBASE_SERVICE_ACCOUNT_STAGING and FIREBASE_SERVICE_ACCOUNT_PRODUCTION secrets are required.');
  }

  const stagingCredentials = JSON.parse(stagingCredentialsRaw);
  const productionCredentials = JSON.parse(productionCredentialsRaw);
  if (stagingCredentials.project_id !== 'nikah-pakka-staging') {
    throw new Error('Staging credential does not belong to nikah-pakka-staging.');
  }
  if (productionCredentials.project_id !== 'nikah-pakka') {
    throw new Error('Production credential does not belong to nikah-pakka.');
  }

  const { initializeApp, cert } = require('firebase-admin/app');
  const { getFirestore, FieldValue } = require('firebase-admin/firestore');
  const stagingApp = initializeApp({ credential: cert(stagingCredentials), projectId: 'nikah-pakka-staging' }, 'staging-profile-source');
  const productionApp = initializeApp({ credential: cert(productionCredentials), projectId: 'nikah-pakka' }, 'production-profile-target');
  const sourceDb = getFirestore(stagingApp);
  const targetDb = getFirestore(productionApp);

  const candidates = await sourceDb.collection('registrations')
    .where('approvalStatus', '==', 'approved')
    .get();

  let batch = targetDb.batch();
  let batchWrites = 0;
  let imported = 0;
  let skippedConsent = 0;
  let skippedExisting = 0;
  let skippedInvalid = 0;
  let copiedPhotos = 0;

  const commit = async () => {
    if (batchWrites > 0) await batch.commit();
    batch = targetDb.batch();
    batchWrites = 0;
  };

  for (const candidateDoc of candidates.docs) {
    const uid = candidateDoc.id;
    const source = candidateDoc.data();

    // Do not transfer a staging registration unless the candidate explicitly
    // confirmed the consent record and the administrator approved the profile.
    if (source.userId !== uid || source.isVerified !== true || source.candidateConsentConfirmed !== true
      || typeof source.candidateConsentAt !== 'string' || !source.candidateConsentAt.trim()) {
      skippedConsent += 1;
      continue;
    }

    const publicProfile = toPublicProfile(uid, source, FieldValue.serverTimestamp());
    const initialPreview = toProfilePreview(source);
    if (!publicProfile || !initialPreview) {
      skippedInvalid += 1;
      continue;
    }

    const targetProfileRef = targetDb.doc(`publicProfiles/${uid}`);
    const targetPreviewRef = targetDb.doc(`profilePreviews/${uid}`);
    const targetRegistrationRef = targetDb.doc(`registrations/${uid}`);
    const [existingProfile, existingPreview, existingRegistration] = await Promise.all([
      targetProfileRef.get(),
      targetPreviewRef.get(),
      targetRegistrationRef.get(),
    ]);
    // Never overwrite or publish over any existing production member or preview.
    if (existingProfile.exists || existingPreview.exists || existingRegistration.exists) {
      skippedExisting += 1;
      continue;
    }

    const copiedPaths = [];
    const photoWrites = [];
    for (const photoPath of publicProfile.photos) {
      const match = new RegExp(`^profilePhotos/${uid}/([^/]+)$`).exec(photoPath);
      if (!match) continue;
      const photoRef = sourceDb.doc(`profilePhotos/${uid}/items/${match[1]}`);
      const photoSnapshot = await photoRef.get();
      if (!photoSnapshot.exists) continue;
      const photo = photoSnapshot.data();
      if (photo.ownerUid !== uid || photo.contentType !== 'image/webp'
        || typeof photo.dataUrl !== 'string' || !photo.dataUrl.startsWith('data:image/webp;base64,')
        || photo.dataUrl.length > 850000 || !Number.isInteger(photo.byteSize)
        || photo.byteSize <= 0 || photo.byteSize > 614400) continue;

      copiedPaths.push(photoPath);
      photoWrites.push({
        ref: targetDb.doc(`profilePhotos/${uid}/items/${match[1]}`),
        data: {
          ownerUid: uid,
          dataUrl: photo.dataUrl,
          contentType: 'image/webp',
          byteSize: photo.byteSize,
          createdAt: photo.createdAt || FieldValue.serverTimestamp(),
        },
      });
    }

    publicProfile.photos = copiedPaths;
    const preview = {
      ...initialPreview,
      ...(copiedPaths.length && source.photoPrivacy === 'visible'
        ? { photoPath: copiedPaths[0] }
        : {}),
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (!copiedPaths.length) delete preview.photoPath;

    const writesForCandidate = [
      ...photoWrites,
      { ref: targetProfileRef, data: publicProfile },
      { ref: targetPreviewRef, data: preview },
    ];
    if (batchWrites + writesForCandidate.length > 400) await commit();
    for (const write of writesForCandidate) {
      batch.set(write.ref, write.data, { merge: false });
      batchWrites += 1;
    }
    imported += 1;
    copiedPhotos += copiedPaths.length;
  }

  await commit();
  process.stdout.write(JSON.stringify({
    sourceProject: 'nikah-pakka-staging',
    targetProject: 'nikah-pakka',
    approvedCandidatesFound: candidates.size,
    imported,
    copiedPhotos,
    skippedConsent,
    skippedExisting,
    skippedInvalid,
    note: 'Only approved, consented public profile fields and opted-in photo documents were copied. Registrations, identity documents, phone numbers, guardian contacts, and family details were not copied. Existing production profiles were left untouched.',
  }, null, 2) + '\n');

  await stagingApp.delete();
  await productionApp.delete();
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Staging-to-production preview import failed:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { main };
