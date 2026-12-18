# Chat — status model

Chat has little status of its own. A record's status in a conversation header or on a record card is the record's, read from its module's vocabulary. The values below go in `src/modules/app/status.js` with their labels and tones; no template writes one as text.

| Dimension | Values | Label shown | Tone | Where |
|---|---|---|---|---|
| Message delivery | `sending` · `sent` · `failed` | *Sending…* · none · *Not sent* | neutral · none · error | Under the message. `sent` shows nothing: the message being there is the signal |
| Message change | `edited` · `deleted` | *Edited* · *Message deleted* | neutral | Beside the time · in place of the content |
| Upload | `uploading` · `failed` | Progress on the tile · *Upload failed* | neutral · error | The file's tile in the composer |
| Conversation read state | `unread` · `mention` · `muted` · `draft` | Bold name and count · @ mark · muted icon · *Draft:* | none (text weight and icon) | The list row |
| Promoted | `qa` · `record` | *Added to Q&A* · *Created RFI-147* | neutral, with a link | Under the message |
| Member origin | `internal` · `external` | none · the company name and *External* | neutral | Member rows, a conversation header with an outside person |
| Channel access | `open` · `private` | none · *Private* with a lock icon | neutral | Channel header, About, the row's icon |

Red appears only for *Not sent* and *Upload failed* (house rule: failed, expired, rejected). Unread uses weight and a count, not colour.
