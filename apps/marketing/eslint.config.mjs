import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
const eslintConfig = [...nextCoreWebVitals, ...nextTypescript, {
  ignores: ["node_modules/**", ".next/**", ".source/**", "out/**", "build/**", "next-env.d.ts", "public/pdfjs/**"]
}];

export default eslintConfig;
