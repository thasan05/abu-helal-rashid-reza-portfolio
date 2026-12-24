"use client";

import { useActionState } from "react";
import { sendMessage, type MessageState } from "@/app/message";

export function ContactForm({ thanks }: { thanks: string }) {
  const [state, action, pending] = useActionState<MessageState, FormData>(sendMessage, {});
  if (state.sent) return <p className="form-done" role="status">{thanks}</p>;
  const v = state.values ?? {};
  return (
    <form action={action} className="contact-form">
      <label>Your name<input name="name" autoComplete="name" required maxLength={120} defaultValue={v.name} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={200} defaultValue={v.email} /></label>
      <label>Organisation <span className="optional">optional</span><input name="organization" autoComplete="organization" maxLength={160} defaultValue={v.organization} /></label>
      <label className="wide">Message<textarea name="message" rows={5} required minLength={10} maxLength={4000} defaultValue={v.message} /></label>
      <label className="trap" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="button" disabled={pending}>{pending ? "Sending" : "Send message"}</button>
    </form>
  );
}
