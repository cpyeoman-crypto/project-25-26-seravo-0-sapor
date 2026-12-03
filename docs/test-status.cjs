const assert = require("node:assert/strict");
const {validate} = require("./status.js");
const valid = {schema_version:1,nodes:[{alias:"client-"+"a".repeat(20),status:"online",cpu_pct:25}],
  incidents:[{alias:"incident-"+"b".repeat(20),status:"pending_review",priority:4}]};
assert.equal(validate(valid), valid);
for (const patch of [{ip:"192.0.2.1"},{password:"synthetic"},{name:"synthetic-owner"},{cpu_pct:NaN},
  {alias:"<script>"},{status:"anything"},{cpu_pct:true}]) {
  assert.throws(() => validate({...valid,nodes:[{...valid.nodes[0],...patch}]}));
}
assert.throws(() => validate({...valid,incidents:[{...valid.incidents[0],message:"raw alert"}]}));
assert.throws(() => validate({...valid,secret:"synthetic"}));
const event = {role:"ap 2", kind:"connect", priority:3, age_min:10,
  title:"fleet · connect", message:"A device connection was recorded."};
assert.equal(validate({...valid,events:[event]}).events[0], event);
assert.equal(validate({...valid,events:[{...event,message:""}]}).events[0].message, "");
assert.equal(validate(valid).events, undefined);
for (const patch of [{title:"farm site · WLAN"},{message:"IP: 10.1.2.3"},{message:"MAC a4:cf:12:34:56:78"},
  {message:"peer fd7a:115c:a1e0::1 dropped"},{title:"src 2607:f8b0:4004:c07::6a"},
  {role:"RealHostName"},{role:""},{kind:"real-hostname"},{title:"line\nbreak"},{title:""},
  {message:"x".repeat(1501)},{priority:0},{priority:"5"},{age_min:-1},{age_min:10081},{age_min:1.5},
  {alias:"client-"+"a".repeat(20)}]) {
  assert.throws(() => validate({...valid,events:[{...event,...patch}]}));
}
for (const patch of [{role:"unlisted host"}, {role:"ap 0"}, {kind:["connect"]},
  {title:"fleet · UnknownDevice"}, {message:"A previously unknown client has a private issue."},
  {message:"IP: 192.0.2.7 | MAC: 02:00:00:00:00:01"}, {message:"A device disconnection was recorded."}]) {
  assert.throws(() => validate({...valid,events:[{...event,...patch}]}));
}
assert.throws(() => validate({...valid,events:Array(51).fill(event)}));
console.log("Public schema: accepted valid rows; rejected private fields, injection and invalid metrics.");
