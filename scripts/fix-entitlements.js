#!/usr/bin/env node
// Run this AFTER `npx expo prebuild` (or `npx expo run:ios`, which runs
// prebuild internally) to strip the Push Notifications entitlement that
// expo-notifications adds automatically with no app.json opt-out.
//
// This has to be a genuinely separate post-prebuild step rather than a
// config plugin: confirmed by direct testing that both withEntitlementsPlist
// (runs before expo-notifications' own entitlement mod) and withDangerousMod
// (runs before the entitlements file is even written) execute too early —
// there's no mod phase that reliably runs after the file exists in its
// final form. Running this as a separate script after prebuild fully
// completes sidesteps the whole mod-ordering problem.
//
// Usage: node scripts/fix-entitlements.js

const fs = require("fs");
const path = require("path");

const projectName = "Museum";
const entitlementsPath = path.join(
  __dirname,
  "..",
  "ios",
  projectName,
  `${projectName}.entitlements`
);

if (!fs.existsSync(entitlementsPath)) {
  console.error(`fix-entitlements: file not found at ${entitlementsPath}`);
  console.error("Did you run this after `npx expo prebuild` / `npx expo run:ios`?");
  process.exit(1);
}

let contents = fs.readFileSync(entitlementsPath, "utf8");
const before = contents;

contents = contents.replace(
  /\s*<key>aps-environment<\/key>\s*<string>[^<]*<\/string>/,
  ""
);

if (contents === before) {
  console.log("fix-entitlements: aps-environment was not present, nothing to remove.");
} else {
  fs.writeFileSync(entitlementsPath, contents);
  console.log("fix-entitlements: removed aps-environment entitlement.");
}
