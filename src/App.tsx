import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { UpdatePrompt } from "./components/UpdatePrompt";
import { markNavigated, useHashRoute } from "./hooks/useHashRoute";
import { useStillness } from "./hooks/useStillness";
import { useTheme } from "./hooks/useTheme";
import { Journal } from "./Journal";
import { readUnlocked, saveUnlocked } from "./lib/lock";
import ChooserView from "./views/ChooserView";
import LockView from "./views/LockView";

export default function App() {
  const { profile, view, section } = useHashRoute();
  const [unlocked, setUnlocked] = useState(readUnlocked);
  const themeSettings = useTheme();
  const stillSettings = useStillness();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  const updatePrompt = needRefresh && (
    <UpdatePrompt
      onRefresh={() => void updateServiceWorker(true)}
      onLater={() => setNeedRefresh(false)}
    />
  );

  // Going back to the first page locks the journal again.
  useEffect(() => {
    if (profile) return;
    saveUnlocked(null);
    setUnlocked(null);
  }, [profile]);

  if (!profile) return <ChooserView notice={updatePrompt} />;
  if (unlocked !== profile.id) {
    return (
      <LockView
        key={profile.id}
        profile={profile}
        notice={updatePrompt}
        onUnlock={() => {
          // So the page heading takes focus from the PIN box.
          markNavigated();
          saveUnlocked(profile.id);
          setUnlocked(profile.id);
        }}
      />
    );
  }
  return (
    <Journal
      // A new key gives each person's journal its own fresh state.
      key={profile.id}
      profile={profile}
      view={view}
      section={section}
      notice={updatePrompt}
      {...themeSettings}
      {...stillSettings}
    />
  );
}
