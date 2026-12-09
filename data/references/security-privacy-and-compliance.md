# Security, privacy and compliance

Security, Privacy, and Compliance

Section: Security &amp; Compliance
Audience: IT administrators, procurement teams, compliance officers, legal teams
Last reviewed: May 2026

Overview

This article covers KUDO&apos;s security architecture, certifications, data handling practices, and compliance posture. It is intended for enterprise buyers, procurement reviewers, and IT security teams evaluating KUDO for organizational deployment.

Frequently Asked Questions

Q: What security certifications does KUDO hold?
A: KUDO maintains the following independent security certifications:

Certification
Details
**ISO/IEC 27001:2022**
Information Security Management System — KUDO upgraded to the 2022 standard, covering the full platform including KUDO AI, Marketplace, and cloud infrastructure
**SOC 2 Type 2**
KUDO has maintained SOC 2 Type 2 attestation continuously since 2021, with audits confirming consistent effectiveness of security controls over time

These certifications confirm that KUDO&apos;s security controls are not just documented but independently verified on an ongoing basis.

Q: Is KUDO GDPR compliant?
A: Yes. KUDO operates as a data processor under the GDPR. The organization using KUDO (the meeting host) is the data controller — they determine the purpose and means of processing personal data. KUDO&apos;s compliance framework includes:
Data residency: Regional hosting across US, Canada, EU, and APAC. EU-region hosting supports GDPR data residency requirements
Cross-border transfers: Governed by Standard Contractual Clauses (SCCs) where required
Retention policies: Defined data retention limits (recordings stored for 30 days)
Privacy by design: KUDO applies privacy-by-design principles across the platform
GDPR-aligned subprocessors: All third-party vendors are contractually bound to comply with privacy and security requirements

For data subject access requests, direct privacy inquiries to privacy@kudo.ai.

Q: How is my meeting data encrypted?
A:
Data in transit: All traffic between participants and KUDO servers uses TLS/SSL encryption (TCP port 443). Audio and video media is encrypted using DTLS-SRTP
Data at rest: Stored content (recordings, transcriptions) is encrypted using industry-standard algorithms (AES-128 and AES-256)
End-to-end encryption (E2EE): Available for organizations on KUDO&apos;s Managed Private Cloud plan, using the client&apos;s own encryption key for full E2EE

Q: Who can access my meeting recordings and transcriptions?
A: Access is strictly controlled:
Only the KUDO Client role (the account holder) can download recordings and transcriptions
Standard hosts, speakers, and participants cannot access recording files
KUDO&apos;s own team does not access meeting content except as required for technical support, and only with client authorization
Recordings are automatically deleted after 30 days

Q: Does KUDO use my meeting audio to train its AI models?
A: No. KUDO operates as a data processor — your meeting audio is processed to produce live translation output, but it is not used to train or improve KUDO&apos;s AI models. This is aligned with KUDO&apos;s GDPR obligations as a data processor.

Q: What regions does KUDO host data in?
A: KUDO offers regional deployments to support data sovereignty requirements:

Region
Domain
USA
`live.kudoway.com`
Europe
`live.kudoway.eu`
Canada
`live.kudoway.ca`
Asia (via China Relay infrastructure)
Separate infrastructure

Clients on EU servers have their data hosted within the European region, supporting GDPR data residency requirements. KUDO servers in different regions are not connected to each other — data does not cross regions unless explicitly configured.

Q: Does KUDO support Single Sign-On (SSO)?
A: Yes. KUDO supports SSO via SAML 2.0. Common integrations include:
Okta
OneLogin
Microsoft Active Directory via ADFS

How it works:
Users authenticate against your organization&apos;s Identity Provider (IdP)
Upon successful authentication, KUDO automatically creates or logs in the user account
User roles can be automatically provisioned based on SAML response parameters
Each KUDO server region (COM, EU, GOV, CA) requires separate SSO configuration

To set up SSO, contact KUDO support with your IdP details and a list of users who will use SSO.

Q: What access controls exist within KUDO?
A: KUDO implements role-based access control (RBAC):
Participant: View/listen access only
Speaker / Interpreter: Microphone/camera access within a specific session
Host: Session management for assigned meetings
Client: Full platform access including billing, scheduling, and reporting
Admin / DevOps: Internal KUDO infrastructure access, requiring multi-factor authentication (MFA)

Privileged access within KUDO&apos;s own infrastructure is reserved for exceptional circumstances and requires MFA compliance.

Q: Is there a Managed Private Cloud option for higher security requirements?
A: Yes. KUDO&apos;s Managed Private Cloud (KMPC) provides:
Dedicated cloud infrastructure (not shared with other customers)
24/7 infrastructure monitoring
IP whitelisting
Custom SSL certificates
Client-controlled encryption keys for end-to-end encryption
Deployable in USA, Canada, Europe, and Asia
Full GDPR compliance with dedicated infrastructure

KMPC is designed for government agencies, enterprises, and organizations with the most stringent security and compliance requirements. Deployment typically takes under two weeks. Contact sales@kudo.ai for details.

Q: How does KUDO handle security incidents?
A: KUDO maintains:
Centralized logging and continuous monitoring of platform infrastructure
Tested incident response procedures aligned with ISO 27001 requirements
Penetration testing conducted regularly
Patch management: Third-party library vulnerabilities are monitored and software is patched promptly

Customers are notified of changes affecting their security configuration (e.g., IP range updates) at least three weeks in advance.

Related Articles
Firewall and Network Configuration
KUDO Roles: Who Can Do What?
Account Administration: SSO Setup
What Is KUDO and How Does It Work?
