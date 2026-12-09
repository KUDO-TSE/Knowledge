# Onsite events and the Mobile Link

You'll get a room audience listening on their own phones, from the audio chain and the venue network to the QR code.

**In short:** A passive audience in a room listening on their own phones: the audio chain, the venue network and the QR journey.

**Depth expected of the client-facing team:** Set up: Configure it with the client and run event day.

## What someone who knows this can do
- Describe the audio chain from the mixing desk to KUDO.
- Size the venue Wi-Fi with the venue network provider.
- Explain the attendee journey and the Mobile Link settings.
- Run the pre-event checks and the 60-second test.

## Audio chain
- Mixing desk, to a USB audio interface, to a dedicated laptop joined to the KUDO session as a Participant. One laptop per translated room, on wired internet.
- The feed: one balanced audio feed of the room (usually XLR from the mixing desk) into an analog audio-to-USB interface. No video capture is needed for AI translation of a room: only the audio side of the technical specifications applies.
- Laptop: Windows 10 or macOS 13 or later, Intel Core i5 minimum, i7 recommended, 8 GB memory, Chrome preferred (Firefox or Edge also work, never Safari), 20 Mbps down and 10 up, TCP 443 and UDP 3478 open, notifications, sleep and updates off.
- Passive audience only. If the audience also speaks, it's a hybrid meeting.
- Mobile Link is the client-facing name: attendees use their phone to follow live interpretation or AI translation, with nothing to download first. WebLink is the product and engineering term for the same thing (technically, it's a web link).

## Venue network
- Involve the venue network provider early and give them the number of attendees: every listener streams audio at the same time.
- Plan 48 kbps per listener (500 listeners, about 24 Mbps of wireless capacity). Two independent internet connections with automatic failover for a large event.
- Provide wired earphones, and phone adapters (dongles) for phones without a headphone jack, at registration. Advise against Bluetooth headphones unless the venue has a 5 GHz network: Bluetooth interferes with 2.4 GHz Wi-Fi.
- The limit is airtime per access point, not internet speed: plan 35 listeners or fewer per access point with Wi-Fi 6 and OFDMA (about 11 without), never more than 80 seats per access point. A dedicated 5 GHz network, UDP allowed, no captive portal, no per-device limits. Ask for a written channel plan and test coverage in the seats.
- At onsite events: no captive portal, no per-device limits, no UDP filtering on the attendee network.

## Attendee journey
- The Mobile Link and QR are generated with every session on the Overview page. Scan, a browser page opens, pick Voice and Captions, earphones in. No app, no login.
- Voice and Captions are independent. Wired earphones are best; keep a supply at registration.
- Auto Floor (on by default) sends the original audio. Horizontal Screen Projection suits captions on a big screen. Dynamic QR suits permanent signage.
- Each session has its own Mobile Link and QR. Plan one session per block.
- Download the QR as an image or PDF for signage, printed handouts or a slide. On their phone, attendees open Caption Settings to change the font size, choose a font that is easier to read with dyslexia, and pick a light, sepia or dark theme.
- On the Welcome page, the language list starts with Floor (meeting audio): the original sound of the room. Then the bar at the bottom: the voice language, Captions, Audio on or off, Leave. (An older version of the page called the first button Language.)

## Planning the test with the client
- A short kit, a few days before. For the client's technician: the AI Audio Ingest guide (how to join, choose the audio source, confirm the captions), the onsite technical specifications (only the audio part when there's no video capture), and the Participant link, often called the ingest link.
- The ingest link is for the technician only: it sends the room's sound into KUDO. Never give it to attendees, and never put it on the QR slide. It can be shared as a short dynamic link or QR for the technician.
- For attendees: the QR code slide, the short "How to use the Mobile Link" video and the Help Center article on the Mobile Link and QR code.
- Confirm with the client before the test: do they want a recording, and should captions show on the room screen beneath the slides? Either way the attendees' link stays the same: only the setup on your side changes.
- If the XLR feed isn't ready on the test day, test with the laptop's microphone or a USB microphone. The test checks the link, the captions, the screen display and the QR code; the audio quality is confirmed on the event day with the venue's AV lead.

