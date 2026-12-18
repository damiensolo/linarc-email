# Chat: demo guide

A walk through the redesigned Chat for a design review or a client session. About ten minutes. Each step names what to click and what should appear, in the screen's own words. `scripts/interact-chat.mjs` runs the same steps and must pass before a session.

**Start:** `yarn dev`, open `http://localhost:5173/?p=chat-home`. The sandbox bar (the gear in the top nav) has the role picker, **Simulate event** and **Reset demo data**. The demo's clock is Friday 16 October 2026, 10:30. Start as **GC project manager** (Sarah Jenkins).

## 1. The list (1 min)

1. The list has three sections: **Direct messages**, **Channels**, **Records**. Nothing is open: *Select a conversation to read it here.*
2. Point at the rows: a count for unread, **@** where you were mentioned, a bell with a line through it on a muted channel.
3. Click **Unread (5)**. Only conversations with something new stay. Click **All**.
4. Type `isolators` in *Search people, channels and messages*. **Dave Miller** stays: search reads message text, not only names. Clear it.

Say: today this is one flat list where a person, a file and an activity look the same.

## 2. Read and reply (2 min)

1. Click **Field coordination**. The **New** line marks where you stopped reading; Carlos's message mentions you.
2. Type `Pour confirmed for 6 am.` and press Enter. It appears at the end; the row reads *You: Pour confirmed for 6 am.*
3. Point at the message and click **Add a reaction**, then 👍.
4. On *Morning. Concrete pump on the north side…* click **Reply in thread**. The **Thread** panel opens beside the conversation. Type `Hardware is on the 10 am truck.`, press Enter. The message now says **3 replies**. Close the panel.
5. On your own message open **More actions** › **Edit**, add ` Gate 2.`, **Save**. It is marked *Edited*.
6. **More actions** › **Pin**. Open the conversation's **More** › **View details** › **Pinned**: it is listed, with *Show in conversation*.
7. On Carlos's last message, **More actions** › **Mark as unread**. The row's count comes back.

## 3. Start a conversation (1 min)

1. **New message**. In **To** type `Ray`, choose **Ray Castellano**, click **Open conversation**. If you had talked before, it would open where you left it.
2. **New channel**. Name `Level 4 pour`, **Create channel**. It opens and joins the list.
3. **More** › **Mute**. The menu now offers **Unmute**.

## 4. Chat and the record (3 min)

This is the part a general chat app cannot do.

1. Under **Records** click **RFI-142**. The header carries the RFI's status and **Open RFI-142**; the second line says *Includes people outside Vanguard Construction Group*, and Ray's messages are tagged *External*.
2. On Carlos's message (*We have the track down on both sides…*) open **More actions** › **Add to RFI-142 Q&A**. The panel reads *Files Carlos Reyes's chat message as Step 3 of the RFI's Q&A, linked to the message. Nothing is sent.* Click **Add as Step 3**. Under the message: *Added to the Q&A of RFI-142*.
3. On Sarah's message open **More actions** › **Create a record**. **Record type** starts on **Field issue** (an RFI is raised from the RFI log). Click into **Description** and out, choose **Assigned to** Carlos Reyes, **Create field issue**. Under the message: *Created FI-012*.
4. Click **Open RFI-142**, then the **Q&A** tab. Step 3 says **From chat · View message**. Click it: the RFI's own **Chat** panel opens on that message. It is the same conversation, not a copy: send `Lead board is on site Monday.` here and it is in Chat too.

## 5. Catch up (1 min)

Open **MEP coordination** (9 unread). Above the **New** line, **Catch up** lists what was *Decided*, what is *Still open* and what was *Asked of the team*, each with **Source** leading to the message.

## 6. The field and people outside (2 min)

1. Sandbox › **Simulate event** › *Chat: go offline (messages do not send)*. Send `Crane is booked.` in any conversation: it is kept with **Not sent** and **Retry**. Fire *Chat: back online*, click **Retry**.
2. Switch the role to **Subcontractor (guest)**. No **New channel**; the list holds only what Dave was added to (**Level 3 framing**, his direct messages), none of the internal channels.
3. Switch to **General superintendent** (Carlos Reyes). Narrow the window to a phone: the list, then one conversation with a back arrow, then the panel, one at a time.
4. As **GC project engineer**, open **RFI-131** under Records: the record is closed, so the conversation can be read but not written in.

## Not in this build

Searching inside one conversation, the Chat button on submittals, change orders and drawings, a line in the conversation when its record changes status, online status and typing. See `../prototypes/chat-home.md`.
