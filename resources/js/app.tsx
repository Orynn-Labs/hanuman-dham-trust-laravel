import "../css/app.css";

import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { createInertiaApp } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import { APP_THEME } from "./config/theme";

const appName = "Shri Rameshwar Hanuman Dham Mandir Trust";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PageModule = { default: ComponentType<any> };

createInertiaApp({
  title: (title) => (title ? `${title} | ${appName}` : appName),
  resolve: async (name) => {
    const mod = await resolvePageComponent(
      `./Pages/${name}.tsx`,
      import.meta.glob<PageModule>("./Pages/**/*.tsx")
    );
    return mod.default;

  },
  setup({ el, App, props }) {
    if (el) {
      createRoot(el).render(<App {...props} />);
    }
  },
  progress: {
    color: APP_THEME.colors.primary,
  },
});
