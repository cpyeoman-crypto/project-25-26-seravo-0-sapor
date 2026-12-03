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
for (const patch of [{title:"fARM.nET · WLAN"},{message:"IP: 10.1.2.3"},{message:"MAC a4:cf:12:34:56:78"},
  {message:"peer fd7a:115c:a1e0::1 dropped"},{title:"src 2607:f8b0:4004:c07::6a"},
  {role:"RealHostName"},{role:""},{kind:"real-hostname"},{title:"line\nbreak"},{title:""},
  {message:"x".repeat(4001)},{priority:0},{priority:"5"},{age_min:-1},{age_min:10081},{age_min:1.5},
  {alias:"client-"+"a".repeat(20)}]) {
  assert.throws(() => validate({...valid,events:[{...event,...patch}]}));
}
for (const patch of [{role:"unlisted host"}, {role:"ap 0"}, {kind:["connect"]},
  {message:"IP: 192.0.2.7 | MAC: 02:00:00:00:00:01"}, {message:"peer ::1"},
  {message:"MAC b000.0000.0002"}, {message:"MAC b00000000002"},
  {message:"Approval code: ok-synthetic"}, {message:"Client: private-client"},
  {message:"ok-abcdefghijkl"}, {message:"sk-abcdefghijklmnop"},
  {message:"https://private.example/action"}, {message:"token=fixture-secret"}]) {
  assert.throws(() => validate({...valid,events:[{...event,...patch}]}));
}
const detail = {...event, role:"telemetry worker", title:"telemetry worker node alert",
  message:"Internet check failed; RTT 18 ms; 2 failed probes"};
assert.equal(validate({...valid,events:[detail]}).events[0], detail);
const reviewed = {...valid.incidents[0], review_stage:"follow_up", detail};
assert.equal(validate({...valid,incidents:[reviewed]}).incidents[0], reviewed);
assert.throws(() => validate({...valid,incidents:[{...reviewed,review_stage:"execute"}]}));
assert.throws(() => validate({...valid,incidents:[{...reviewed,review_stage:["follow_up"]}]}));
assert.throws(() => validate({...valid,incidents:[{...reviewed,detail:{...detail,message:"peer ::1"}}]}));
assert.throws(() => validate({...valid,events:Array(51).fill(event)}));
console.log("Public schema: accepted valid rows; rejected private fields, injection and invalid metrics.");
