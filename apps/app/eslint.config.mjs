import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { plugin as shadcn } from "@shadcn/lint";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      "react-hooks/incompatible-library": "off",
    },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    ignores: [
      "components/docs/**",
      "components/evilcharts/**",
      "components/glossen/**",
    ],
    plugins: { shadcn },
    settings: {
      shadcn: {
        ui: "@uprevit/ui/components",
      },
    },
    rules: {
      "shadcn/no-unknown-classes": ["error", { allow: ["ph-no-capture", "tile-dots", "animate-pulse-subtle", "toaster"] }],
      "shadcn/require-static-classes": "warn",
      "shadcn/no-raw-colors": "error",
      "shadcn/no-arbitrary-values": "warn",
    },
  },
  {
    files: [
      "utils/redlineStyles.ts",
      "lib/product-tabs.ts",
      "utils/product/**/*.ts",
    ],
    plugins: { shadcn },
    settings: {
      shadcn: {
        ui: "@uprevit/ui/components",
        scanAllStrings: true,
      },
    },
    rules: {
      "shadcn/no-raw-colors": "error",
    },
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      ".source/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
];

export default eslintConfig;
