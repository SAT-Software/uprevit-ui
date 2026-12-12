import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { plugin as shadcn } from "@shadcn/lint";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: { shadcn },
    settings: {
      shadcn: {
        ui: "@uprevit/ui/components/ui",
      },
    },
    rules: {
      "shadcn/no-unknown-classes": ["error", { allow: ["ph-no-capture"] }],
      "shadcn/require-static-classes": "warn",
      "shadcn/no-raw-colors": "warn",
      "shadcn/no-arbitrary-values": "warn",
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
      "public/pdfjs/**",
    ],
  },
];

export default eslintConfig;
