"use client";

import { Composer, Markdown } from "@bitbaum/chatkit/react";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import styles from "../../portal.module.css";
import msgStyles from "../messages.module.css";
import { formatDateTime } from "@/lib/utils/format";
import { MESSAGE_POLL_INTERVAL_MS, MESSAGE_BODY_MAX_LENGTH } from "@/lib/config/portal";
import { PORTAL_ROUTES } from "@/lib/config/routes";
import { type ThreadDetail } from "@/lib/config/messages";
import { LoadingState } from "@/components/LoadingState";
import { AskAssistant } from "@/components/AskAssistant";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";

export default function ThreadPage() {
  const params = useParams();
  const threadId = params.threadId as string;
  const [thread, setThread] = useState<ThreadDetail | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/messages/${threadId}`);
      if (!res.ok) {
        setLoadError(true);
        return;
      }
      const data = await res.json();
      setThread(data.data);
    } catch {
      setLoadError(true);
    }
  }, [threadId]);

  useEffect(() => {
    load();
  }, [load]);

  // Poll for new messages every 30 s while the tab is focused
  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) load();
    }, MESSAGE_POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread?.messages.length]);

  async function handleSend(body: string): Promise<boolean> {
    if (!body.trim()) return false;
    // Composer has no maxLength: keep the draft and say why, rather than a 400.
    if (body.length > MESSAGE_BODY_MAX_LENGTH) {
      setSendError(`Messages can be at most ${MESSAGE_BODY_MAX_LENGTH} characters.`);
      return false;
    }
    setSending(true);
    setSendError("");
    try {
      const res = await fetch(`/api/messages/${threadId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      if (!res.ok) {
        setSendError("Failed to send. Please try again.");
        return false;
      }
      load();
      return true;
    } catch {
      setSendError("Failed to send. Please try again.");
      return false;
    } finally {
      setSending(false);
    }
  }

  if (loadError)
    return (
      <div className={styles.emptyState}>
        Could not load this conversation.{" "}
        <button
          type="button"
          onClick={() => {
            setLoadError(false);
            load();
          }}
          className={styles.retryBtn}
        >
          Retry
        </button>
      </div>
    );
  if (!thread) return <LoadingState />;

  return (
    <div className={msgStyles.threadDetail}>
      <Link href={PORTAL_ROUTES.messages} className={styles.backLink}>
        ← Back to messages
      </Link>
      <PortalPageHeader title={thread.subject} />

      {/* Who is in the room. Shown once a conversation stops being just you and
          your clinician — a patient should never have to guess that a colleague
          or an assistant can read what they write. */}
      {(thread.participants.length > 2 || thread.participants.some((p) => p.kind === "ai")) && (
        <p className={msgStyles.participants}>
          In this conversation:{" "}
          {thread.participants
            .filter((p) => !p.hasLeft)
            .map((p) => p.label)
            .join(" · ")}
        </p>
      )}

      <div className={`${styles.card} ${msgStyles.msgScroll}`}>
        {thread.messages.map((msg) => (
          // Who wrote this is resolved server-side: with more than two people in
          // a thread the client can no longer infer it from a role.
          <div key={msg.id} className={msg.mine ? styles.msgRowEnd : styles.msgRow}>
            <div className={msg.mine ? styles.msgBubbleAccent : styles.msgBubbleNeutral}>
              {msg.authorKind === "ai" ? <Markdown text={msg.body} /> : msg.body}
            </div>
            <p className={styles.msgMeta}>
              {msg.mine ? "You" : msg.authorLabel}
              {msg.authorKind === "ai" && (
                <span className={msgStyles.aiTag} title={msg.generatedByModel ?? undefined}>
                  AI
                </span>
              )}{" "}
              · {formatDateTime(msg.createdAt)}
              {msg.mine && msg.readByOthers && <span className={styles.msgRead}> · Read</span>}
            </p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className={styles.card}>
        {/* Health data: no microphone until an EU/CH, DPA-covered transcription
            route exists (see components/shared/TextBox.tsx). */}
        <Composer
          onSend={handleSend}
          sending={sending}
          placeholder="Type a message…"
          ariaLabel="Message"
          voice={false}
        />
        {sendError && <p className={styles.formErrorTop}>{sendError}</p>}
        {/* Outside the form: asking the assistant is a separate act from writing
            to your clinician, and must never be what Enter does. */}
        <AskAssistant threadId={threadId} onPosted={load} />
      </div>
    </div>
  );
}
