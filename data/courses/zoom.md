# KUDO for Zoom

You'll add AI translation next to a Zoom meeting. A bot listens in Zoom, and attendees follow on the Mobile Link.

**In short:** AI translation next to a Zoom meeting: a bot listens in Zoom, attendees follow on the Mobile Link.

**Depth expected of the client-facing team:** Set up: Configure it with the client and run event day.

## What someone who knows this can do
- Explain the two-platform model: Zoom stays Zoom, attendees use the Mobile Link.
- Create the Zoom meeting by the three rules and fix the encryption setting.
- Name the Zoom admin settings that block the bot.
- Link the meeting in KUDO and run the day-of checks.

## How it works
- A KUDO bot joins the Zoom meeting as an external participant and listens. Attendees open translation in the KUDO Mobile Link, on a phone or a second tab.
- KUDO for Zoom works with AI Translation and, since May 2026 (KUDO 67.6), with Human Interpretation too, through the same bot with video and screen sharing. It's switched on account by account: check it's on for the client before you promise interpreters.

## In Zoom
- Three rules: a standard Meeting (not a Webinar), a new Meeting ID (not the Personal Meeting Room), not recurring.
- End-to-end encryption must be off: choose Enhanced encryption, otherwise the bot can't capture audio.
- What blocks the bot: "Only authenticated users can join", the waiting room (the host must admit it), and recording permissions. Zoom treats the bot as a recorder; to auto-approve, allow recording to computer files, allow external participants to record and auto-approve recording permissions. Greyed-out options mean an admin locked them.

## In KUDO
- New meeting, then "AI speech translation meeting": the same name, date and time as in Zoom. Tick "Force close meeting" so KUDO ends with Zoom; otherwise it stays open for the 1-hour grace period.
- Translation type: "AI speech & captions" or "Captions-Only". It can't be changed once the meeting is created. Speaker language(s) with "Detect language automatically" (a little latency when the speaker switches language), then the translation language(s).
- Turn on "External meeting: Using KUDO on another platform?", choose Zoom as the Meeting platform and paste the full Zoom join link (it carries the passcode) in Meeting link. The switch is locked once the meeting is created, and the Host field disappears. No Zoom option: ask the Client Manager.
- Recording and transcript: tick "Automatically record this meeting when it starts". Check both show the same time zone, especially with a VPN. The glossary chosen on KUDO carries over automatically.

## On the day and after
- Nothing to start in KUDO: the KUDO meeting starts by itself when the Zoom meeting starts, so the host stays in Zoom. The bot joins by itself as an external, non-registered user, captures the audio and video and sends them to KUDO. The bot tries to join 1 minute before the start; with a waiting room on, the host admits it.
- In Zoom the host sees "KUDO AI Translator bot is requesting to record to computer": tick "Apply these permissions to all future requests in this meeting" and Approve. Without approval the bot hears nothing.
- Once in, the bot shows a QR code on its video and posts the Mobile Link in the Zoom chat. On the Mobile Link page attendees pick a language and Join, then choose voice and captions separately (for example hear German, read English), next to Zoom.
- KUDO bot timeout: the bot disconnects if no participant is detected after 10 minutes. Missing bot: Add bot. Disconnected: Restart bot service. Both are on the KUDO Overview.
- Speaker names (release of July 2026, Zoom and Microsoft Teams): KUDO picks up each speaker from the platform, shows their name next to the live captions, and the VTT and document transcripts carry a timestamped speaker header per segment. Nothing to set up. Useful for long meetings, decisions and audits: who said what, and when.
- Bot won't join: check the link, that the schedules match, recording permissions, and host approval. Last step: a new Zoom meeting, reconnected.
- Afterwards: ending the Zoom meeting closes KUDO when Force close meeting is ticked. The multilingual recordings are in KUDO, not Zoom: log in to the KUDO client account, open the meeting, Content, Recordings & transcripts, then Download (they appear 15 to 20 minutes after the end and are kept 30 days).

## Explaining it to a client: the key points
- KUDO joins Zoom as a bot that listens and translates
- It needs a standard, new, non-recurring meeting, not a Personal Meeting Room
- Encryption must be Enhanced, not end-to-end
- The host lets the bot in and approves its recording request
- Partners listen through the Mobile Link: no app, no Zoom account

## Worked decisions: The partner webinar on Zoom
Lucas, partner marketing manager at a client (fictional): "We run a monthly partner webinar on Zoom, always from my Personal Meeting Room, with the same link every month. Our partners in Brazil and Japan struggle to follow in English."

