# KUDO for Microsoft Teams

You'll bring translation into a Teams meeting with the KUDO app and bot, from the IT setup to the recordings.

**In short:** Translation inside the Teams meeting through the KUDO app and bot, from the IT setup to the recordings.

**Depth expected of the client-facing team:** Set up: Configure it with the client and run event day.

## What someone who knows this can do
- Explain how KUDO works in Teams: a bot joins as an external guest and delivers captions and speech in the KUDO tab.
- Name what the client IT must do and send the guide on the first call.
- Add KUDO to a Teams meeting and choose the meeting type.
- Use Sync meeting, Add bot and Cancel Meeting.
- Run day one: admit the bot, fix the common audio problem, use the Mobile Link as a fallback.
- State what Teams doesn't support and what to offer instead.
- Spot the tells in a client's request that KUDO for Teams fits, and ask what settles it when they aren't enough.
- Close the meeting: end the KUDO session, download the recordings and transcripts, and read the Post-Meeting Report.

## IT first
- Send the IT guide on the first call: approval can take 24 hours or more.
- The Teams admin makes the KUDO app available to the hosts (Manage apps, KUDO, Users and groups) and checks that Org-wide app settings allow third-party apps: both must allow it. Changes can take up to 24 hours to show in Teams.
- The external-bot policy decides whether the bot waits in the lobby. The bot needs no tenant-level permissions.
- If third-party apps are off for the organization, or KUDO is blocked, nobody can add it. Attendees from other organizations follow the host's policies; anonymous attendees need app interaction on. Anyone left out still has the Mobile Link.

## Setting up
- Scheduled meetings work, including recurring meetings, on Teams desktop and mobile. Invite at least one attendee.
- Open the meeting in the Teams calendar, click Apps, search KUDO and add it. KUDO asks you to log in with an active KUDO account (the client admin account, or "Use meeting link instead") and to choose where "Meeting data will be processed in": Canada (live.kudoway.ca), Asia (asia.kudoway.com), European Union (live.kudoway.eu) or United States (live.kudoway.com). Save.
- A KUDO tab appears in the meeting. Open it: Create meeting, Meeting type Human Interpretation or AI Translation, NEXT. For AI, the Translation type is Audio + Captions or Captions-Only; it can't be changed once the meeting is created.
- Meeting settings: Speaker language(s), Translation language(s), an optional Meeting Description, Force Close KUDO Meeting (ends KUDO with Teams; otherwise a 1-hour grace period after the scheduled end), Recording and Transcript (on by default, with "Automatically record this meeting when it starts"), Mobile Link (on by default) and Audio Manager. Force Close and recording are locked once the meeting starts; Mobile Link and Audio Manager once it's created. SAVE.
- KUDO creates its meeting with the same start and end time as the Teams meeting. If the Teams meeting moves, open the KUDO tab and click Sync meeting.
- Pick the glossary before the meeting: changes during a live Teams meeting don't apply. Run a full end-to-end test before the first live event.
- Only the person who added KUDO to the meeting sees Sync Meeting, Cancel Meeting and End Meeting: the person who runs the meeting adds KUDO. If the Teams meeting is canceled, also select Cancel Meeting.
- KUDO for Teams is the full integration: the bot captures the meeting and attendees get the translation or interpretation inside Teams, in the KUDO panel. Choosing Microsoft Teams under External meeting in KUDO is a limited integration: the bot joins and captures, but there is no KUDO app in Teams, so attendees follow on the Mobile Link.
- With "Use meeting link instead", the KUDO meeting link works once: each Teams meeting needs its own KUDO link.
- An attendee doesn't see KUDO in Teams: check they're signed in with their company Microsoft 365 account (not a personal one) and not on a VPN; if it still doesn't show, sign out, clear the Teams cache and rejoin.
- Glossary: in the KUDO panel, My glossaries, the menu next to a glossary, Use for this meeting; otherwise the account default applies. Glossaries are created in the KUDO platform by users with the Client role.
- For important meetings, rehearse in the live Teams meeting with a host, a KUDO Operator, a speaker and a test attendee, and practice recovering the bot (+ Add Bot, or Restart Bot Service by the Operator) before attendees join.

