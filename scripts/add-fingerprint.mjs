// Adds a SHA-256 certificate fingerprint for in.opsyl.academe to assetlinks.json
import { readFileSync, writeFileSync } from "node:fs";
const fp = (process.argv[2] || "").toUpperCase();
if (!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fp)) throw new Error("Pass a SHA-256 fingerprint (AA:BB:...)");
const file = "public/.well-known/assetlinks.json";
const list = JSON.parse(readFileSync(file, "utf8"));
let entry = list.find((e) => e.target.package_name === "in.opsyl.academe");
if (!entry) {
  entry = {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: { namespace: "android_app", package_name: "in.opsyl.academe", sha256_cert_fingerprints: [] },
  };
  list.push(entry);
}
const fps = entry.target.sha256_cert_fingerprints;
if (!fps.includes(fp)) fps.push(fp);
writeFileSync(file, JSON.stringify(list, null, 2) + "\n");
console.log("Updated " + file);
