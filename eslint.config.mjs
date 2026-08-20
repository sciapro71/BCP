import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Scène 3D : React Three Fiber repose volontairement sur la mutation
    // par frame d'objets three.js et de refs partagées DOM↔canvas (pattern
    // officiel R3F, aucune re-render React par frame). Les règles
    // d'immutabilité du React Compiler produisent ici des faux positifs.
    files: ["src/components/three/**", "src/components/hero/**"],
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