## On the day
- Nothing to start in KUDO: the KUDO meeting starts by itself at the Teams start time.
- AI meetings: the bot arrives about 1 minute before the start and waits in the lobby even if the lobby is open. That is expected. The host sees "KUDO AI Translator bot" (marked Unverified) in the waiting room and clicks Admit.
- Once in, the bot shows a QR code on its video and posts in the meeting chat: "This is the KUDO AI Translator bot, which provides secure real-time speech translation and captions in this meeting", with the Mobile Link for anyone joining from a phone or another computer.
- KUDO bot timeout: the bot disconnects if no participant is detected after 10 minutes, or if it waits too long in the lobby. Click + Add bot in the KUDO tab and admit it again. If another organization hosts the meeting, their organizer admits it.
- Attendees click KUDO in the meeting toolbar: a side panel opens. After the AI notice (OK) they choose Voice and Captions separately, for example Spanish voice with English captions. The panel must stay open: opening the chat or closing the panel stops both the audio and the captions.
- No sound: match the audio device in Teams with the computer. If the panel was closed and reopened, click away and back, or reload the app.

## Limits and after
- Not supported: channel meetings, town halls, webinars, Live events, breakout rooms and Teams in a browser. Town halls and webinars use a manual setup with the Mobile Link.
- The in-app limit is 1,000 attendees; the Mobile Link takes the overflow, so share both links for big events.
- Recordings are in KUDO (Recordings & transcripts in the KUDO tab, or the Content tab of the KUDO portal), not in the Teams recording. Files are deleted after 30 days.
- Speaker names (release of July 2026): the live captions and the VTT and document transcripts name each speaker, with a timestamp per segment. Nothing to set up.
- Download them from the KUDO client account that scheduled the meeting: Previous Meetings, the session, Content, then Recordings or Transcripts (one per language). Only recorded meetings have them; allow time for processing. Missing: check the recording, the account and the processing, then KUDO Support.
- When the translation is finished, end the KUDO session with End Meeting in the KUDO app on the meeting: it stops the session and disconnects the bot.
- The Post-Meeting Report's Viewer Language Statistics count unique viewers per language channel joined through the KUDO Meeting, the Mobile Link or the KUDO Widget; the Floor count also includes anyone who only opened the language selector. Attendees who follow in the KUDO app in Teams count as Viewers: for KUDO, the app in Teams is a built-in version of the WebLink.

## Explaining it to a client: the key points
- Attendees stay in Teams and choose voice, captions or both in the KUDO panel
- KUDO joins as a bot, added by the person who runs the meeting
- Her IT approves the app and the bot policy, which takes time: start early
- On the day, someone admits the bot from the lobby
- For town halls and webinars, the Mobile Link, with Technical Support

## Worked decisions: The all-hands on Teams
Maya, internal events lead at a client (fictional), calls: "Our quarterly all-hands is in five weeks. It is a Teams meeting on everyone's calendar, about 400 colleagues, and our teams in Madrid, Lyon and Munich would follow better in their own language."

