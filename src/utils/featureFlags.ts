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

/** Hosted media uploads are deliberately disabled for the Spark-plan public launch. */
export const isPhotoUploadEnabled = (): boolean => false;

/** Messaging remains off until server-backed, access-controlled persistence is deployed. */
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
