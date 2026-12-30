import { useRegisterSW } from "virtual:pwa-register/react";
import { UpdatePrompt } from "./components/UpdatePrompt";
import { useHashRoute } from "./hooks/useHashRoute";
import { useStillness } from "./hooks/useStillness";
import { useTheme } from "./hooks/useTheme";
import { Journal } from "./Journal";
import ChooserView from "./views/ChooserView";

export default function App() {
  const { profile, view, section } = useHashRoute();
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

  if (!profile) return <ChooserView notice={updatePrompt} />;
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
