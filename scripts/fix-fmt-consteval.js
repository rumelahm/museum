#!/usr/bin/env node
// Run this AFTER `npx expo prebuild` (which generates ios/Pods/fmt fresh
// every time) to patch a real Apple Clang 21 / Xcode 26.4+ compatibility
// bug in the bundled fmt library.
//
// Background: fmt's consteval-based compile-time format-string checking
// is broken under Apple Clang 21's stricter consteval rules — this is a
// widely reported issue (facebook/react-native#55601, expo/expo#44229,
// fmtlib/fmt#4740), not specific to this project. A compiler-flag-only
// fix (-D FMT_USE_CONSTEVAL=0) is NOT sufficient on its own — confirmed
// by direct testing that the flag reaches the compiler correctly but the
// header's own #define still wins due to how the preprocessor resolves
// the conflicting definitions. The actual fix has to patch the header's
// conditional directly so Apple Clang unconditionally lands in the
// "consteval is broken" branch, matching the pattern used for Apple
// Clang < 14 but removing that version ceiling entirely.
//
// This must be a separate post-prebuild step (not a Podfile hook or
// config plugin) for the same reason fix-entitlements.js is: the file it
// patches doesn't exist until CocoaPods has actually resolved and
// downloaded the pod, which happens after prebuild's own file-generation
// phase finishes.
//
// Usage: node scripts/fix-fmt-consteval.js

const fs = require("fs");
const path = require("path");

const basePath = path.join(
  __dirname,
  "..",
  "ios",
  "Pods",
  "fmt",
  "include",
  "fmt",
  "base.h"
);

if (!fs.existsSync(basePath)) {
  console.error(`fix-fmt-consteval: file not found at ${basePath}`);
  console.error("Did you run this after prebuild AND pod install?");
  process.exit(1);
}

let contents = fs.readFileSync(basePath, "utf8");
const before = contents;

const targetLine =
  "#elif defined(__apple_build_version__) && __apple_build_version__ < 14000029L";
const replacementLine = "#elif defined(__apple_build_version__)";

if (contents.includes(replacementLine) && !contents.includes(targetLine)) {
  console.log("fix-fmt-consteval: already patched, nothing to do.");
  process.exit(0);
}

if (!contents.includes(targetLine)) {
  console.error("fix-fmt-consteval: expected line not found — fmt's base.h may have changed.");
  console.error("Expected to find:", targetLine);
  process.exit(1);
}

contents = contents.replace(targetLine, replacementLine);
fs.writeFileSync(basePath, contents);
console.log("fix-fmt-consteval: patched Apple Clang consteval detection in fmt/base.h.");
