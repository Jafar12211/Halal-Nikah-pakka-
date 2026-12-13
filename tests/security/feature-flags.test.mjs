import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isPhotoUploadEnabled,
  isFirebaseStorageEmulatorMode,
  isCloudAccountDeletionEnabled,
  isCloudMessagingEnabled,
} from "../../src/utils/featureFlags.ts";

test("emulator mode accepts only the explicit true string", () => {
  assert.equal(isFirebaseStorageEmulatorMode("true"), true);
  assert.equal(isFirebaseStorageEmulatorMode("false"), false);
  assert.equal(isFirebaseStorageEmulatorMode(undefined), false);
  assert.equal(isFirebaseStorageEmulatorMode(true), false);
});

test("hosted media uploads are disabled for the Spark-plan launch", () => {
  assert.equal(isPhotoUploadEnabled(), false);
});

test("cloud messaging stays disabled until server-backed persistence is available", () => {
  assert.equal(isCloudMessagingEnabled(), false);
});

test("cloud account deletion stays disabled unless its backend is explicitly enabled", () => {
  assert.equal(isCloudAccountDeletionEnabled(), false);
});
