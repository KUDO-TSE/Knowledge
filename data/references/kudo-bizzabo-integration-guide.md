# KUDO Bizzabo integration guide

LANGUAGE ACCESS  ·  WIDGET
Integrating KUDO with Bizzabo
Add live interpretation and captions to your Bizzabo sessions.

This guide walks you through connecting the KUDO Language Access widget to a Bizzabo event so attendees can watch a session with live interpretation and captions in their own language. It has two short parts.
●  Part 1 — Set it up in Bizzabo  for the event organizer · 3 steps
●  Part 2 — Join as an attendee  for participants · 2 steps
Before you start
What you need
A published Bizzabo event with the sessions you want to interpret already on the Agenda.
A KUDO meeting created for each of those sessions. From KUDO you’ll have one KUDO source URL (the widget weblink) per session.

Part 1 · For the event organizer
Set it up in Bizzabo
1
Copy the embed script
Copy the script at the end of this guide (“The embed script”). You’ll add two details to it — your KUDO link and your Bizzabo session ID — then paste it into Bizzabo.
2
Add your KUDO link and session ID
In the script, edit only the lines between ONLY EDIT THIS AREA:
 Find the Bizzabo Session ID
In Bizzabo go to Website &amp; Mobile ▸ Agenda, open the session, and copy the 6-digit number at the end of the session URL. Paste it where the script says PLACE BIZZABO SESSION ID HERE.
 Add the KUDO source URL
Paste that session’s KUDO widget weblink where the script says PLACE KUDO SOURCE URL HERE.
Have several sessions? Repeat the line for each one (keep one entry per line, and no comma after the last). Leave everything below the DO NOT EDIT line untouched.
3
Paste the script into Bizzabo
Go to Website &amp; Mobile and click Edit Website. In the editor, open Pages, click the settings icon next to Agenda, then the code icon.
Tick “Enable Agenda code”, clear anything already in the box, and paste your finished script. Click Publish, then Save. The widget now appears under the session’s live broadcast.
Tip  Only two things ever change per session: the Bizzabo Session ID and the KUDO source URL. Everything below the “DO NOT EDIT” line stays exactly as-is.
Part 2 · For participants
Join as an attendee
1
Open interpretation
Join the Bizzabo event as an attendee. On the footer of the session, click the  Translations  or  Interpretation  button (the organizer may have named it differently).
2
Choose your language
Pick your language from the Select Language list — interpretation starts right away. Mute the original audio in the platform’s player so you only hear the interpreter.
Want the floor audio back? Choose Original Audio in the KUDO selector and unmute the player. If captions are on, click the  CC  icon for live captions in your language.

Appendix
The embed script
Copy everything below. Replace the two orange placeholders as described in Part 1, Step 2.
&lt;script&gt;
//-----------ONLY EDIT THIS AREA--------------
const sessionTable = {
  PLACE BIZZABO SESSION ID HERE: &quot;PLACE KUDO SOURCE URL HERE&quot;,  // Bizzabo Session ID : &quot;KUDO source URL&quot;
  Bizzabo_Session_ID2: &quot;External_Session_URL2&quot;,  // Ex: 4XXXXX : &quot;https://URL HERE&quot;
  Bizzabo_Session_ID3: &quot;External_Session_URL3&quot;  // last session, no comma
};
const embedHeight = &quot;500px&quot;  // widget height in pixels
//------DO NOT EDIT ANYTHING BELOW------------
const sessionMapper = (sessionID) =&gt; sessionTable[sessionID] || &quot;Error&quot;;
$(function () {
  const mainBody = document.getElementsByTagName(&quot;body&quot;)[0]
  const observer = new MutationObserver((mutations) =&gt; {
  let getURI = mutations[0].target.baseURI
  if (getURI.indexOf(&quot;agenda/session&quot;) !== -1) {
  setTimeout(function () {
  let sessionID = window.location.pathname.split(&quot;/&quot;).pop()
  sessionID = sessionMapper(sessionID)
  if (sessionID != &quot;Error&quot;) {
  if ($(&quot;.live-broadcast-footer&quot;)[0] &amp;&amp; $(&quot;.broadcast-captions&quot;).length == 0) {
  $(&quot;.live-broadcast-footer&quot;).after(
  &apos;&lt;div class=&quot;broadcast-captions&quot;&gt;&lt;iframe src=&quot;&apos; + sessionID +
  &apos;&quot; style=&quot;width:100%; height:&apos; + embedHeight + &apos;; border:0;&quot;&gt;&lt;/iframe&gt;&lt;/div&gt;&apos;
  )
  }
  }
  }, 3000)
  }
  })
  observer.observe(mainBody, { attributeFilter: [&quot;class&quot;] })
})
&lt;/script&gt;