- **The first call. One word worries you: "all-hands". What do you ask?** Best answer: Is it set up as a Teams meeting, or as a town hall, webinar or Live event? (Right. The KUDO app works in scheduled meetings, recurring ones included, not in town halls, webinars or Live events.) Wrong: "Great, KUDO works in Teams: add the app to the invitation." (Too fast. Check the format, and IT hasn't approved the app yet.)
- **Two days later, Daniel, her Microsoft 365 administrator: "We keep Microsoft's default bot policy."** Best answer: Then the host admits the bot from the lobby before each meeting: whoever runs KUDO meetings must be able to admit people. (That is what the default means, said before the day.) Wrong: "Then the bot can't join your meetings." (It can: it waits in the lobby until someone admits it.)
- **Next week, Maya and her colleague Sam set it up. Maya says: "I will add KUDO to the meeting, and Sam runs it on the day."** Best answer: Let Sam add KUDO: only the person who adds it sees Sync, Cancel and End Meeting. (One owner per meeting: the person who runs it adds it.) Wrong: "Fine, anyone on the team can manage it afterwards." (Sync, Cancel and End Meeting are visible only to whoever added KUDO.); "Both add KUDO to the same meeting, to be safe." (One meeting, one owner. Have the person who runs it add it.)
- **The day. One minute before the start, Sam: "The KUDO bot is stuck in the lobby, even though our lobby is open to everyone."** Best answer: That is expected: open People, admit "KUDO AI Translator bot", and run a quick sound check. (Teams holds detected bots in the lobby even when it is open.) Wrong: "Recreate the meeting and add KUDO again." (Nothing is broken. Recreating it loses the set-up.); "Wait: it comes in by itself once the meeting starts." (It won't. After 10 minutes in the lobby it leaves; then + Add Bot.)
- **After the meeting, Maya: "The CEO wants the German recording on the intranet next month. We will grab it then."** Best answer: Download it today: the recordings are in KUDO, one per language, and deleted after 30 days. (Next month the file is gone.) Wrong: "Fine, it's in the Teams recording." (The translated recordings are in KUDO, not in Teams.); "KUDO Support can send it next month." (After 30 days the files are deleted.)

## Worked example (illustrative, not a real client)
A client runs a scheduled Teams meeting with 300 attendees next week. On the first call you send the IT guide, because app approval can take 24 hours or more. You add KUDO to the meeting, choose the AI type, set the languages and pick the glossary in advance. On the day the bot waits in the lobby, which is expected: the host admits it from People. One attendee hears nothing; matching the audio device in Teams and on the computer fixes it.

## Common mistakes
- Involving IT the day before the event.
- Treating the bot in the lobby as a fault and recreating the meeting.
- Promising KUDO for a Teams town hall or webinar in the app: these need a manual setup with the Mobile Link.

## When to hand over to Technical Support
- Bot never appears after Add bot, or the app can't be added: Technical Support with the tenant name, meeting link and a screenshot of the policy.
- Town hall, webinar, channel meeting or browser Teams: offer the manual setup with the Mobile Link and involve Technical Support before scheduling.

## Check yourself (with the reason)
- Q: The KUDO bot is waiting in the Teams lobby although the lobby is open to everyone. What is going on? A: Expected: Teams holds detected bots in the lobby, the host admits it. Teams treats it as an external bot and holds it in the lobby by default. The host admits it from People.
- Q: Which Teams setup does KUDO NOT support? A: A Teams town hall through the KUDO app. Town halls, webinars, channel meetings, Live events, breakout rooms and browser Teams aren't supported in-app. Town halls use a manual setup with the Mobile Link.
- Q: A Teams meeting with KUDO is moved to another time. What does the client do in KUDO? A: Sync meeting. Sync meeting updates the KUDO meeting and bot timing.
- Q: An attendee in the Teams meeting opens the chat while following the translation in the KUDO panel. What happens? A: The KUDO panel closes and the translated audio and captions stop until it's reopened. The KUDO panel must stay open. Moving to the chat closes it, and with it the voice and captions.
- Q: A client in Germany adds KUDO to a Teams meeting. Where should "Meeting data will be processed in" point? A: European Union (live.kudoway.eu). Choose the client's region at sign-in: European Union for a European client.
- Q: What is the in-app attendee limit, and what takes the overflow? A: 1,000, with the Mobile Link taking the overflow. 1,000 attendees in the app. The Mobile Link takes the overflow.
- Q: An attendee hears nothing in the KUDO tab. What is the first check? A: Match the audio device in Teams and on the computer. The common cause is a device mismatch between Teams and the computer.

## Sources
- Explainer video: KUDO for Teams (Academy SharePoint folder, internal)
- CM Onboarding Guide V3: Product 05 KUDO for MS Teams (Academy SharePoint folder, internal)
- [Allow the KUDO app in your Teams environment](https://support.kudoway.com/hc/en-us/articles/44072899383319)
- [Which Teams meeting types and apps support KUDO?](https://support.kudoway.com/hc/en-us/articles/43884055707031)
- [Why is the KUDO bot waiting in the lobby?](https://support.kudoway.com/hc/en-us/articles/44116343509783)
- [Why is KUDO translation playing through the wrong device in Teams?](https://support.kudoway.com/hc/en-us/articles/43884276472087)
- [Set up a Teams meeting with the KUDO app](https://support.kudoway.com/hc/en-us/articles/44074923541143)
