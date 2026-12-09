# KUDO security features (2024)

KUDO Security

Features Overview
1. IT Infrastructure
 Secure cloud infrastructure (VPC)
 High availability elastic infrastructure
 Cloud infrastructure by Amazon AWS
 Deployment available in Azure, GCP, and AliCloud (Enterprise)
 Accelerated Global CDN
 Firewall (App & Infrastructure)
 Compliant cloud infrastructure
 Redundant Global DNS

2. Compliance
 GDPR (February 2020)
 Multi-region cloud infrastructure available in Europe, Americas, Asia (Enterprise)
 ISO/IEC 27001:2013 Certified (2022)
 SOC 2 Type 2 Attestation (2021)

3. Media Technology
KUDO uses WebRTC as our core audio/video technology. Developed and maintained by Google, it is among
the most used and trusted interactive media service available. All WebRTC traffic is intrinsically encrypted.

4. Basic Security
 Enforced end-to-end encryption (E2EE) of data:
  At rest: storage with AES-256
  In transit: media with AES-128 (can be upgraded to AES-256)
  In transit: media integrity check using HMAC-SHA1
  In transit: API with SHA-256
  TLS v1.2+ for Data in Transit
 Dedicated SSL or your own wildcard SSL (Enterprise)
 Minimum annual review of procedures and documentation
 Minimum annual technical assessment by third-party provider
 Minimum annual PenTest Mobile App
 Minimum annual PenTest Web/API
 Minimum annual PenTest Infrastructure
 GDPR compliance and documentation
 Compatible with Transparent Proxy (but not recommended)
 DDoS Protection
 IP Whitelisting (Enterprise)
 A+ SSL Audit
 2FA to access services (Enterprise)

  kudo.ai | sales@kudo.ai

5. Data Protection, Recovery, Continuity
 Storage encrypted at rest
 Database encrypted at instance
 128-bit and 256-bit encryption algorithm
 7 to 30 days data retention policy based on different services
 Flexible data retention policy (Enterprise)
 Client encryption key (Enterprise)
 Ephemeral data store (Enterprise)
 Secure backup (daily, regional)

6. Advanced Security (Enterprise customers only)
 Region-based data center and cloud infrastructure
 Cluster isolated infrastructure (Silo)
 Dedicated SSL and Domain
 IP whitelisting (bidirectional)
 A+ SSL rating: Qualys audit
 Client Database/Storage
 Mutual 2FA (Server level)
 MFA (SMS, Email, token)
 SAML SSO (Single Sign On)
 Configurable mail relay
 Dedicated SIEM
 Flexible data retention policy
 Client’s encryption key
 Ephemeral data store

7. Behind the Firewall
 IP/NAT Transversal
 IP Whitelisting
 TURN over UDP (recommended)
 TURN over TCP/443 (fallback mode)
 HTTPS-only operation

8. Availability in China
 Fully operational in China
 Fully interactive (no delay)
 System performance varies depending on country’s political events, provinces, and algorithmic factors.

9. SLA
 99.5% uptime
 Monitoring and Alerting with Datalog
 Real-time alerts

  kudo.ai | sales@kudo.ai

10. Firewall & Network
Ports to open (Required):
 Open TCP port 443
 Open UDP port 3478 (Exception can apply)

Whitelist domains (Required):
 *.tokbox.com
 *.opentok.com
 *.kudoway.com

Firewall/Content router to allow the following traffic:
  All WebRTC traffic

Whitelist HTTPS verification servers:
 oscp.godaddy.com
 crl.godaddy.com

Ports to open (Highly recommended):
 Open UDP ports 1025 – 65535 (for best experience)

11. Media Transport and Encryption
All media traffic is encrypted no matter the endpoint you use (web or mobile). That means that you are safe
when using KUDO solution even if use it in an open public hotspot.

By default, the media streams passing through the KUDO cloud platform are encrypted using AES 128-bit
encryption. For enhanced security, the KUDO platform also supports the AES 256-bit level of encryption on
media streams with Managed Private Cloud subscription. When a client is connecting to a KUDO media
server or another client, the cipher to use will be negotiated. If the client supports AES-256 then this will be
the cipher negotiated for the media traffic. If the client does not support it, then AES-128 will be used.

KUDO media technology, based on WebRTC, is fully based on proven standards, written by industry experts,
and used for years in commercial products. The core protocols providing WebRTC security are SRTP for
media traffic encryption and DTLS-SRTP for key negotiation, which are defined by the IETF. KUDO users –
WebRTC-compatible endpoints – use the AES cipher with 128-bit keys to encrypt audio and video, and
HMAC-SHA1 to verify data integrity.

DTLS protocol provides security to applications allowing them to communicate in a way that is designed to
prevent eavesdropping, tampering, or message forgery.

Media Encryption Flow
KUDO uses Hop-by-Hop Encryption (HBHE) for Media streams using Secure Real-Time Transport Protocol
(SRTP). A detailed encryption diagram of data and media is available in KUDO Security folder.

12. Cipher used
KUDO has two distinct platforms
 SaaS: Public Cloud where all KUDO’s clients use the same infrastructure and policies are inherited.
 PaaS: Managed Private Cloud where client’s platform is isolated, and policies are flexible to match their
 needs.

  kudo.ai | sales@kudo.ai

KUDO infrastructure relies on SSL/TLS for communication between servers (intra-nodes) and to users (inter-
nodes). We support the following SSL/TLS and Ciphers. PaaS clients are able to configure these policies for
their isolated Managed Private Cloud.
Content Delivery Network (CDN)
 SSL/TLS Protocols Supported
  TLSv1.2_2018
  SaaS: minimum policy is set to TLSv1.2_2018
  PaaS: adjustable per client request
 Ciphers Supported
  ECDHE-RSA-AES128-GCM-SHA256
  ECDHE-RSA-AES128-SHA256
  ECDHE-RSA-AES256-GCM-SHA384
  ECDHE-RSA-AES256-SHA384
  AES128-GCM-SHA256
  AES256-GCM-SHA384
  AES128-SHA256
Load Balancer (ELB)
 SSL/TLS Protocols Supported
  TLSv1.2_2018
  SaaS: minimum policy is set to TLSv1.2_2018
Ciphers Supported (PaaS: adjustable per client request)
  ECDHE-ECDSA-AES128-GCM-SHA256
  ECDHE-RSA-AES128-GCM-SHA256
  ECDHE-ECDSA-AES128-SHA256
  ECDHE-RSA-AES128-SHA256
  ECDHE-ECDSA-AES256-GCM-SHA384
  ECDHE-RSA-AES256-GCM-SHA384
  ECDHE-ECDSA-AES256-SHA384
  ECDHE-RSA-AES256-SHA384
  AES128-GCM-SHA256
  AES256-GCM-SHA384
  AES256-SHA256

13. Glossary of Terms
  WebRTC: Web Real-Time Communication
  SRTP: Secure Real-Time Transport Protocol
  TLS: Transport Layer Security
  SSL: Secure Socket Layer
  DTLS: Datagram Transport Layer Security
  SaaS: Software-as-a-Service
  PaaS: Platform-as-a-Service

  kudo.ai | sales@kudo.ai
