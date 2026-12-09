# Event platforms: the KUDO Widget and RingCentral

You'll put the Mobile Link on a client's website or event platform, and the KUDO tab in RingCentral events.

**In short:** The Mobile Link embedded in the client's website or event platform, fed by a manual AV ingest, and the KUDO tab in RingCentral events.

**Depth expected of the client-facing team:** Set up with Support: Plan it with the client, set it up as you did in the sandbox, and hand the live part to Technical Support.

## What someone who knows this can do
- Explain the two parts that must both run: AV ingest and the embed.
- Spot when a technical person and Technical Support are needed.
- Brief the web team on the session-specific code and placement.
- Plan the joint end-to-end test.
- Set up the KUDO widget in an ON24 webcast.
- Put the KUDO Meeting ID in the right place in RingCentral.
- Run the basic checks.

## Two parts
- The Widget is the Mobile Link language selector embedded as an iFrame. It only delivers language access: KUDO doesn't tap into the platform audio like a bot.
- Part one, AV ingest: an AV operator captures the platform audio and video with OBS Studio or VB-Cable and joins the KUDO session as a Participant. Needs a technical person, tested in advance.
- Part two, the embed: copy the Widget code from Language Access on the Overview page and give it to the web team. Place it beside the player (starting size 375 by 500 pixels), below it on mobile.

## Rules
- The code is specific to the session: every event needs a new one, and it deactivates when the session ends.
- The player and the Widget are separate audio sources: mute the player to hear only the translation. The Auto-Floor API can automate this; the iFrame alone doesn't.
- Up to 32 languages per event, spoken and sign.
- One full test with the AV operator, the web team and KUDO active at the same time.

## ON24
- ON24 isn't an External meeting platform: no KUDO bot joins. KUDO is an ON24 ISV partner integration: ON24 builds a widget from the KUDO meeting's Mobile Link.
- The client needs a KUDO account and the KUDO meeting booked with its languages.
- The audio and video reach KUDO by manual capture and ingest: a technician joins the ON24 webcast as an attendee (the Preview session, the Media Player in full screen) and sends it into the KUDO meeting through the Participant link, with OBS Studio and VB-Audio Cable (see Capture and ingest).
- In ON24 Elite: Create a webcast, then Console Builder in the left menu. The Engagement Tools Manager icon in the top menu (double-click or drag a tool to add it), then the URL tool at the bottom: a new widget appears in the console.
- Its gear, Configuration: paste the KUDO Mobile Link, choose the options for Desktop/Tablet and Mobile Phone, Save. The KUDO Language Selector shows the languages of the KUDO booking.
- Preview: the URL icon in the top menu, then Preview next to the webcast URL. Adjust the height and width so the whole dropdown is visible, then publish.
- Attendees see a KUDO tab, choose their language (spoken languages as audio, sign languages as video) and mute the main audio by hand; otherwise they hear both. Up to 32 languages per event, up to 3,000 users per language.

## Capture and ingest, step by step
- The ingest computer: an i7 processor or equivalent, 8 GB of memory (16 GB recommended), with OBS Studio and VB-Audio Cable installed.
- Sound: on Windows, in the Sound control panel, Playback: Cable Input, Set Default; Recording: Cable Output, Set Default. On a Mac, System Settings, Sound: Output VB-Cable and Input VB-Cable.
- OBS Studio: Sources, +, Display Capture (it captures what is on screen). Controls, Settings, Video: output resolution 1280x720, 30 FPS, Apply, OK. Then Controls, Start Virtual Camera.
- KUDO: join the meeting with its Participant link. Settings, Media Settings: Camera "OBS Virtual Camera", Microphone "Default - VB-Audio Cable", Speaker any device except "Cable Input"; confirm. Turn the microphone and camera on in KUDO.
- Play the source in full screen (for ON24, the Preview session in the Media Player): its audio and video now reach the interpreters or the AI in KUDO.

## Example: Bizzabo
- Each interpreted session needs a KUDO meeting and its Widget link (the KUDO source URL).
- The organizer edits KUDO's embed script: for each session, the Bizzabo session ID (the 6-digit number at the end of the session URL in Website & Mobile, Agenda) and its KUDO source URL; nothing below the "DO NOT EDIT" line changes.
- Paste it in Website & Mobile, Edit Website, Pages, the settings of Agenda, the code icon: tick Enable Agenda code, Publish, then Save. The Widget appears under the session's live broadcast.
- Attendees click the Translations or Interpretation button under the session, pick a language and mute the player; Original Audio and the CC icon bring back the floor and the captions.

