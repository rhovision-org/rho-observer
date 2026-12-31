import { strict as assert } from "node:assert";
import {describe,fixtures} from "./instrument.bc5303cc5865a943.mjs";
const cases={missing:[false,"HTTP 503","Anchor withheld","insufficient_sources"],same:[true,"HTTP 200","Read at 842","unanimous_reports"],ancestry:[true,"HTTP 200","Read at 841","verified_ancestry"],stale:[false,"HTTP 503","Anchor withheld","stale"],conflict:[false,"HTTP 503","Anchor withheld","conflicting"],unresolved:[false,"HTTP 503","Anchor withheld","unresolved"]};
assert.equal(Object.keys(fixtures).length,6);
for(const [key,expected] of Object.entries(cases)){const f=describe(key);assert.deepEqual([f.available,f.http,f.decision,f.kind], expected);assert.equal(f.reports.length,3);if(!f.available)assert.equal(f.anchor,undefined);}
for(const key of ["unknown","constructor","__proto__"]) assert.throws(()=>describe(key),RangeError);
console.log("6/6 illustrative decisions and unknown fixture rejection PASS");
