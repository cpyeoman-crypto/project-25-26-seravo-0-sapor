# Safe client enrollment

This is a reusable design reference, not a claim that arbitrary hardware or
every network path has been provisioned and tested.

## Trust and connectivity first

Use an independently verified SSH host key and an authorized, named account.
For off-site administration, use the approved encrypted mesh; do not expose
public SSH or wake ports to bypass enrollment. Limit a new worker's permissions
to its required application endpoints and approved management sources.
Review new account names, device roles and code-update permissions explicitly.

An isolated direct-cable recovery subnet is optional, not a prerequisite for
work over an already authorized mesh connection. Do not bridge a temporary
DHCP-sharing recovery connection into a production LAN.

## Clone code, not identity

A verified administrator may prepare a fresh code checkout and relay it over
pinned SSH to a peer that cannot reach the source itself. Verify the exact
revision, Git integrity and clean state before a no-clobber install. Refuse an
existing destination; do not reset or replace another person's working tree.
This transfers code only, not services, administrator rights or credentials.

Do not copy another machine's machine ID, SSH host/private keys, mesh state,
Wi-Fi credentials, static addresses or network profiles. Disk images require
a separate offline generalization and first-boot process before attachment.
The code-transfer workflow does not implement that process.

## Prove the assigned role

Check management access, outbound HTTPS, required application endpoints,
monitoring and a small bounded role task. Preserve upstream and downstream
interfaces and rollback evidence. A reachable API is not proof of successful
inference; test the actual required operation separately.

Apply later code changes only to clean, expected histories with a verified
source revision, fast-forward checks and a recovery reference. A restricted
worker need not receive a controller shell solely to fetch source code.

Wake capability, firmware settings and real wake-from-shutdown remain separate
hardware tests. Use an authorized LAN relay for remote wake, not public UDP
forwarding. Avoid shutdown, reconnect or forced roaming without a recovery path.

Keep task requests, outcomes, code provenance and recovery material private.
Public notification mirrors may preserve recognized task and issue details,
with names and network identities replaced by roles or device types.
Exclude credentials, private links, approval codes and arbitrary private logs.
