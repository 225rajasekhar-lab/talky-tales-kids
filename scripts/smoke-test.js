const fs = require("fs");
const assert = require("assert");
const app = fs.readFileSync("App.js", "utf8");
const required = [
  "Talking Animals", "Story Time", "Learning Zone", "Mini Games",
  "Bedtime", "Parent Zone", "expo-speech", "LANGUAGES"
];
for (const item of required) assert(app.includes(item), `Missing feature marker: ${item}`);
const config = JSON.parse(fs.readFileSync("app.json", "utf8"));
assert.strictEqual(config.expo.android.package, "com.talkytales.kids");
console.log("PASS: project files, core feature markers, and Android package configuration.");
