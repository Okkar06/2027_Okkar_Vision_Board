import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Mascot } from "../components/journal/Mascot";
import type { Profile } from "../data/profiles";
import { matchesPin } from "../lib/lock";

type LockViewProps = {
  profile: Profile;
  notice: ReactNode;
  onUnlock: () => void;
};

/** Asks for the PIN before a journal opens. */
export default function LockView({ profile, notice, onUnlock }: LockViewProps) {
  const input = useRef<HTMLInputElement>(null);
  const [pin, setPin] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = `Locked · ${profile.name}’s 2027`;
    window.scrollTo(0, 0);
    input.current?.focus();
  }, [profile]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (checking) return;
    if (!pin) {
      setError("Enter your PIN.");
      input.current?.focus();
      return;
    }
    setError("");
    setChecking(true);
    try {
      if (await matchesPin(pin, profile.lock)) {
        onUnlock();
        return;
      }
      setPin("");
      setError("That PIN isn’t right. Try again.");
    } catch {
      setError("This browser couldn’t check the PIN. Try a newer one.");
    }
    setChecking(false);
    input.current?.focus();
  }

  return (
    <main className="chooser">
      <Mascot className="w-32 sm:w-40" />
      <h1 className="mt-4 text-4xl sm:text-5xl">{`${profile.name}'s journal`}</h1>
      <form
        className="card mt-6 w-full max-w-xs p-5 text-left"
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
      >
        <label htmlFor="pin" className="mb-1 block font-semibold">
          PIN
        </label>
        <input
          ref={input}
          id="pin"
          className="field w-full"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={pin}
          aria-invalid={error !== ""}
          aria-describedby="pin-error"
          onChange={(event) => {
            setPin(event.target.value.replace(/\D/g, ""));
            setError("");
          }}
        />
        <p
          id="pin-error"
          role="alert"
          className="min-h-6 pt-1 text-sm text-alert"
        >
          {error}
        </p>
        <button
          type="submit"
          className="btn btn-main mt-2 w-full"
          aria-disabled={checking}
        >
          {checking ? "Opening…" : "Open journal"}
        </button>
      </form>
      <a
        href="#/"
        className="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-2"
      >
        Back to both journals
      </a>
      <div className="toasts">{notice}</div>
    </main>
  );
}
