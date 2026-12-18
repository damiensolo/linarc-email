# Chat: flows

How a person moves through Chat, as built (2026-12-18). Mirrors `spec.md`; the app map in Figma will draw the same flows.

## Where Chat is reached from

```mermaid
flowchart LR
  H[Header chat icon] --> P[Chat panel over the page]
  P -->|a row| C[Chat: that conversation]
  P -->|Open Chat| L[Chat: the list]
  M[Main menu › Communication › Chat] --> L
  R[A record: Chat button] --> RP[The record's conversation in a panel]
  RP -->|Open in Chat| C
  Q[Q&A step: From chat · View message] --> RP
  N[Notification: you were mentioned] --> C
```

## Reading and replying

```mermaid
flowchart TD
  L[List] -->|row| O[Conversation opens at the New line]
  O --> RD[It is read: the count clears]
  O -->|type, Enter| S[Message sent]
  S -->|offline| F[Not sent · Retry]
  F -->|Retry, online| S
  O -->|Reply in thread| T[Thread panel]
  T -->|Reply| TR[Reply stays in the thread; N replies under the message]
  O -->|Add a reaction| RX[Reaction pill, yours marked]
  O -->|More › Edit| E[Composer holds the text · Save] --> ED[Edited]
  O -->|More › Delete| DC{Delete this message?} -->|Delete| DL[Message deleted]
  O -->|More › Mark as unread| U[Count returns; New line moves to that message]
  O -->|More › Pin| PN[Listed under Details › Pinned]
```

## Starting a conversation

```mermaid
flowchart TD
  NM[New message] --> TO[To: one or several people]
  TO -->|Open conversation| X{Talked before?}
  X -->|yes| EX[The existing conversation]
  X -->|no| NEW[An empty conversation; it joins the list with its first message]
  NC[New channel] --> FM[Name · what it is for · people · Private]
  FM -->|Create channel| CH[The channel, composer focused]
  RB[A record's Chat button, nobody has written yet] --> FMSG[The first message creates the record conversation]
```

## From chat to the record

```mermaid
flowchart TD
  MSG[A message] -->|More › Add to RFI-142 Q&A| QA[Add to Q&A panel: step type, text, files]
  QA -->|Add as Step N| ST[Step on the RFI's Q&A, From chat · View message]
  ST --> NOTE1[Under the message: Added to the Q&A of RFI-142]
  MSG -->|More › Create a record| PR[Promote panel: Field issue · Potential change order · Daily log entry]
  PR -->|Create| REC[The record] --> NOTE2[Under the message: Created FI-012]
```

Rules that hold in every flow: chat never changes a record's status; a guest sees only what they were added to; a closed record's conversation is read-only; moving between conversations does not add a browser history entry, so Back leaves Chat.