- **The first call. What do you tell Lucas first?** Best answer: KUDO works with Zoom, with three changes: a standard Meeting, a new meeting each time instead of the Personal Meeting Room, and not recurring. (The good news, then the three rules, before anything is built.) Wrong: "Fine: paste the webinar link into KUDO and the bot will join it." (A Zoom Webinar, the Personal Meeting Room and a recurring meeting all stop the bot.); "Zoom doesn't work with KUDO: move to Teams." (It does, with a standard Meeting.)
- **Two days later, Aiko, his Zoom admin: "We will not allow external participants to record across the account."** Best answer: The bot still works: on the day, the host approves its recording request by hand. (Auto-approval is a convenience, not a requirement.) Wrong: "Then KUDO can't work on your Zoom." (It can. The host approves the request each time.); "Turn on end-to-end encryption instead." (That stops the bot from capturing audio. Enhanced encryption is the right one.)
- **Setting it up, Lucas: "I copied the meeting ID from Zoom into KUDO. Done?"** Best answer: Paste the full Zoom join link instead: it carries the passcode. And keep the same date and time as in Zoom. (A wrong link and mismatched schedules are the first reasons the bot doesn't join.) Wrong: "That is fine, KUDO finds the meeting." (The bot needs the full join link.)
- **The day. Two minutes in: "The bot is in our meeting, but nobody gets any translation."** Best answer: Has the host approved the bot's recording request? (Zoom treats the bot as a recorder: without approval it hears nothing.) Wrong: "Use Add bot." (Add bot is for a missing bot. This one is in.)
- **Five weeks later, Lucas: "Can you send me the Japanese recording?"** Best answer: After 30 days the files are deleted. Next time, download them on the day from KUDO. (Honest, and he won't lose the next one.) Wrong: "It's in your Zoom cloud recordings." (The translated recordings are in KUDO, not Zoom.); "KUDO Support can restore it." (Deleted after 30 days.)

## Worked example (illustrative, not a real client)
A client wants KUDO on a Zoom webinar. You explain that KUDO needs a new, standard, non-recurring Zoom Meeting, with Enhanced encryption rather than end-to-end. In KUDO you create the AI meeting with the same title and time, paste the full invite link and put the Mobile Link in the invitation. On the day the host admits the bot and approves its recording request.

## Common mistakes
- Using the Personal Meeting Room or a recurring meeting.
- Leaving end-to-end encryption on: the bot can't capture audio.
- Forgetting the recording approval: the bot is in the meeting but hears nothing.

## When to hand over to Technical Support
- Bot still refused after the four checks and a new meeting: Technical Support with the Zoom account type and a screenshot of the admin settings.

## Check yourself (with the reason)
- Q: Which Zoom setting stops the KUDO bot from capturing audio? A: End-to-end encryption. With end-to-end encryption on, the bot can't capture audio. Use Enhanced encryption.
- Q: Which Zoom meeting is right for KUDO? A: A new, standard, non-recurring Meeting. Standard Meeting, new Meeting ID, not recurring.
- Q: A Zoom attendee wants to hear German but read English. Where is that set? A: On the Mobile Link page: voice and captions are chosen separately. On the Mobile Link page attendees pick a language and Join, then choose voice and captions separately, next to Zoom.
- Q: The client wants KUDO to stop when they close their Zoom meeting. What do you set? A: Tick "Force close meeting" when you create the KUDO meeting. With "Force close meeting" KUDO ends with Zoom. Without it, the KUDO meeting stays open for the 1-hour grace period.
- Q: The KUDO meeting was started early and nobody joined Zoom for a while. The bot is gone. Why, and what do you do? A: The bot disconnects when no participant is detected for 10 minutes: use Add bot or Restart bot service. The KUDO bot timeout is 10 minutes without a participant. Add bot or Restart bot service brings it back.
- Q: How do Zoom attendees follow the translation? A: In the KUDO Mobile Link, on a phone or second tab. Through the Mobile Link or its QR code: no login, no app, no Zoom account needed.

## Sources
- Explainer video: KUDO for Zoom (Academy SharePoint folder, internal)
- CM Onboarding Guide V3: Product 04 KUDO for Zoom (Academy SharePoint folder, internal)
- [Connect KUDO to Zoom, Google Meet or ON24](https://support.kudoway.com/hc/en-us/articles/40516264139415)
- [Why is the KUDO Bot not joining my Zoom meeting?](https://support.kudoway.com/hc/en-us/articles/41125087550487)
- [Why is the KUDO AI Bot requesting recording permissions in Zoom?](https://support.kudoway.com/hc/en-us/articles/41124967575447)
