# AI Translation and the Glossary

You'll learn the two AI types, what drives AI quality and latency, and how the Glossary briefs the AI on the client's terms.

**In short:** The two AI types, what drives AI quality, language detection and live changes, and the Glossary that briefs the AI on the client's terms.

**Depth expected of the client-facing team:** Set up: Configure it with the client and run event day.

## What someone who knows this can do
- Set speaker languages and Automatic Language Detection correctly.
- Explain why delay happens and what improves quality.
- Say what can and can't change once the meeting is live.
- Brief speakers so the AI performs well.
- Choose between Audio + Captions and Captions-Only with the one-speaker-to-many rule.
- Choose the right action for a term.
- State the limits and who can create glossaries.
- Apply a glossary to a meeting and know what happens live.
- Build a glossary in the KUDO platform from the client's materials: create it, add, import or generate terms.

## The two AI types
- Audio + Captions: one speaker, many listeners (keynotes, webinars, town halls). AI voice, captions, multilingual recordings and the AI customization tools. About 90% of clients use it.
- Captions-Only: discussions where speed matters more than voice. Lower latency, captions and transcripts, no AI speech.
- The rule: one speaker to many listeners, Audio + Captions. Everyone talks and speed matters, Captions-Only. The type is chosen when the meeting is created.

## Languages and detection
- Speaker languages are what people speak. Translation languages are what attendees hear or read.
- Automatic Language Detection: choose up to ten speaker languages when scheduling. Only those are detected, and it can't be switched on later: create a new session instead.
- Joining as a speaker: each speaker selects the language they will speak, or Automatic when the meeting has Automatic Language Detection on. Brief speakers on which one applies before the day.
- Switching isn't instant: KUDO needs several seconds and a few phrases. Speak one at a time and never change language mid-sentence. Fewer configured languages means faster detection.
- For fast panels, a technician can switch the speaker language manually instead.

## Delay and quality
- Several seconds of delay is normal: at the start, after a restart, when speakers switch language quickly, or when the connection fluctuates.
- Captions-Only has lower latency. Audio + Captions listens to the full sentence, like an interpreter, for better output: expect about 2 to 8 seconds of delay for the audio, depending on the language combination.
- The names: Audio + Captions and Captions-Only. The KUDO meeting form says "AI speech & captions" and "AI captions only", and older documents and Help Center articles may say One-Way and Interactive: same two types.
- The biggest factor is clean audio: a good microphone or headset, natural pace, little background noise, no overlapping speakers.
- Attendees can keep the original audio and read translated captions at the same time.
- Language segmentation (release of May 11, 2026): in KUDO for Teams and Zoom, and KUDO meetings with Automatic Language Detection, speech is split into shorter segments automatically. It cuts latency, especially in Arabic, Chinese or Japanese, and improves punctuation. It reduces latency, it doesn't remove it. Nothing to set up.
- KUDO's own segmenter (release of November 6, 2026) now covers ten languages, Chinese, Korean, Japanese and Russian included. It works alongside the speech recognition provider's segmenter and keeps segments short without cutting sentences: less waiting, more natural sentences, especially in panels, Q&A and discussions.
- What hurts quality most: background noise and music, microphones left on, reading a text at reading speed, and a video played through the room speakers (route its audio into the ingestion computer instead). Tell KUDO in advance if music will play.
- Humor, idioms and cultural references come out literally, and proper nouns without a glossary entry may be approximated.
- KUDO doesn't train its AI on client meetings: the audio is processed to deliver the translation only.

## Live changes
- Translation languages can be added live: Edit meeting, Update, then Restart translation service.
- Speaker languages and AI customization are locked during the live session.
- A stopped AI meeting can never be restarted.
- Choose the voice variant where relevant, such as European or Latin American Spanish.

