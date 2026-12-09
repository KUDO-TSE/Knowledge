# Hybrid events and the Audio Manager

You'll give the people in the room and the people on KUDO one shared meeting, with two PCs, the Audio Manager and Dante.

**In short:** Giving people in the room and people on KUDO the same meeting: two PCs bridge a venue conference system (Bosch, Televic, TAIDEN) and KUDO, one for the floor audio and video, the Audio Manager for the languages, over Dante.

**Depth expected of the client-facing team:** Set up with Support: Plan it with the client, set it up as you did in the sandbox, and hand the live part to Technical Support.

## What someone who knows this can do
- Explain the two bridges of a hybrid meeting: a participant PC for the floor audio and video, the Audio Manager PC for the languages.
- Explain what the Audio Manager does and when Hybrid is the answer.
- Choose Venue Audio IN or OUT for a client need, and say which meetings each supports.
- List what the client's AV engineer needs, and hand the routing to Technical Support.
- Explain why a hybrid vote runs as one KUDO vote for both groups, with onsite voters as voting-only participants.

## One meeting, two worlds
- The goal: people on site and people on KUDO get the same meeting, both the floor (the original speech and the video) and every interpretation language, whichever side the interpreters work from.
- Typical case: a venue with Bosch DICENTIS, Televic PLIXUS or TAIDEN that the client keeps. Interpreters can all be on site, all on KUDO, or a mix (say four booths in the room and four on KUDO): the most complex case, and it works.
- It takes two bridges, two PCs in the venue's technical room, each with its own job.

## Bridge 1: the floor (PC 1, a participant)
- PC 1 joins the KUDO meeting as an ordinary participant. It carries the floor audio and the room video, both ways. It has nothing to do with the languages.
- Room to KUDO: an audio and video to USB converter (for example Magewell USB Capture, AJA U-TAP, Blackmagic UltraStudio, Vaddio AV Bridge) brings the conference system's floor audio and the room camera in; KUDO sees them as its microphone and camera.
- KUDO to room: the PC's HDMI output carries the KUDO video and audio to the room screens and sound system (an HDMI audio extractor splits the two when needed).
- PC 1: Intel i7 or equivalent, 16 GB of RAM, a wired internet connection.

## Bridge 2: the languages (PC 2, the Audio Manager)
- KUDO Hybrid adds the Audio Manager role, which routes language channels OUT of KUDO to the room and IN from the venue for remote attendees.
- The host turns Audio manager on in the meeting form, under Advanced settings, and picks "On-Site And Online Participants Join Via KUDO" or "Online Participants Only Join Via KUDO". It can't be changed once the meeting has been created, so decide before saving: a meeting created without it has to be created again.
- Then Users, Audio Managers: + Add Audio Manager, the email, Next, the first and last name (the role is already audio_manager), Save. KUDO invites the person; the list shows Invited, with Resend. Do it before the meeting starts.
- The Audio Manager signs in to KUDO and opens the meeting: no meeting links, just Overview and Settings, with Venue audio IN and Venue audio OUT. Each screen lists the PC's audio channels (the Dante Virtual Soundcard pairs, DVS Receive 1-2 to 15-16 and DVS Transmit 1-2 to 15-16, plus any virtual cable and microphones); Edit Audio Settings gives each channel a language (on Venue audio OUT, picking a language that's already on another channel gets "language already selected"). The mapping can be done while the meeting is still scheduled. A mapping can be saved with Create Template and reused with Select template.
- Dante carries many audio channels with low delay over an ordinary network cable: PC 2 and the conference system join the same Dante network, so every language is reachable without a cable per channel. A conference system without a Dante card gets a Dante adapter.
- PC 2: Intel i7 minimum (i9 recommended), 16 GB of RAM minimum (32 recommended), two network cards (one for the internet, one for Dante), Dante Virtual Soundcard (it turns the PC into a Dante device) and Dante Controller (the routing grid).

## IN and OUT
- Venue Audio IN brings the booths working in the room into KUDO: in Dante Controller the conference system sends, PC 2 receives; in KUDO each language is matched to its Dante receive channel, Save, then Publish All (each shows LIVE; Unpublish All takes them off). Ch 00 stays the Floor, from KUDO. Human Interpretation only.
- Venue Audio OUT sends the booths working on KUDO to the room: PC 2 sends, the conference system receives; in KUDO each language (the Floor too, if the room needs it) is matched to its Dante transmit channel, Save, then Subscribe on each line (it turns to Unsubscribe). It also feeds PA systems, recorders or listening devices. AI and Human Interpretation.
- The Audio Manager is a technical person, usually the AV engineer, running Dante Virtual Soundcard on Windows (WDM, 16 by 16 channels) on a wired connection. The browser tab stays open all meeting.

## Votes in a hybrid meeting
- Why it matters: with two voting systems, one in the hall and one online, the client gets two sets of results to add together by hand. That is heavy work, and it isn't live: the meeting pauses while the votes are counted.
- One vote for everyone: KUDO gives both groups one voting solution, with one set of results, live. remote attendees vote in the KUDO Live interface, onsite attendees vote in the KUDO app on their phone.
- Onsite voters join as voting-only participants: the same features as a participant, but no microphone and no speaker. They use the room's conference system to speak and listen, so there is no echo or feedback if both microphones were opened.

