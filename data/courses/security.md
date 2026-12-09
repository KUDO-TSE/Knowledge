# Security, privacy and compliance

You'll answer what a client's IT, security or procurement team asks before KUDO joins their meetings.

**In short:** What an enterprise IT, security or procurement team asks before KUDO joins their meetings: certifications, GDPR, encryption, recordings, the AI and client data, regions, SSO and the Managed Private Cloud.

**Depth expected of the client-facing team:** Know: Explain what it is, who it is for and when to propose it.

## What someone who knows this can do
- Name KUDO's certifications and its GDPR role.
- Explain how meeting data is encrypted, who can reach recordings and how long they're kept.
- Answer "Do you train your AI on our meetings?" correctly.
- Explain regions, SSO and the Managed Private Cloud, and when to hand over.

## Certifications and GDPR
- ISO/IEC 27001:2022 for the whole platform, KUDO AI and Marketplace included, and SOC 2 Type 2 continuously since 2021: the controls are independently audited, not just written down.
- Under the GDPR, KUDO is the data processor and the client (the organization hosting the meeting) is the data controller.
- Regional hosting in the USA, Canada, the EU and Asia; cross-border transfers under Standard Contractual Clauses where required. Requests from data subjects go to privacy@kudo.ai.
- KUDO runs on AWS with tenant isolation. The KUDO regions aren't connected to each other: data stays in its region unless explicitly configured. EU-only processing can be set up when the infrastructure and AI providers support it: it's agreed during deployment planning.

## Encryption and recordings
- In transit: TLS on TCP 443 for signaling, DTLS-SRTP for audio and video. At rest: recordings and transcriptions encrypted with AES-128 and AES-256.
- End-to-end encryption with the client's own key is available on the KUDO Managed Private Cloud only.
- Only the Client role downloads recordings and transcriptions; hosts, speakers and participants can't. Recordings are deleted automatically after 30 days.
- KUDO staff don't access meeting content, except for technical support with the client's authorization.

## The AI and client data
- KUDO doesn't use client audio, transcripts or translations to train or improve AI models. They're processed to deliver the translation, ephemerally by default, and not kept unless the client configures it (recordings, for example).
- KUDO AI combines its own segmentation layer with third-party models: speech recognition (Microsoft Azure, Speechmatics), machine translation (DeepL, Microsoft Azure) and AI voices (Google Cloud, Microsoft Azure). A language model (Azure) is used only for optional summaries, never for the translation itself.
- Sub-processors use the data only to process it and don't store it. KUDO doesn't share personal data with third parties.

## Access: roles, SSO and the Managed Private Cloud
- Each role has its own link and rights: Client (full account access), Host (runs assigned meetings), Speaker and Interpreter (microphone and camera in a session), Participant and Viewer (listen and read). Host, interpreter and client links are never shared publicly.
- SSO with any SAML 2.0 identity provider (Okta, Azure AD, OneLogin, ADFS…), for the roles that sign in with an email and password. Viewers and WebLink viewers don't sign in, so SSO doesn't apply to them.
- SSO takes 1 to 2 weeks once the client sends its identity provider details, an SSO admin contact and the list of users. KUDO tests each identity provider, and each KUDO region needs its own configuration; a new identity provider means a new setup.
- KUDO Managed Private Cloud (KMPC): dedicated infrastructure, 24/7 monitoring, IP whitelisting, custom SSL certificates and client-controlled encryption keys, in the USA, Canada, Europe or Asia. Usually deployed in under two weeks; for governments and the strictest requirements.
- Monitoring, tested incident response aligned with ISO 27001, regular penetration tests and prompt patching. Changes to KUDO's IP ranges are announced at least three weeks ahead.

## When to hand over to Technical Support
- Security questionnaires, contract terms (DPA), SSO setup, EU-only processing and the Managed Private Cloud: Technical Support and the account team, with the client's IT or security contact.
- Requests from data subjects: privacy@kudo.ai.

## Check yourself (with the reason)
- Q: A procurement team asks which security certifications KUDO holds. What do you say? A: ISO/IEC 27001:2022 and SOC 2 Type 2. ISO/IEC 27001:2022 for the whole platform and SOC 2 Type 2 continuously since 2021.
- Q: Under the GDPR, what is KUDO's role? A: Data processor: the client is the controller. The organization hosting the meeting decides the purpose: it's the controller. KUDO processes the data for it.
- Q: A client asks: "Will you train your AI on our board meetings?" A: No: client data is never used to train or improve AI models. Client audio, transcripts and translations are processed to deliver the service only.
- Q: Who can download a meeting's recordings and transcriptions? A: The Client role only. Only the Client role (the account holder) downloads them.
- Q: Can KUDO staff listen to a client's meeting? A: No, except for technical support with the client's authorization. KUDO staff don't access meeting content, except for technical support with the client's authorization.
- Q: A government client needs end-to-end encryption with its own key. What fits? A: The KUDO Managed Private Cloud. E2EE with the client's own key comes with the Managed Private Cloud.
- Q: A client wants SSO for the thousands of viewers of a public webinar. What do you say? A: SSO covers the roles that sign in; viewers join without signing in, so SSO doesn't apply to them. Viewer and WebLink viewer roles are built for access without credentials. Requiring SSO for them is a Technical Support conversation.
- Q: How long does an SSO setup usually take? A: 1 to 2 weeks after KUDO receives the identity provider details and user list. KUDO tests and maps each identity provider: 1 to 2 weeks, depending on the client's IT.
- Q: A client on the EU servers asks whether their data leaves the EU. A: The regions are separate: data stays in its region unless explicitly configured. KUDO regions aren't connected to each other.
- Q: What is the language model (LLM) used for in KUDO AI? A: Optional meeting summaries only, never the translation. The translation chain is speech recognition, machine translation and AI voices; the LLM only writes optional summaries.
