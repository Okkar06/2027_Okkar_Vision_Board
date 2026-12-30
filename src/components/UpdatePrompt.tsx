import { useRegisterSW } from "virtual:pwa-register/react";

/** Asks before refreshing to a new version, so nothing being typed is lost. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  if (!needRefresh) return null;
  return (
    <div className="toast turn-in" role="alert">
      <p>A fresh version is ready.</p>
      <button type="button" onClick={() => void updateServiceWorker(true)}>
        Refresh
      </button>
      <button type="button" onClick={() => setNeedRefresh(false)}>
        Later
      </button>
    </div>
  );
}
