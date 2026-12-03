# Anonymous status display

The [tablet-friendly display](index.html) reads `status.json` once per minute.
It does not connect to a private notification server or receive its credentials.

The authorized private exporter constructs fresh structured output using an
owner-only HMAC key. Only these fields are accepted:

- Schema version `1`.
- Incidents: a keyed `incident-` alias, enumerated state and priority 1-5.
- Nodes: a keyed `client-` alias, enumerated state and optional bounded
  CPU/RAM/disk percentages. Metrics are accepted but not displayed.
- Events: at most 50 records with an approved generic role, enumerated kind,
  fixed title `fleet` followed by the event kind, and the corresponding fixed
  generic summary (or an empty summary), priority and coarse age.

Private notification titles and bodies are **never copied**, even after
address masking. Unknown names, operational prose, credentials, addresses and
hardware identifiers are not allowed in event text. Role labels must belong
to the approved vocabulary; a label may have a positive numeric suffix.
The exporter, publisher and browser enforce this restricted contract.
The browser inserts text, not HTML.

The public feed shows that events were observed, not the phone's full layout
or diagnostic detail. Exact issue descriptions, client identities and approval
codes remain private. Counts and activity patterns may still disclose aggregate
information; do not publish even this feed if those aggregates are confidential.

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