## Glossary: the five actions
- Recognize: a term that is often misheard is recognized correctly ("KUDO", not "kudos"). Replace: corrects a spelling or enforces a preferred one ("mobilink" becomes "Mobile Link"). Block: keeps a term out of the output (a product not announced yet).
- Do-not-translate: keeps a name in its original language ("Live Insights" stays in English in a French meeting). Translate as: uses an approved translation for each language (the client's approved French title for "Client Manager"), up to 32 languages in one entry.
- Do-not-translate and Translate as work only with Audio + Captions. Human Interpretation and Captions-Only meetings support Recognize, Replace and Block.
- A Do-not-translate or Translate as term doesn't need Recognize to work. If it isn't recognized correctly in a meeting, add it with Recognize too.
- Minimum for every event: the client's company, product and presenter names.

## Glossary: the limits
- Unlimited glossaries per account, one per meeting. Only the Client role creates and edits them.
- Per glossary: Recognize 500, Replace 500, Block 500, Do-not-translate 1,000, Translate as 2,000 entries (one row = one entry, whatever the number of languages). Translate as covers 32 target languages; the other actions work in every supported language. Older screenshots and the October cheat sheet show Recognize 500: the limit is 1,000.
- Generate terms with AI: 10 to 100 terms per request, 1,000 per day for the whole account, reset at 00:00 UTC.
- Only terms in the meeting's languages apply and count: a term with English as speaking language doesn't apply in a meeting with another source language.

## Glossary: where the terms come from
- Agenda and session titles: product names, program names, event branding, so Do-not-translate.
- Speaker list: names that are hard to spell or easy to mishear, so Recognize, or Replace to enforce a spelling. Slides and handouts: acronyms and how people say them, so Replace.
- Terminology lists and style guides: approved translations, so Translate as. Briefing notes: codenames and topics that must not appear, so Block.
- Transcripts of past meetings: words misrecognized or mistranslated before. Start there: they need attention most.

## Glossary: build it in the KUDO platform
- Sign in to the KUDO platform with a Client account. In the left menu, My glossaries. Two tabs: Terms (every term, with its action, glossary and language) and Glossaries (the account's glossaries; the default one is labeled Default glossary).
- Glossaries tab, Create glossary: Glossary name (required, for example the event), Glossary description (optional, shown under the name), Save. Select the name to open it: the filters at the top show each action with its count and limit, for example Recognize 1/1,000.
- New terms, Add term: choose the Glossary action, then the Term and Speaking language (All languages by default). Replace also needs Replace with. Translate as: one row per language under Translations, Add translation for more. Pick the glossary in Add to glossary, Save. The same term for the same language can't be added twice.
- New terms, Import terms: one action per import. Download template (XLSX), fill it, then Click to upload or Or paste data directly, Add to glossary, Import. No commas, one translation per term per language, up to 12 words or 100 characters per term. Duplicates are refused row by row.
- New terms, Generate terms: Recognize, Translate as or Do-not-translate only. Speaking language (or Glossary language(s) for Translate as), Topic or industry (required), Number of terms, and optionally Add text with the agenda or script (files and URLs aren't supported yet). Review, edit or deselect each suggestion, then add them: terms already in the glossary are skipped. AI suggestions can contain errors.

## Glossary: using it in a meeting
- My meetings, open the meeting, the My glossaries tab, the menu next to the glossary, Use for this meeting. The glossary is then labeled Use for this meeting, and Terms in this meeting shows the count per action against the limit. Without a choice, the account's Default glossary applies.
- Set the glossary at least 24 hours before an important event: time to test it in a rehearsal and fix what the AI still gets wrong.
- One glossary per meeting: put all the meeting's terms in the same glossary. Set as default for all meetings changes the account default, not only this meeting.
- Zoom, Webex, Google Meet and ON24: the glossary chosen for the meeting on the KUDO platform applies automatically, nothing to set up again there.
- KUDO app in Microsoft Teams: choose the glossary in My glossaries in the KUDO meeting interface (Use for this meeting, or a default). Terms are managed in the KUDO platform, not in Teams, and live changes don't apply in Teams: finish the glossary before the meeting.
- On the other platforms, a Client can add terms during the meeting and restart translation: captions pause about five seconds.

## Explaining it to a client: the key points
- AI translation follows the speaker with a short delay: that is normal
- Quality depends first on the audio: good microphones, one speaker at a time
- The AI must know each speaker language in advance
- A glossary teaches it names and terms
- For a fast panel, captions keep up better

## Worked decisions: The product launch keynote, in AI Translation
Sofia, events director at a client (fictional): "Our launch is a keynote, one speaker after another. Our CEO speaks English, our Madrid lead Spanish, and people should hear it in French, German and Portuguese. At the end, a panel where everyone talks at once."

- **The first call. "Can the AI handle the panel if everyone speaks at once?"** Best answer: Overlapping speech lowers quality: panelists take turns, and switch language between sentences, never in the middle. (Honest, with a plan for her moderator.) Wrong: "Yes, it handles any number of people at once." (Overlapping speech is a main cause of poor quality.); "No, AI can't do panels." (It can, with turns. Captions-Only also suits fast discussions.)
- **A week later, Pablo, product marketing: "Our product name keeps coming out translated in French."** Best answer: Do-not-translate, and Recognize too if it's misheard. (Do-not-translate keeps the name; Recognize helps the AI hear it.) Wrong: "Block." (Block removes it from the output.)
- **Setting it up, three weeks before: "Automatic Language Detection is not there. We forgot to tick it."** Best answer: It can only be enabled when scheduling: create a new session with detection on. (Three weeks before, a quick fix.) Wrong: "Turn it on in the live meeting." (It can't be switched on later.); "Leave it, the AI guesses the language." (Without detection, the speaking language is whatever is selected.)
- **The day, 30 minutes in: "Our Italian partners just arrived. Can we add Italian now?"** Best answer: Yes: Edit Meeting, add Italian to the translation languages, Update, then restart the translation service. (Translation languages can change live; speaker languages can't.) Wrong: "No, nothing changes once live." (Translation languages can be added live.); "Add Italian as a speaker language." (Speaker languages are locked once the meeting begins.)
- **After the launch, Pablo: "How do we make next quarter's glossary better?"** Best answer: Start from this meeting's transcripts: they show which words were misheard or mistranslated. (The best source for the next glossary update.) Wrong: "Nothing: the AI learns by itself." (The glossary is how you teach it.)

## Worked example (illustrative, not a real client)
A panel will speak English and Spanish. You set both as speaker languages with Automatic Language Detection when scheduling, brief the speakers to take turns, pause before switching language and use a headset, and plan a rehearsal. On the day, Portuguese is requested for attendees: you add it as a translation language live.

## Common mistakes
- Configuring every possible speaker language "just in case": detection gets slower.
- Promising to switch on Automatic Language Detection after the start: it needs a new session.
- Treating a few seconds of delay after a language switch as a fault: it's normal.

## When to hand over to Technical Support
- Consistently poor output despite clean audio and a restart: Technical Support, with the time, languages and a recording.
- Glossary not applied on a platform where it should carry over: Technical Support with the meeting ID.

## Check yourself (with the reason)
- Q: How many speaker languages can be set for Automatic Language Detection? A: Up to 10. Up to ten speaker languages are chosen when scheduling, and only those are detected.
- Q: The meeting has Automatic Language Detection on. What does each speaker select when joining? A: Automatic. With Automatic Language Detection on, speakers select Automatic; without it, each selects the language they will speak. Brief them on which one applies before the day.
- Q: Which factor has the biggest effect on AI translation quality? A: The quality of the captured audio. Clean audio matters most: good mic, natural pace, no background noise, no overlapping speakers.
- Q: What can still be changed once the AI meeting is live? A: Translation languages. Translation languages can be updated live. Speaker languages and AI customization are locked.

## Sources
- Explainer video: AI meetings (Academy SharePoint folder, internal)
- [Set Up Automatic Language Detection in KUDO](https://support.kudoway.com/hc/en-us/articles/40853761949719)
- [What affects AI translation quality?](https://support.kudoway.com/hc/en-us/articles/41124339587735)
- [Why are captions or translated speech delayed?](https://support.kudoway.com/hc/en-us/articles/41124350537111)
- [Can Speaker (Source) Languages be modified after the meeting begins?](https://support.kudoway.com/hc/en-us/articles/41123952550423)
- Explainer video: Glossary (Academy SharePoint folder, internal)
- [Get started with KUDO glossaries](https://support.kudoway.com/hc/en-us/articles/44101630720663)
- [What are the limits for KUDO glossaries?](https://support.kudoway.com/hc/en-us/articles/44219832457367)
- [Which glossary action should I use for a term?](https://support.kudoway.com/hc/en-us/articles/28614844039703)
- [Create a glossary and add terms in KUDO](https://support.kudoway.com/hc/en-us/articles/44218969734423)
- [How do KUDO glossaries work in Microsoft Teams meetings?](https://support.kudoway.com/hc/en-us/articles/44133495219991)
