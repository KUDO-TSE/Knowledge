# Confirmed product facts (they win over every other source)
- Human Interpretation meetings must be moderated, one speaker at a time for the interpreters: recommend no more than 2 or 3 people on the floor at once (4 Dec 2026). Request to Speak helps. Every other KUDO meeting: recommend no more than 20 people on the floor (camera or microphone on) at once, for bandwidth and network stability (Nils, 5 Dec 2026; replaces the earlier 25).
Use these over older documents. Anything not here or in the sources: ask, don't guess.
- The KUDO bot joins 1 minute before the meeting for AI-translated meetings, 15 minutes before for Human
  Interpretation. In Zoom it waits in the Waiting Room until the organizer admits it. A KUDO meeting in Teams starts
  by itself at the Teams start time.
- AI types: "Audio + Captions" (audio delay about 2 to 8 seconds depending on the languages) and "Captions-Only".
  A speaker picks their speaking language, or Automatic when automatic detection is on.
- "Mobile Link" is the client-facing name; "WebLink" is the product/engineering term for the same thing. Onsite plan:
  48 kbps per Mobile Link listener.
- Teams: recurring meetings are supported; KUDO works on Teams mobile; Teams users count as Viewers in the
  Post-Meeting Report (the KUDO app in Teams is a built-in WebLink).
- "End Meeting" (exact label) closes a KUDO meeting for good: everyone is dropped and sees that it's closed.
- Operator: the client's own person or assigned by Meeting Services as a white-glove service. Needs the Operator
  role. One account can hold several roles but is connected in one place, in one role, at a time (a second device
  disconnects the first).
- Voting-only participants exist for hybrid votes (no microphone or speaker, to avoid echo with the room system).
- No more than 20 people on the floor (camera or microphone on) at once is the recommendation, for bandwidth and network stability (was 25 until 5 Dec 2026). Human Interpretation: 2 or 3. Large Meeting is recommended for
  broadcasting and taught as required in the RTMP and HLS lessons.
- RTMP: YouTube and Facebook only; starting a broadcast has no confirmation step (the button turns to Stop).
- RingCentral Events: enter only the Meeting ID digits from the link.
- Marketplace: shows the credits estimate and the non-refundable confirmation; free cancellation more than 72 hours
  ahead. Interpreter lead time: the sooner the better; rarer languages (for example Tigrinya, Lao, Somali) need more
  notice.
- Glossary: Recognize limit is 500 (Nils, 4 Dec 2026; it was 1,000 from 2 Dec). ON24 is still offered under that name. "Events" (folders of meetings): ignore.
- "Zoom with Marketplace" is a different product from the Zoom integration (the bot): its own course later.

# Where sources disagree, and what was decided

- **Bot join time in AI meetings (all platforms):** Confirmed by the Academy owner in November 2026: the bot joins 1 minute before the start of an AI meeting. The KUDO 69.4 release note says "a couple of minutes"; the confirmed rule is the one taught.
- **External meeting switch and platforms:** Confirmed by the Academy owner in November 2026 (screenshot of the scheduling page): the switch reads "External meeting: Using KUDO on another platform?" and the Meeting platform list is Microsoft Teams, Google Meet, Zoom and Webex. The KUDO 69.1 release note calls it "Meeting Integration"; the page label is the one taught. On 2 Dec 2026 the Academy owner confirmed External meeting is for Google Meet, Zoom and Webex, and that ON24 is a different solution: ON24 builds a widget from the KUDO Mobile Link (KUDO <> ON24 integration guide).
- **Google Meet walkthrough:** From the Academy owner's screen recording of a Google Meet session (30 November 2026): link created from meet.google.com (Create a meeting for later), AI speech translation meeting with External meeting, platform Google Meet and the Meet link; speaker languages are added to the translation languages automatically; the Host field is hidden with External meeting; the bot asks to join as "1 unverified user, KUDO AI Translator bot" and is admitted by the host; it shows a KUDO QR code as its video and posts the Mobile Link in the chat; the Mobile Link page offers Original audio and each translation language, then voice and captions. The recording itself isn't published (it shows a personal account).
- **Human Interpretation on bot platforms:** From the KUDO release notes, confirmed by the Academy owner: Human Interpretation works through the bot on Zoom and Microsoft Teams since KUDO 67.6 (May 2026, account by account), on Webex for all clients since KUDO 69.5 (26 November 2026). Google Meet: AI Translation. ON24 is taught as the widget model with manual capture and ingest (Academy owner, 2 Dec 2026).
- **Bot join time:** AI meetings: 1 minute before the start. Human Interpretation meetings: 15 minutes before. The Guide says 15 minutes for Zoom and external platforms, which are AI meetings.
- **Webex: recording and chat:** Academy owner, 2 Dec 2026: Webex recording rights are needed for the KUDO bot; the bot's email domain isn't taught. The bot can't post in the Webex chat and Webex webinars aren't supported (the bot provider's Webex documentation, which isn't named in the courses). Taught: recording allowed for the host, the host pastes the Mobile Link, a scheduled Webex Meeting.
- **External course scope:** Academy owner, 2 Dec 2026 (editorial audit): the External course becomes "KUDO bot for Google Meet and Webex". It recalls the bot model from KUDO for Zoom and teaches only what differs; ON24 stays in the Widget course. The scenario key stays external so assessment history holds.
- **Press releases:** KUDO newsroom, read 2 Dec 2026: Webex (26 Nov 2026), in-house segmentation (6 Nov 2026), glossary (9 Oct 2026), Google Meet (14 Aug 2026), speaker attribution for Zoom and Teams (July 2026). Taught: the any-platform promise, 12,000 interpreters, speaker names, ten segmenter languages, Translate as in 32 languages. Not taught: AI language counts (60+ and 80+ in different releases) and the Webex voice switching per speaker, which appears only in the page metadata.
- **Glossary tools:** Academy owner, 2 Dec 2026: "Sounds Like" no longer exists (replaced by the newer glossary actions); the "Voice Pronunciation Tool" doesn't exist yet and isn't taught or advertised. Trainees learn to set the glossary at least 24 hours before an important event.
- **Glossary limits:** Help Center (limits article, November 2026): unlimited glossaries, one per meeting; Replace and Block 500, Do-not-translate 1,000, Translate as 2,000 entries, Generate 100 per request and 1,000 per day (00:00 UTC). Recognize: 500, confirmed by the Academy owner on 4 Dec 2026 (as the platform counter and the October 2026 cheat sheet show; the Help Center limits article says 1,000).
- **Venue Audio IN:** Human Interpretation only (confirmed by Nils). Venue Audio OUT works for both.
- **Interpreter lead time:** The sooner the better; Language Services can usually do 48 hours, down to 24 hours for common pairs. Rarer languages (Tigrinya, Lao, Somali) need more notice than common ones (English, French, German, Spanish); the cancellation terms also shape it (confirmed 2 Dec 2026). The Marketplace video says 12 hours, which is outdated.
- **Teams bot join time:** Kept at about 1 minute before for AI meetings (Nils's rule and the Teams video). The Help Center article "Set up a Teams meeting with the KUDO app" says about 10 minutes: to be aligned.
- **Teams recurring meetings:** Help Center (October 2026): recurring scheduled meetings are supported. The Guide says never use them, which is outdated. Breakout rooms are still not supported.
