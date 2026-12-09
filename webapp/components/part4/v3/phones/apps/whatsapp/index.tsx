"use client";

import { memo, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { formatSongClock } from "../../../clock/wall-clock";
import { contactFor, type PhoneAppProps } from "../types";
import styles from "./whatsapp.module.css";
import { follow } from "../follow";
import { TypedLyric, typedField } from "../compose";

// WhatsApp for iOS, light theme, one 1:1 chat with the seat's ex. WhatsApp
// never shows a draft in the chat, so a line lands only once it has been sung
// whole.
// - Received: while a line is being sung the ex is "typing…" — in the header
//   subtitle and as the in-chat typing bubble — and the line lands as one
//   incoming message.
// - Sent: the line is typed into the message field and lands as a green
//   outgoing bubble, its ticks grey until the next line is sent (read: blue).
// The composer is real: what the participant sends lands as an outgoing
// bubble whose ticks stay grey until a later line starts.
//
// Sources. Every glyph, the bubble images and the chat doodle are WhatsApp's
// own, exported from the iOS app's asset catalogs as shipped in the Mac
// (Catalyst) build, /Applications/WhatsApp.app (SharedModules.framework and
// Resources Assets.car, read with CoreUI): DoodleOverlay ("DoodleV2.2"),
// BubbleIncoming/Outgoing(+NoTail), NavbarBackArrow, CallVideo,
// phone-handset_Outline_24, ChatBarAttachMedia, ic_stickers, ChatBarCamera,
// ChatBarMicrophone, wds_ic_read, checkmark, IconSend, PersonalChatRoundSmall.
// Bubble slices and outsets are measured from those 2x images (body inset
// 5 pt, tail side 15 pt). Colours: #EFEAE2 chat ground, #53BDEB read ticks
// (WhatsApp design values; the asset catalog holds only AccentColor #1B934C).

const SEND_LIMIT = 80;
const PREFIX = "/part4/v0/apps/whatsapp";

type Entry = { kind: "in" | "out"; key: string; text: string; time: string; at: number; arriving: boolean; read: boolean };

type Row = Entry & { tail: boolean };

function Icon({ name, className }: { name: string; className: string }) {
  return <span aria-hidden="true" className={className} style={{ ["--src" as string]: `url(${PREFIX}/${name}@2x.png)` }} />;
}

function WhatsAppApp({ direction, seat, lines, replies, clock, shown, reducedMotion, act }: PhoneAppProps) {
  const sent = direction === "sent";
  const contact = contactFor(seat);
  const [draft, setDraft] = useState("");
  const threadRef = useRef<HTMLDivElement>(null);

  const last = lines.at(-1);
  // Whoever says the lyric types while a line is being sung; the message is sent when it ends.
  const writing = Boolean(last && !last.typed);
  const typing = writing && !sent;
  const typed = writing && sent && !draft ? last!.text : "";

  const rows = useMemo(() => {
    const landed = lines.filter((line) => line.typed);
    const startOf = new Map(lines.map((line) => [line.cueIndex, line.startMs]));
    const lastLanded = landed.at(-1)?.cueIndex;
    const entries: Entry[] = [
      ...landed.map((line): Entry => ({
        kind: sent ? "out" : "in",
        key: `l${line.cueIndex}`,
        text: line.full,
        time: formatSongClock(line.startMs),
        at: line.cueIndex,
        arriving: !sent && line.cueIndex === lastLanded,
        // Seen once a later line has been sent.
        read: line.cueIndex !== lastLanded,
      })),
      ...replies.slice(-24).map((reply): Entry => {
        const startMs = startOf.get(reply.afterCue);
        return {
          kind: "out",
          key: `r${reply.id}`,
          text: reply.text,
          time: startMs === undefined ? clock : formatSongClock(startMs),
          at: reply.afterCue + 0.5,
          arriving: false,
          // Seen once a later line starts.
          read: lines.some((line) => line.cueIndex > reply.afterCue),
        };
      }),
    ].sort((a, b) => a.at - b.at);

    return entries.map((entry, index): Row => {
      const next = entries[index + 1];
      return { ...entry, tail: !next || next.kind !== entry.kind };
    });
  }, [lines, replies, clock, sent]);

  // The chat keeps its newest message in view, as WhatsApp does.
  useLayoutEffect(() => {
    const thread = threadRef.current;
    if (!thread || !shown) return;
    follow(thread, thread.scrollHeight, reducedMotion);
  }, [rows, typing, typed, shown, reducedMotion]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim().slice(0, SEND_LIMIT);
    if (!text) return;
    act({ kind: "reply", text });
    setDraft("");
  };

  const subtitle = typing ? "typing…" : lines.length ? "online" : "last seen yesterday at 23:52";
  const firstLine = lines[0];

  return (
    <section className={styles.app} aria-label={`WhatsApp chat with ${contact.name}`} inert={!shown} data-reduced-motion={reducedMotion || undefined}>
      <header className={styles.nav}>
        <span className={styles.back}>
          <Icon name="back" className={styles.backArrow} />
          <span className={styles.backCount}>{4 + (seat % 9)}</span>
        </span>
        <span className={styles.peer}>
          <span className={styles.avatar} aria-hidden="true" />
          <span className={styles.peerText}>
            <span className={styles.peerName}>{contact.name}</span>
            <span className={styles.peerStatus}>{subtitle}</span>
          </span>
        </span>
        <span className={styles.calls}>
          <Icon name="video" className={styles.video} />
          <Icon name="phone" className={styles.phone} />
        </span>
      </header>

      <div ref={threadRef} className={styles.thread} data-feed>
        <div className={styles.rows}>
          <p className={styles.day}><span>Yesterday</span></p>
          {/* Yesterday: whoever says the song had been the one texting. */}
          <p className={styles.bubble} data-side={sent ? "out" : "in"}>
            you left your hoodie here
            <Meta time="23:41" status={sent ? "read" : undefined} />
          </p>
          <p className={styles.bubble} data-side={sent ? "out" : "in"} data-tail>
            should i just keep it
            <Meta time="23:41" status={sent ? "read" : undefined} />
          </p>
          <p className={styles.bubble} data-side={sent ? "in" : "out"} data-tail>
            Keep it. Don&apos;t text me.
            <Meta time="23:50" status={sent ? undefined : "read"} />
          </p>
          {firstLine ? <p className={styles.day}><span>Today</span></p> : null}
          {rows.map((row) =>
            row.kind === "in" ? (
              <p data-lyric key={row.key} className={styles.bubble} data-side="in" data-tail={row.tail || undefined} data-arriving={row.arriving || undefined}>
                {row.text}
                <Meta time={row.time} />
              </p>
            ) : (
              <p data-lyric key={row.key} className={styles.bubble} data-side="out" data-tail={row.tail || undefined}>
                {row.text}
                <Meta time={row.time} status={row.read ? "read" : "delivered"} />
              </p>
            ),
          )}
          {typing ? (
            <p className={styles.typing} data-side="in" data-tail aria-label={`${contact.name} is typing`}>
              <i />
              <i />
              <i />
            </p>
          ) : null}
        </div>
      </div>

      <form className={styles.composer} onSubmit={send}>
        <button type="button" className={styles.attach} aria-label="Attach" tabIndex={-1}>
          <Icon name="plus" className={styles.plus} />
        </button>
        <label className={typed ? `${styles.field} ${typedField}` : styles.field}>
          <span className={styles.visuallyHidden}>Message {contact.name}</span>
          {typed ? <TypedLyric text={typed} font="400 17px/22px var(--ios-font)" letterSpacing="-0.41px" caret="#1b934c" /> : null}
          <input
            value={draft}
            maxLength={SEND_LIMIT}
            onChange={(event) => setDraft(event.target.value)}
            enterKeyHint="send"
            autoComplete="off"
          />
          <Icon name="sticker" className={styles.sticker} />
        </label>
        {draft.trim() || typed ? (
          <button type="submit" className={styles.send} aria-label="Send">
            <Icon name="send" className={styles.sendPlane} />
          </button>
        ) : (
          <span className={styles.media} aria-hidden="true">
            <Icon name="camera" className={styles.camera} />
            <Icon name="mic" className={styles.mic} />
          </span>
        )}
      </form>
    </section>
  );
}

/** Time and ticks, bottom-right inside the bubble; an invisible twin reserves their room on the last line. */
function Meta({ time, status }: { time: string; status?: "delivered" | "read" }) {
  const content = (
    <>
      {time}
      {status ? <span className={styles.ticks} data-status={status} /> : null}
    </>
  );
  return (
    <>
      <span data-lyric-keep className={styles.metaSpace} aria-hidden="true">{content}</span>
      <span data-lyric-keep className={styles.meta}>{content}</span>
    </>
  );
}

export default memo(WhatsAppApp);
