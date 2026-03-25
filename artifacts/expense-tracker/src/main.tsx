import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerSW } from "virtual:pwa-register";

registerSW({
  immediate: true,
  onRegistered(r) {
    r && setInterval(() => r.update(), 60 * 60 * 1000);
  },
  onOfflineReady() {
    console.log("التطبيق جاهز للعمل بدون انترنت");
  },
});

createRoot(document.getElementById("root")!).render(<App />);
