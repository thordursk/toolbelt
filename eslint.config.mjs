import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import local from "./eslint-rules/no-comments.mjs"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { local },
    rules: { "local/no-comments": "error" },
  },
  {
    files: ["components/icon-placeholder/icons.ts"],
    rules: { "local/no-comments": "off" },
  },
  globalIgnores([
    ".next/**",
    ".claude/worktrees/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
])

export default eslintConfig
