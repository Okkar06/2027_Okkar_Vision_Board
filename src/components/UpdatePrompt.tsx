type UpdatePromptProps = { onRefresh: () => void; onLater: () => void };

/** Asks before refreshing to a new version, so nothing being typed is lost. */
export function UpdatePrompt({ onRefresh, onLater }: UpdatePromptProps) {
  return (
    <div className="toast turn-in" role="alert">
      <p>A fresh version is ready.</p>
      <button type="button" onClick={onRefresh}>
        Refresh
      </button>
      <button type="button" onClick={onLater}>
        Later
      </button>
    </div>
  );
}
