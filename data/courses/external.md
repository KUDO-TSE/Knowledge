# KUDO bot for Google Meet and Webex

You'll take the KUDO bot from Zoom to Google Meet and Webex, and learn how each one lets it in or keeps it out.

**In short:** The KUDO bot you met in KUDO for Zoom, on Google Meet and Webex: what stays the same, what differs, and each platform's own way to let the bot in or keep it out.

**Depth expected of the client-facing team:** Set up: Configure it with the client and run event day.

## What someone who knows this can do
- Link a Google Meet or Webex meeting to KUDO with External meeting.
- Name the Google Meet and Webex settings that keep the bot out, and who owns them.
- Say what differs from Zoom: interpreters, the chat and recording on Webex.
- Run the day-of checks and avoid double audio.

## What carries over from Zoom
- This course builds on KUDO for Zoom: take that one first. The model doesn't change: the KUDO AI Translator bot joins the client's meeting by itself as a guest (an external, non-registered user), captures the audio and video for the matching KUDO meeting, and attendees follow on the KUDO Mobile Link.
- The KUDO side doesn't change either: AI speech translation meeting, the same name, date and start time, Force close meeting, "External meeting: Using KUDO on another platform?" on, the platform chosen, the join link only, automatic recording on. The bot tries to join 1 minute before the start of an AI meeting (15 minutes before an interpretation meeting), and the recordings and transcripts are in KUDO, not in the platform.
- The platform rules don't change: a standard, scheduled meeting (not a webinar, Webex Events, seminar or live stream), a new meeting, not recurring.
- What differs: interpreters (Webex takes Human Interpretation and AI meetings for all clients since November 2026, KUDO 69.5; Google Meet takes AI Translation only), the chat (on Webex the bot can't post in the chat), recording on Webex, and each platform's own way to keep guests out.
- Microsoft Teams also appears in the Meeting platform list, with limited integration: the bot joins and captures, attendees follow on the Mobile Link. The full KUDO for Teams integration has its own course. ON24 has no bot: see the Widget course.

## Google Meet
- Create the call: from Google Calendar (Add video conferencing, then the gear for Video call options) or straight from meet.google.com: New meeting, Create a meeting for later. Meet shows "Your joining info" with the link (meet.google.com/abc-defg-hij): copy it. Paste that link only, never the whole invitation text.
- Host controls: Meeting access type Open (nobody asks to join), Trusted or Restricted. With Trusted or Restricted, keep "Anyone with the meeting link can ask to join" ticked: with it off, everyone who asks, the KUDO bot included, is denied automatically.
- In KUDO: New meeting, AI speech translation meeting, the same name, date and time. AI speech & captions (voice and captions) or Captions-Only. Speaker language(s), for example English and French, with Detect language automatically on; the speaker languages are added to the translation languages by themselves (English (US), French (France)), then add the others (German). External meeting on, Meeting platform Google Meet, Meeting link: the Meet link. Recording and transcript on with "Automatically record this meeting when it starts" ticked. The Host field disappears once External meeting is on. Save: "Meeting scheduled successfully".
- The KUDO Overview then shows Meeting platform Google Meet, the Meeting link, and the "KUDO bot timeout" notice: the bot disconnects if no participant is detected after 10 minutes; Add bot or Restart bot service brings it back. KUDO language access lists the iframe widget, the Mobile Link and the QR code to download.
- On the day the host joins Meet. About 1 minute before the start the bot asks to join: Meet shows "1 waiting" at the top; open it and the request reads "1 unverified user, KUDO AI Translator bot". Admit it. With Host management on, only the host and co-hosts can admit people.
- Once in, the bot appears as "KUDO AI Translator bot", its video tile is a large KUDO QR code, and it posts in the Meet chat: "This is the KUDO AI Translator bot, which provides secure real-time speech translation and captions in this meeting. To access the meeting in the language of your choice, scan the QR code on screen. You can also join in your language directly via this link", followed by the Mobile Link.
- Attendees scan the QR code or open the link: a page "Welcome!" with the meeting name, "Please select your language" (Original audio, then each language: DE - Deutsch, EN - English, FR - Français), Join. They get the translated voice and live captions, with Voice, Captions, Audio and Leave at the bottom and Aa for the text size. On the same computer as Meet, mute the Meet tab.

## Webex
- To Webex, the KUDO bot is a guest: it doesn't sign in, so it lands with the "Unverified users" in the lobby, and the host lets it in. Everything that keeps guests out keeps the bot out.
- The lobby rule, per meeting (Advanced options, Security) within what the site allows, and per site (Control Hub, Services, Meetings, Sites, the site, Common Settings, Security, "When a meeting is unlocked"): "They can join the meeting", "They wait in the lobby until the host lets them in" (the default since Webex 43.3) or "They can't join the meeting". The last one makes meetings internal only: the bot is refused. Older sites say "Guests can join", "Guests wait in the lobby", "Guests can't join".
- Meeting lock: by default Webex meetings lock 5 minutes after the start (the admin can set 0, 5, 10, 15 or 20 and force it). Once locked, everyone waits in the lobby until the host admits them, or, if the admin chose it, no one can join: a bot that drops then can't come back. The host can unlock during the meeting.
- Organization rule (Control Hub, Services, Meeting, Settings, Meetings, Internal): "Allow all external users", "Allow external users with approved email domains", "Block external users with selected email domains" (Webex's own way to keep AI bots out, by their email domain; it replaces the Site Admin Blocked email list) or "Block all external users". It can apply to Personal Room meetings only, and settings templates can set it for one group of hosts.
- "Require login before site access" (Common Settings, Site Options) keeps every meeting to people with an account on the site: no guest, so no bot.
- Recording: the KUDO bot records the meeting to translate it, so the client's Webex must allow recording for the meeting's host. If the Webex admin has turned recording off for that host or the whole site (Control Hub, Services, Meeting, Settings), the bot can't capture the meeting. Check it with the admin, together with the guest settings.
- The chat: the bot can't post in the Webex chat. Once it's in, its video shows the KUDO QR code; the host copies the Mobile Link from the KUDO Overview and pastes it in the Webex chat for attendees on a computer.
- What the announcement says, and what you check: KUDO's Webex release (26 November 2026) promises nothing to install and no extra setup on the Webex side. That holds on a site that lets guests in and allows recording for the host. On a locked-down site, the admin opens those first: say so before the client finds out on the day.
- Use a scheduled meeting, not a Personal Room: Personal Rooms have fewer security options and can show guests a CAPTCHA. If the site doesn't let attendees join before the host, the host starts the meeting on time so the bot gets in when it arrives.
- All of these belong to the client's Webex admin; the host only picks the lobby option allowed. Bot missing: look in the lobby first (Unverified users), then whether the meeting is locked, then the site's lobby rule, then the organization's external-user rule and sign-in requirement. Bot in but no translation: the recording permission for the host.

## Explaining it to a client: the key points
- A KUDO bot joins the meeting as a guest and brings the audio to KUDO
- The KUDO meeting is linked to it: same date and start time, the platform and the meeting link
- Attendees follow with the QR code on the bot's video or the Mobile Link (the bot posts it on Meet; the host pastes it on Webex)
- The host has to let the bot in; the platform's guest settings decide it
- On the same computer, mute the meeting tab, or use a second device

## Worked decisions: The analyst briefing on Google Meet, and the partner's Q&A on Webex
Hannah, head of investor communications at a client (fictional): "We brief analysts on Google Meet every quarter. This time our bank partner hosts the CEO's Q&A on their Webex, and for that one we want real interpreters."

- **The first call. Hannah: "Last time we used Zoom. Is it the same thing on Meet and Webex?"** Best answer: The same bot and the same KUDO setup. What changes is each platform's settings, and interpreters work on Webex but not on Meet. (Start from what she knows, then name what differs.) Wrong: "Completely different: each platform has its own KUDO product." (It's the same bot and the same External meeting setup.)
- **The partner's Webex admin: "Recording is off for our hosts. The bot can join as a guest, isn't that enough?"** Best answer: The bot records the meeting to translate it: please allow recording for the host who runs the Q&A. (She can allow it for one host instead of the whole site.) Wrong: "Yes, the guest setting is enough." (Then the bot is in but captures nothing.); "Send us an admin login and we will do it." (Never ask for a client's admin login.)
- **Setting it up. The partner wants to use their host's Personal Room, "so the link never changes".** Best answer: Schedule a new meeting instead: Personal Rooms have fewer security options and can show guests a CAPTCHA. (A scheduled, standard, non-recurring meeting, as on Zoom.) Wrong: "Fine, a Personal Room works the same." (A CAPTCHA or a room rule can stop the bot.); "Fine, as long as it is recurring." (Recurring meetings aren't supported either.)
- **The day, Webex. An analyst asks in the chat where the translation link is. The bot posted nothing.** Best answer: The host pastes the Mobile Link from the KUDO Overview in the chat, and points to the QR code on the bot's video. (On Webex the bot can't post in the chat.) Wrong: "Restart bot service until it posts the link." (It never posts in the Webex chat: nothing is broken.)
- **Afterwards. Hannah: "The Webex recording only has English. Where are the other languages?"** Best answer: In KUDO: the client account that scheduled it, Content, one recording per language. (For Meet and Webex alike.) Wrong: "Ask the partner to export the Webex recording again." (The platform only has the original audio.); "They weren't recorded." (They're in KUDO when automatic recording was on.)

## Worked example (illustrative, not a real client)
A Google Meet briefing in three languages. You check it's a standard Meet call (not a live stream), that "Anyone with the meeting link can ask to join" stays on, and who hosts. In KUDO you create an AI Translation meeting at the same date and time, turn on External meeting, choose Google Meet and paste the Meet link only. On the day the host admits the KUDO bot; it shows a QR code and posts the Mobile Link, and attendees follow on a second device or mute the Meet tab.

## Common mistakes
- Pasting the whole invitation instead of the Meet link.
- Turning off asking to join: the bot is denied automatically.
- Looking for the translated recordings in Meet instead of KUDO.

## When to hand over to Technical Support
- A platform not listed, or a client admin who can't change the guest or recording settings: Technical Support before scheduling.

## Check yourself (with the reason)
- Q: A Webex meeting is set to "They can't join the meeting" for unlocked meetings. What happens to the KUDO bot? A: It's refused: let guests join, or wait in the lobby until the host lets them in. The bot joins as a guest. "They can't join the meeting" makes the meeting internal only.
- Q: Which Webex setting was built to keep AI bots out and can refuse the KUDO bot? A: Blocked email domains. In Control Hub (Services, Meeting, Settings), "Block external users with selected email domains" is Webex's way to keep AI bots out. Ask the admin to remove the bot's domain.
- Q: In a Google Meet call, the host sees "1 waiting": the request reads "1 unverified user, KUDO AI Translator bot". What does the host do? A: Admit it: it's the KUDO bot that brings the translation. The bot joins as an external, non-registered guest, so Meet marks it unverified. Admit it; once in, it shows its QR code and posts the Mobile Link in the chat.
- Q: What do attendees of a Google Meet call get from the KUDO bot to follow in their language? A: A QR code in its video tile and the Mobile Link in the Meet chat. The bot shows a large KUDO QR code as its video and posts the Mobile Link in the chat. Attendees pick their language there.
- Q: When does the bot try to join a Google Meet or Webex AI meeting? A: 1 minute before. For AI meetings the bot joins 1 minute before the start.
- Q: The client asks for Microsoft Teams in External meeting. What do they get? A: Limited integration: the bot joins and captures, attendees follow on the Mobile Link. Teams can be chosen in External meeting with limited integration (capture only). The full KUDO for Teams integration also delivers the translation inside Teams.

## Sources
- CM Onboarding Guide V3: Product 10 External Meeting Link (Academy SharePoint folder, internal)
- [Connect KUDO to Zoom, Google Meet or ON24](https://support.kudoway.com/hc/en-us/articles/40516264139415)
- [Start KUDO translation in a Zoom or Google Meet meeting](https://support.kudoway.com/hc/en-us/articles/40601760089367)