## Event day
- The AV team opens the Participant link on the dedicated laptop in Chrome, Firefox or Edge (never Safari), selects the USB interface as the microphone and checks KUDO receives the room audio.
- The landing page, before Join: Display Name is the name listeners see as the speaker on the Mobile Link (and on recordings), for example "Keynote"; Email can be anything, it's only for the attendance record; My language is the presenter's language (Auto detect, if it's on, suits a panel or a Q&A where speakers switch); then the AI voice others hear (Male, Female or No preference). Under Media Settings, choose the USB interface as Microphone, then Join.
- Inside the meeting, captions filling the panel prove the audio reaches KUDO. The Settings cogwheel holds Media settings (to switch the microphone) and AI voice.
- The 60-second ritual before every event: scan the QR on a real phone, choose a language, confirm audio and captions.
- No sound after scanning: first ask whether they have earphones in and the volume is up.

## Explaining it to a client: the key points
- Every listener streams audio at the same time
- About 48 kbps per listener
- The limit is listeners per access point, not internet speed
- UDP allowed, no captive portal, no per-device limits
- A channel plan and a test with the hall full

## Worked decisions: The annual conference, on attendees' own phones
Noor, conference producer at a client (fictional): "Our annual conference is in a convention center, about 800 people in the main hall and a breakout room. Speakers are on stage, the audience listens, and we do not want to hand out receivers."

- **The first call. What do you raise first?** Best answer: The venue Wi-Fi: every listener streams audio at the same time, so the venue IT must plan it with us, starting now. (The network makes or breaks an onsite event.) Wrong: "Nothing special: the phones use the venue guest Wi-Fi." (800 phones streaming at once need a planned network.)
- **Two weeks later, Raj, the venue IT manager: "We have a 1 Gbps line, so we are fine."** Best answer: Internet speed isn't the limit: listeners per access point is. 48 kbps per listener, 35 listeners or fewer per Wi-Fi 6 access point with OFDMA, a written channel plan, a test with the hall full. (Airtime per access point is the real constraint.) Wrong: "1 Gbps is plenty: 800 × 48 kbps is only about 38 Mbps." (The arithmetic is right, but the access points are what saturate.); "Ask them to double the line." (More internet speed doesn't fix airtime on the access points.)
- **Setting up the rooms, the AV team asks how the audio gets to KUDO.** Best answer: A direct feed from the mixing desk into a USB audio interface, on a dedicated laptop on wired internet, joined as a Participant: one per room. (The standard chain, one session and one laptop per room.) Wrong: "A laptop near the stage speakers, with its built-in microphone." (Room sound through a laptop microphone gives poor translation.)
- **The day, before the doors open.** Best answer: In each room, scan the QR code on a real phone, pick a language, check audio and captions. (The 60-second test catches most day-of issues.) Wrong: "Trust yesterday's test." (Test every time.); "Ask attendees to report problems at the help desk." (By then the audience has noticed.)
- **After the conference, Noor: "The Spanish count in the report looks low compared to the hall."** Best answer: The report counts unique viewers per language on the Mobile Link: people reading the big-screen captions aren't in it. (A big screen serves many people with no phone in hand.) Wrong: "The report must be wrong." (It counts what it says.); "Add the Floor count to the Spanish count." (The Floor counts everyone who opened the selector: it isn't a language.)

## Worked example (illustrative, not a real client)
A 500-seat conference in a hotel. Early on, you bring in the hotel's network provider: about 24 Mbps of wireless capacity, 35 listeners or fewer per Wi-Fi 6 access point, a dedicated 5 GHz network with UDP allowed and no captive portal. The AV team runs the mixing desk into a USB interface on a dedicated laptop on wired internet. Before each session, someone scans the QR on a real phone and checks audio and captions.

## Common mistakes
- Accepting "we have a 100 Mbps line" as proof the Wi-Fi will cope: the limit is listeners per access point.
- Putting the ingest laptop on Wi-Fi.
- Skipping the 60-second phone test before the event.

## When to hand over to Technical Support
- Venues with more than a few hundred listeners, or a venue that can't meet the network requirements: involve Technical Support early.

## Check yourself (with the reason)
- Q: An attendee at an onsite event finds the captions on their phone too small. What do you tell them? A: Change the caption display on the Mobile Link page: bigger text or dark mode. The Mobile Link page lets each attendee adjust how captions look on their own phone.
- Q: How much wireless capacity should be planned per listener? A: 48 kbps. 48 kbps per listener is the minimum in KUDO's guide, so 500 listeners need about 24 Mbps.
- Q: What usually limits how many listeners a venue Wi-Fi can serve? A: Airtime per access point. Each listener receives many small audio packets, so the limit is listeners per access point.
- Q: What should the room laptop use to connect? A: Wired internet. Wired internet, 20 Mbps down and 10 up.
- Q: An attendee scanned the QR code and hears nothing. First question? A: Do you have earphones in and the volume up?. The most common cause is no earphones or volume. No app is needed.
- Q: The audience also asks questions into microphones. What scenario is this? A: Hybrid. The onsite setup is for a passive audience. An interactive audience is a hybrid meeting.

## Sources
- Explainer video: Onsite events (Academy SharePoint folder, internal)
- CM Onboarding Guide V3: Product 02 KUDO Mobile Link (Academy SharePoint folder, internal)
- [Set up KUDO translation for an onsite event](https://support.kudoway.com/hc/en-us/articles/15106976725399)
- [Plan Wi-Fi requirements for a large event](https://support.kudoway.com/hc/en-us/articles/44597099026199)
- [What Are the KUDO Mobile Link and QR Code?](https://support.kudoway.com/hc/en-us/articles/41124477228183)
- [Why Is There No Audio After I Scan the KUDO QR Code?](https://support.kudoway.com/hc/en-us/articles/43884691886231)
