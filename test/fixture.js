// A small document that uses every block type, for the export tests.
export const SPEC = {
  title: 'Live captions and QR code on a third-party screen with OBS',
  subtitle: 'Technical guideline for the onsite AV team',
  doc_type: 'Technical guideline',
  language: 'English',
  sections: [
    { heading: 'Purpose and scope', markdown: 'This guide shows the AV team how to show **KUDO live captions** and the Mobile Link QR code on a room screen [S1]. Venue Wi-Fi: [[To confirm: SSID and capacity]].\n\n> **Warning:** Never put the ingest link on the screen [S2].' },
    { heading: 'What you need', markdown: '| Item | Role | Provided by |\n|---|---|---|\n| Laptop with OBS Studio | Composes the screen output | AV team |\n| HDMI cable | Laptop to projector | Venue |\n| KUDO session | Captions and QR code | KUDO [S1] |' },
    { heading: 'Setup steps', markdown: '1. Open OBS and create a scene called *Captions*.\n2. Add a **Browser** source with the captions page [S3].\n   - Width 1920, height 1080\n3. Add an **Image** source with the QR code.\n\n### Test before doors open\n- Scan the QR on a real phone [S2].\n- Check captions on the big screen.' },
    { heading: 'Signal flow', markdown: '```diagram\n{"title":"Captions on the room screen","direction":"LR","groups":[{"id":"room","label":"Room"}],"nodes":[{"id":"mixer","label":"Audio mixer","group":"room","kind":"device"},{"id":"pc","label":"Ingest laptop","kind":"computer","group":"room"},{"id":"kudo","label":"KUDO session","kind":"cloud"},{"id":"obs","label":"OBS laptop","kind":"computer","group":"room"},{"id":"screen","label":"Room screen","kind":"screen","group":"room"}],"edges":[{"from":"mixer","to":"pc","label":"Floor audio (XLR to USB)","kind":"audio"},{"from":"pc","to":"kudo","label":"Ingest","kind":"network"},{"from":"kudo","to":"obs","label":"Captions page","kind":"network"},{"from":"obs","to":"screen","label":"HDMI","kind":"video"}]}\n```' },
  ],
  to_confirm: ['SSID and capacity'],
};
