/**
 * Staging storage policy:
 * - Browser uploads are permitted only when explicitly connected to the local
 *   Firebase Storage Emulator.
 * - Hosted staging never uploads to the live Cloud Storage bucket.
 * - Live uploads require a separately reviewed policy change and are not
 *   enabled by a Vite environment flag.
 */

export const isFirebaseStorageEmulatorMode = (value: unknown): boolean =>
  value === 'true';

export const isFirebaseStorageEmulatorEnabled = (): boolean => {
  try {
    return isFirebaseStorageEmulatorMode(import.meta.env?.VITE_USE_FIREBASE_EMULATORS);
  } catch {
    return false;
  }
};

/** Hosted deployments keep new photo and identity uploads disabled until a separately reviewed secure media backend is ready. Local emulator testing is allowed explicitly. */
export const isFileUploadEnabled = (): boolean => isFirebaseStorageEmulatorEnabled();

/** Backwards-compatible name used by the profile editor. */
export const isPhotoUploadEnabled = (): boolean => isFileUploadEnabled();

/** Messaging stays disabled until server-side storage, authorization, reporting and blocking are implemented. */
export const isCloudMessagingEnabled = (): boolean => false;

/**
 * Account deletion needs the trusted deleteOwnAccount callable. In no-billing
 * staging it is available only through the local Functions Emulator. A hosted
 * deployment may enable it only after the callable has been deployed and tested.
 */
export const isCloudAccountDeletionEnabled = (): boolean => {
  try {
    return isFirebaseStorageEmulatorEnabled()
      || import.meta.env?.VITE_ENABLE_CLOUD_ACCOUNT_DELETION === 'true';
  } catch {
    return false;
  }
};
