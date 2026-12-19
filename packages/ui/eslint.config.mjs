import tseslint from "typescript-eslint";
import { plugin as shadcn } from "@shadcn/lint";

const eslintConfig = [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: { shadcn },
    settings: {
      shadcn: {
        ui: "@uprevit/ui/components",
      },
    },
    rules: {
      "shadcn/no-unknown-classes": ["error", { allow: ["toaster", "rtl", "ltr"] }],
      "shadcn/no-raw-colors": "error",
      "shadcn/no-arbitrary-values": "warn",
    },
  },
  {
    files: ["src/components/common/ThemeToggle.tsx"],
    rules: {
      "shadcn/no-raw-colors": "off",
    },
  },
  {
    ignores: ["node_modules/**", "dist/**"],
  },
];

export default eslintConfig;
