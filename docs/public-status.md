# Anonymous status display

The [tablet-friendly display](index.html) reads `status.json` once per minute.
It does not connect to a private notification server or receive its credentials.

The authorized private exporter constructs fresh structured output using an
owner-only HMAC key. Only these fields are accepted:

- Schema version `1`.
- Incidents: a keyed `incident-` alias, enumerated state and priority 1-5,
  optional role-masked issue detail and an enumerated review stage.
- Nodes: a keyed `client-` alias, enumerated state and optional bounded
  CPU/RAM/disk percentages. Metrics are accepted but not displayed.
- Events: at most 50 records with an approved role or device type, enumerated
  kind, masked title up to 160 characters, masked body up to 4000 characters,
  priority and coarse age. The image preview shows a shorter excerpt.

Recognized fleet notifications from authorized subscriptions retain their
meaning, issue descriptions and measurements. The private exporter replaces
registered and observed client names, addresses and hardware identifiers with
roles or device types. It also removes credentials, approval codes, private
links and private paths. Unknown identity fields become generic device labels;
unrecognized message formats and unresolved sensitive content are withheld.
This is not a general-purpose anonymizer for arbitrary personal messages.
Role labels must belong to the approved vocabulary; a label may have a
positive numeric suffix. The publisher and browser reject unsupported fields
and detectable residual identities or authorization material.
The browser inserts text, not HTML.

Open incidents are not all unanswered approval requests. Declined reviews
remain open as follow-ups; cleared requests also retain the incident.
The page separates these stages and provides expandable masked reports.
Approval controls and any device actions remain private; the public page has no
approval buttons. Nothing is acknowledged or resolved by viewing it.

Private notifications remain unchanged. The public mirror preserves useful
diagnostic detail, not private client identities or authorization.
Counts, task descriptions and activity patterns may still disclose operational
information; do not publish this feed if that information is confidential.

Node presence describes observations, not successful management access or
device health. Old observations become `unknown`; disappearance does not prove
the cause. Source freshness is not certified by a successful page refresh.

The initial empty snapshot is not a success claim. Publication requires an
authorized private exporter and authenticated publisher. Failed publication
retains the prior snapshot rather than fabricating healthy data. This page
cannot control devices. Current validation does not erase historical Git data.

Run schema fixtures with:

```sh
node docs/test-status.cjs
```
