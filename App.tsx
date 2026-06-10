import "./global.css";
import { StatusBar } from "expo-status-bar";
import { AppProviders } from "@/providers";
import { RootNavigator } from "@/navigation";
import { initSentry, Sentry } from "@/config";

initSentry();

function App() {
  return (
    <AppProviders>
      <RootNavigator />
      <StatusBar style="auto" />
    </AppProviders>
  );
}

export default Sentry.wrap(App);