## RingCentral events: the KUDO tab
- Not a bot: KUDO is an app in the right-side activity panel of a Stage, a Session or an Expo Booth, as a tab next to Chat, Polls and Q&A. AI or Human Interpretation. Attendees pick a language under Select Language and hear the translation live.
- Desktop only: the KUDO tab isn't in the RingCentral attendee app or in a mobile browser. Tell attendees to join from a computer.
- Attendees mute the stage audio, otherwise they hear the original and the translation on top of each other (the tab reminds them: "Please mute the original audio").
- RingCentral's own AI caption translation (Enterprise plan) gives captions only, from English only. KUDO adds a translated voice, several speaker languages and human interpreters.
- Two parts: the event audio and video must reach KUDO (an AV operator joins with the Participant link, virtual audio cable as mic, OBS virtual camera for video), and the KUDO tab must be enabled in RingCentral.

## RingCentral events: setup and checks
- Once per Organization: KUDO needs a paid KUDO license. In the RingCentral Organization Dashboard, Apps tab, Discover More on App Store; in the App Gallery find KUDO for Events, Install, then Install app and confirm.
- Copy the Mobile Link: the 11 or 12 digit Meeting ID at the end (https://audio-widget.kudoway.com/[Widget ID]) is the Widget ID. Paste the ID only, never the whole link.
- Virtual and Hybrid events: Event Dashboard, Venue, Stages, Sessions or Expo, edit the area, Apps, KUDO: Tab name (for example "Translation"), Widget ID, Enabled, Save. Each Stage, Session and Expo Booth is set on its own. Webinar events have one activity panel: Event Dashboard, Setup, Basics, Apps.
- Leave "Enabled in breakout rooms" off: every breakout room would get the main room's KUDO configuration. Clear RingCentral's live closed captioning (English only): KUDO brings the captions.
- Check with Preview Event: the tab shows, a language plays. No tab: not enabled or not saved. No access: wrong Meeting ID. No audio: the KUDO meeting hasn't started. Changes not applied: save again and refresh. To remove KUDO, clear Enabled on the area, or uninstall it from the Organization Apps tab.

## Explaining it to a client: the key points
- The Widget only gives attendees access to the languages
- The languages come from the program audio, which the studio sends into KUDO
- The web team places a new code for each session
- Both meet in one joint test before the event
- When something doesn't fit, Technical Support comes in

## Worked example (illustrative, not a real client)
A client streams an event on their own platform and wants languages beside the player. You explain the two parts: an AV operator captures the platform audio with OBS Studio or VB-Cable and joins KUDO as a Participant, and the web team places the session's Widget code beside the player. You book one full test with the AV operator, the web team and KUDO together, and remind them the player must be muted.

## Common mistakes
- Assuming the Widget picks up the event audio by itself.
- Reusing last month's Widget code: every session has its own.
- Testing the AV side and the web side on different days.

## When to hand over to Technical Support
- Every first Widget deployment and any ingest setup: Technical Support, with the platform name, who the AV operator is and the event date.
- Every first RingCentral event and the AV ingest: Technical Support.

## Check yourself (with the reason)
- Q: The Widget shows on the page but nothing is translated. What is missing? A: The AV ingest into the KUDO session. Without someone capturing the platform audio and sending it into KUDO, there is nothing to translate.
- Q: Can the same Widget code be reused for next month's event? A: No, the code is session-specific. Each session has its own code. Updating it's a fixed step every time.
- Q: Which tools are typically used for AV ingest? A: OBS Studio or VB-Cable. OBS Studio or VB-Cable capture the platform audio and send it into KUDO as a Participant.

## Sources
- Explainer video: Widget (Academy SharePoint folder, internal)
- CM Onboarding Guide V3: Product 03 KUDO Widget (Academy SharePoint folder, internal)
- [Embed the KUDO Widget Beside a Livestream on Your Website](https://support.kudoway.com/hc/en-us/articles/43897688162711)
- [Implement Auto-Floor API for KUDO Widget](https://support.kudoway.com/hc/en-us/articles/10726578611223)
- [Add the KUDO Widget to an ON24 webinar](https://support.kudoway.com/hc/en-us/articles/40629295397271)
- [Send Computer Audio and Video to KUDO](https://support.kudoway.com/hc/en-us/articles/40782565823895)
- Explainer video: RingCentral (Academy SharePoint folder, internal)
- [Integrating with RingCentral](https://support.kudoway.com/hc/en-us/articles/40788487466391)
