import { useState, type FormEvent } from "react";
import api, { errorMessage } from "../api/client";

// Small window where IT staff change their own password (opened from the top bar).
export default function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (next !== confirm) { setError("The new passwords do not match."); return; }
    setSaving(true);
    try {
      await api.post("/auth/change-password", { current_password: current, new_password: next });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err, "Could not change the password."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
         role="dialog" aria-modal="true" aria-labelledby="chgpw-title" onClick={onClose}>
      <div className="card w-full max-w-sm p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 id="chgpw-title" className="text-lg font-semibold text-ink">Change password</h2>
        {done ? (
          <>
            <p role="status" className="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Your password was changed. Use it the next time you sign in.</p>
            <div className="mt-5 flex justify-end"><button autoFocus className="btn-primary" onClick={onClose}>Close</button></div>
          </>
        ) : (
          <form onSubmit={submit} className="mt-3 space-y-3">
            {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div>
              <label htmlFor="cp-current" className="label">Current password</label>
              <input id="cp-current" type="password" autoFocus required maxLength={72} autoComplete="current-password" className="input"
                     value={current} onChange={(e) => setCurrent(e.target.value)} />
            </div>
            <div>
              <label htmlFor="cp-new" className="label">New password (6 characters or more)</label>
              <input id="cp-new" type="password" required minLength={6} maxLength={72} autoComplete="new-password" className="input"
                     value={next} onChange={(e) => setNext(e.target.value)} />
            </div>
            <div>
              <label htmlFor="cp-confirm" className="label">Confirm new password</label>
              <input id="cp-confirm" type="password" required minLength={6} maxLength={72} autoComplete="new-password" className="input"
                     value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-blue" disabled={saving}>{saving ? "Saving..." : "Save password"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
