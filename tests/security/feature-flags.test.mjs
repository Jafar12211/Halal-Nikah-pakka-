import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isPhotoUploadEnabled,
  isFileUploadEnabled,
  isCloudMessagingEnabled,
  isFirebaseStorageEmulatorMode,
  isCloudAccountDeletionEnabled,
} from "../../src/utils/featureFlags.ts";

test("emulator mode accepts only the explicit true string", () => {
  assert.equal(isFirebaseStorageEmulatorMode("true"), true);
  assert.equal(isFirebaseStorageEmulatorMode("false"), false);
  assert.equal(isFirebaseStorageEmulatorMode(undefined), false);
  assert.equal(isFirebaseStorageEmulatorMode(true), false);
});

test("hosted uploads are disabled unless local Firebase emulator mode is explicit", () => {
  assert.equal(isFileUploadEnabled(), false);
  assert.equal(isPhotoUploadEnabled(), false);
});

test("cloud messaging remains disabled until secure server-side controls exist", () => {
  assert.equal(isCloudMessagingEnabled(), false);
});

test("cloud account deletion stays disabled unless its backend is explicitly enabled", () => {
  assert.equal(isCloudAccountDeletionEnabled(), false);
});
