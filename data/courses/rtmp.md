# Streaming to YouTube and Facebook (RTMP)

You'll push each KUDO language as its own live stream to YouTube or Facebook.

**In short:** Pushing each KUDO language as its own live stream to social or video platforms.

**Depth expected of the client-facing team:** Set up with Support: Plan it with the client, set it up as you did in the sandbox, and hand the live part to Technical Support.

## What someone who knows this can do
- Explain RTMP and when to propose it instead of HLS.
- Check the prerequisites and tell a client the per-platform limits.
- Avoid the most common mistake: reusing a stream key.
- Run the first troubleshooting checks and decide when to hand over.

## Prerequisites and limits
- The meeting must be a Large Meeting and RTMP must be enabled on the account. No Broadcast tab means it isn't enabled: customer service.
- Rule of thumb: every broadcast runs as a Large Meeting, the meeting type optimized for one-to-many.
- YouTube and Facebook: one language per stream, three streams maximum each.
- Up to 15 stream and language combinations per meeting, at most three of them sign language.

## Setup
- Each language needs its own YouTube destination and stream key. Reusing a key interrupts the live stream.
- Settings, Broadcast, RTMP Stream on, Add RTMP Stream: casting medium, Server URL, Stream Key and language. Repeat per language.
- Start the KUDO meeting first, then the broadcast. Expect 10 to 25 seconds of delay on YouTube.
- Avoid Safari, which publishes audio only.

## Troubleshooting
- Won't start: check the URL and key, that the destination stream is active, the language channel is available, and the broadcast was started in KUDO.
- Unstable: check upload bandwidth, stop, verify URL and key, restart.

## Explaining it to a client: the key points
- Each language becomes its own YouTube stream
- So each language needs its own destination and stream key
- It needs a Large Meeting with RTMP enabled
- The meeting starts first, then the broadcast
- Viewers are 10 to 25 seconds behind: normal for streaming

## Worked example (illustrative, not a real client)
A client wants English, French and Spanish on YouTube. You check the meeting is a Large Meeting and the Broadcast tab is there, ask for three YouTube destinations with three stream keys, add one RTMP stream per language, and remind the client to start the KUDO meeting first, then the broadcast, and to expect 10 to 25 seconds of delay.

## Common mistakes
- Reusing one stream key for two languages: the stream breaks.
- Starting the broadcast before the meeting.
- Running it from Safari, which publishes audio only.

## When to hand over to Technical Support
- First RTMP setup for a client, and sign language combinations: Technical Support.

## Check yourself (with the reason)
- Q: A client wants English, French and Spanish on YouTube. How many stream keys? A: Three. One language, one destination, one key. Reusing a key interrupts the stream.
- Q: The Broadcast tab is missing in the meeting. Most likely reason? A: RTMP is off for the account, or it isn't a Large Meeting. RTMP must be enabled on the account and the meeting set to Large Meeting.
- Q: In which order do you start things? A: Meeting first, then the broadcast. The RTMP stream needs a live session to connect.

## Sources
- Explainer video: YouTube RTMP (Academy SharePoint folder, internal)
- CM Onboarding Guide V3: Product 08 Broadcast to YouTube / Facebook (Academy SharePoint folder, internal)
- [Configuring RTMP Streaming to YouTube](https://support.kudoway.com/hc/en-us/articles/40566660461847)
- [Can multiple languages share the same YouTube Stream Key?](https://support.kudoway.com/hc/en-us/articles/41128268189847)