## Hand over
- The first Dante routing is a technical project, not a day-of setup: involve KUDO Technical Support from the start.
- Test everything together in the real venue, channel by channel, IN and OUT, at least 30 minutes before go-live.
- During the event: the AV team runs PC 1 (the floor) and the Audio Manager runs PC 2 (the languages), the KUDO Host runs the meeting, with a direct line between them.

## Explaining it to a client: the key points
- KUDO and the venue sound system are bridged, so both sides follow the same assembly
- The floor reaches online delegates through KUDO, and the languages reach the room
- Venue Audio IN (Human Interpretation only) and OUT link the two systems
- The venue's AV engineer runs the connection, over Dante
- Technical Support prepares it: hand over early with the system, the AV contact and the date

## Worked decisions: The general assembly, in the room and online
Clara, head of conferences at a client (fictional): "Our general assembly is in our plenary hall, with our Televic system and four booths. This year half the delegates join online, and they must speak too. Two interpreters will work from home."

- **The first call. What is this, and what do you do?** Best answer: A hybrid meeting: a participant PC for the floor, the Audio Manager for the languages over Dante. I bring in Technical Support now. (Right scenario, right hand-over, early.) Wrong: "The Mobile Link on delegates' phones." (Online delegates must speak and be heard in the hall: that is hybrid.); "Send them the Help Center article and let their AV team do it the day before." (A first routing is a technical project with Technical Support.)
- **A week later, Marc, the AV engineer: "Can the Audio Manager PC run on the venue Wi-Fi?"** Best answer: Wired Ethernet for Dante, and a second network card for the internet. (Dante needs a stable wired network and clock.) Wrong: "Wi-Fi is fine if the signal is strong." (Avoid Wi-Fi for Dante.)
- **Setting it up: which goes where?** Best answer: Venue Audio IN brings the four booths in the hall into KUDO; Venue Audio OUT sends the two remote interpreters to the hall. (IN for booths in the room (interpreters only), OUT for KUDO languages to the room.) Wrong: "Venue Audio OUT for everything." (The booths in the room come in through IN.); "The floor PC carries the languages too." (PC 1 carries the floor only. The Audio Manager carries the languages.)
- **The day, during a vote: "The French channel just dropped for the online delegates."** Best answer: The Audio Manager reopens Audio Manager, restarts Dante Virtual Soundcard and checks the subscriptions. (The documented steps for unstable routing.) Wrong: "Stop the meeting and start again." (That stops every language for everyone.); "Ask the French interpreters to speak louder." (It's a routing problem.)
- **After the assembly, Clara: "Next year, can our AV team do it without you?"** Best answer: Yes: the same computers and routing, the readiness list, and a test in the hall. We stay one call away. (The first routing is the project; the next ones are a checklist.) Wrong: "No, KUDO must always set it up." (Once routed and tested, the client's AV team runs it.); "Yes, and no test is needed next time." (Always test every channel in the hall.)

## Worked example (illustrative, not a real client)
A parliament-style venue keeps its Bosch DICENTIS system and wants remote delegates. You recognize a Hybrid case, explain the Audio Manager role and Venue Audio IN and OUT, and that two PCs in the technical room do the work: one joined as a participant for the floor audio and the room video, the Audio Manager for the languages over Dante. You collect the conference system brand, whether Dante is available, where the booths will be (room, KUDO or both), the AV contact, the date and the languages, and bring in Technical Support from the start. The joint test runs in the venue at least 30 minutes before go-live.

## Common mistakes
- Trying to configure the Dante routing yourself on the first call.
- Offering Venue Audio IN for an AI meeting.
- Treating the first routing as a day-of setup.
- Expecting the Audio Manager to carry the floor audio and the room video: that is the participant PC.

## When to hand over to Technical Support
- Any Hybrid request: Technical Support, with the conference system, whether Dante is available, the AV contact and the date.

## Check yourself (with the reason)
- Q: A client wants onsite interpreter booth audio sent into KUDO for an AI meeting. Is that possible? A: No: Venue Audio IN is for Human Interpretation only. Venue Audio IN works only for Human Interpretation. Venue Audio OUT works for both.
- Q: In a hybrid meeting, what carries the floor audio and the room video into KUDO? A: A PC joined as a participant, with an audio and video to USB converter. PC 1 joins as a participant: the converter makes the floor audio and room camera its microphone and camera. The Audio Manager only handles the languages.
- Q: Who usually acts as Audio Manager? A: The client's AV engineer. A technical person, usually the AV engineer or conference system operator.
- Q: What is your role on a first Hybrid deployment? A: Spot it, brief Technical Support, stay in the loop. Hybrid is a hand-over scenario: the first routing is a technical project for Technical Support.

## Sources
- Explainer video: Hybrid (Academy SharePoint folder, internal)
- CM Onboarding Guide V3: Product 06 KUDO Hybrid (Academy SharePoint folder, internal)
- [What is Audio Manager used for?](https://support.kudoway.com/hc/en-us/articles/41125660822423)
- [What is the difference between Venue Audio IN and Venue Audio OUT?](https://support.kudoway.com/hc/en-us/articles/41125655990807)
- [Route KUDO Translation Audio to a Dante Network](https://support.kudoway.com/hc/en-us/articles/40782661072279)
- [Receiving Interpreter Booth Audio Via Dante](https://support.kudoway.com/hc/en-us/articles/40563161655319)
