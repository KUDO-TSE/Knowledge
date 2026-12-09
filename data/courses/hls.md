# Broadcast to another web page (HLS)

You'll reach an unlimited audience on the client's own web page with the Broadcasting widget.

**In short:** An unlimited audience on the client's own web page through the Broadcasting widget.

**Depth expected of the client-facing team:** Set up with Support: Plan it with the client, set it up as you did in the sandbox, and hand the live part to Technical Support.

## What someone who knows this can do
- Say when HLS is the right choice and how it differs from RTMP and the real-time widget.
- Walk a client through the setup steps and flag the limits up front.
- Set expectations on delay and auto-floor.

## When
- For large or unlimited audiences on the client's own page, or a platform that can't take RTMP.
- Three viewer options for Large Meetings: Real Time Widget (normal capacity, registration), Broadcasting HLS widget (unlimited viewers, about 15 to 20 seconds delay, no registration) and SmartLink.

## Setup
- Rule of thumb: every broadcast runs as a Large Meeting, the meeting type optimized for one-to-many.
- Large Meeting only. Resolution 720 at 30 fps on Configuration, then Broadcast tab, HLS on. Missing tab: customer service to enable it.
- Stream duration up to 4 hours (default 30 minutes).
- Copy Widget Code, choose Broadcasting (not Real Time) and place it inside the page body.
- Up to 9 video tiles and 50 audio language streams. Only add languages that will be used.

## Limits and live behavior
- Only on .com and .eu servers. No sign language on the HLS widget. Interpreters must publish within 15 minutes of the broadcast start.
- Start the meeting, have participants and interpreters join with mics on, then Start Broadcast.
- A channel idle for 50 seconds switches viewers to the Floor. If everyone stops publishing for 1 minute, the broadcast stops.

## Explaining it to a client: the key points
- HLS plays on her own page for an unlimited audience
- It runs 15 to 20 seconds behind live
- It needs a Large Meeting with HLS enabled
- Limits: servers, sign language, interpreters within 15 minutes

## Worked example (illustrative, not a real client)
A client expects tens of thousands of viewers on their own web page, without registration. You propose the Broadcasting HLS widget, check the account is on a .com or .eu server, set 720p at 30 fps, switch on HLS on the Broadcast tab, set the duration, and tell them to expect 15 to 20 seconds of delay. Interpreters publish within 15 minutes of the start.

## Common mistakes
- Copying the Real Time widget code instead of Broadcasting.
- Promising sign language on the HLS widget.
- Adding languages that won't be used.

## When to hand over to Technical Support
- Any HLS setup and any event over a few thousand viewers: Technical Support.

## Check yourself (with the reason)
- Q: What delay should a client expect on the HLS widget? A: About 15 to 20 seconds. Fifteen to twenty seconds behind the live session is normal.
- Q: Which meeting setting is required for HLS? A: Large Meeting. HLS only works on meetings set to Large Meeting.
- Q: Interpreters must start publishing within what time of the broadcast start? A: 15 minutes. Within 15 minutes, or their channel won't be available to viewers.

## Sources
- CM Onboarding Guide V3: Product 07 Broadcast to another Web Page (Academy SharePoint folder, internal)
- [Can KUDO stream both original audio and translated languages?](https://support.kudoway.com/hc/en-us/articles/41128351153687)
