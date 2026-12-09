# Firewall and network configuration for IT admins

Firewall &amp; Network Configuration for IT Administrators

Section: Troubleshooting
Audience: IT administrators, network engineers
Last reviewed: May 2026

Overview

This article provides the complete set of firewall rules, domain whitelists, port requirements, proxy guidance, and IP ranges needed to deploy KUDO on a managed corporate network. Keep this article bookmarked for reference during network configuration and IT ticket reviews.

Frequently Asked Questions

Q: What domains must be whitelisted for KUDO to work?

A: Use wildcard domains where your firewall allows it:

Region
Wildcard Domain
USA
`*.kudoway.com`
Europe
`*.kudoway.eu`
Canada
`*.kudoway.ca`
All
`*.tokbox.com`, `*.opentok.com` (media services)

If wildcards are not permitted, whitelist these specific subdomains:

USA: live.kudoway.com, api.kudoway.com, session-console.kudoway.com
Europe: live.kudoway.eu, api.kudoway.eu, session-console.kudoway.eu
Canada: live.kudoway.ca, api.kudoway.ca, session-console.kudoway.ca

Additional domains for KUDO for Teams integration:
teams-bot.kudoway.com, teams-web.kudoway.com

Q: What ports must be open?

Port
Protocol
Purpose
Priority
443
TCP
HTTPS / encrypted signaling and fallback media
Required
3478
UDP
Audio/Video media (STUN/TURN)
Strongly recommended
8445
TCP
KUDO for Teams (bot)
Required for Teams integration
9444
TCP
KUDO for Teams (web)
Required for Teams integration

KUDO&apos;s media engine prefers UDP 3478 for audio/video. If UDP is blocked by your firewall, media traffic falls back to TCP 443 — this works but delivers lower audio/video quality due to TCP overhead. Open UDP 3478 for the best performance.

Q: Does KUDO work through a proxy server?

A: KUDO supports proxies only under these conditions:
The proxy must be transparent — KUDO traffic passes through without modification
Or the proxy must be configured for HTTPS connections in the browser
Authenticated proxies are not supported — proxies requiring a username/password before allowing outbound connections will block KUDO&apos;s WebRTC traffic

If your organization uses an authenticated proxy, work with your network team to exempt KUDO domains from proxy authentication requirements.

Q: Should I whitelist KUDO by domain or by IP address?

A: Domain whitelisting is strongly preferred for KUDO because:
KUDO uses dynamic IPs and elastic load balancing — the exact IPs used by your meeting can change
IP ranges are updated periodically (KUDO notifies customers three weeks in advance of IP range changes via mailing list)

If your policy requires IP whitelisting, contact your KUDO account team to be added to the IP change notification mailing list, and obtain the current IP range list.

Regional server IPs (static, for account-specific routing):

Region
IP Addresses
USA
`44.194.123.245`, `54.183.2.235`
Europe
`3.125.64.235`, `34.247.171.240`
Canada
`3.97.146.187`

Q: Does KUDO support IPv6?

A: KUDO fully supports IPv4. IPv6 support is available as of Q2 2022. Confirm with your KUDO account team if IPv6 routing is required for your deployment.

Q: How do I test whether KUDO is blocked on my network?

A:
From a machine on the corporate network, open Chrome and navigate to: https://live.kudoway.com/test (or the regional equivalent)
Allow microphone/camera access when prompted
If the test page loads but audio/video fails, check UDP 3478
If the test page fails to load entirely, check TCP 443 and domain whitelist rules
Run the test from the exact same machine and network location as the planned meeting

Q: KUDO uses dynamic IPs. How can I ensure compliance with my change management process?

A: Register your organization&apos;s KUDO account team contact email for the KUDO IP change notification mailing list. KUDO provides at least three weeks&apos; advance notice before making changes to its IP ranges, giving your team time to update firewall rules through your change management process.

Q: What traffic is allowed on KUDO&apos;s network?

A: All KUDO traffic is bidirectional and encrypted:
Signaling traffic (session setup, API calls): HTTPS on TCP 443
Media traffic (audio/video): SRTP-encrypted UDP on port 3478
Fallback media (if UDP blocked): TLS-encrypted TCP on port 443

KUDO does not require any inbound connections to client networks — all connections are initiated outbound from the participant&apos;s device to KUDO&apos;s servers.

Related Articles
How to Run a KUDO Connectivity Test
System Requirements and Supported Browsers
KUDO for Teams: How to Enable KUDO in the Microsoft Tenant
Troubleshooting: Audio, Video, and Connection Issues
