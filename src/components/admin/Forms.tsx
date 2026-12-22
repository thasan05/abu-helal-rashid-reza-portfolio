"use client";

import { useActionState } from "react";
import { changePassword, signIn } from "@/app/admin/actions";

export function SignInForm({ redirectTo }: { redirectTo: string }) {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="stack">
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <label>Username<input name="username" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      {state.error && <p className="bad" role="alert">{state.error}</p>}
      <button className="button" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="stack narrow">
      <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
      <label>New password<span className="help">At least 12 characters.</span><input name="next" type="password" autoComplete="new-password" minLength={12} required /></label>
      <label>New password again<input name="again" type="password" autoComplete="new-password" minLength={12} required /></label>
      {state.error && <p className="bad" role="alert">{state.error}</p>}
      {state.ok && <p className="good" role="status">{state.ok}</p>}
      <button className="button" disabled={pending}>Change password</button>
    </form>
  );
}
