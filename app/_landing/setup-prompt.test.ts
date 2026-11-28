import { expect, test } from "vitest"

import registry from "@/registry.json"

import { CUSTOM_TOOLS, customToolPrompt } from "./custom-tools"
import { LIBRARY_TOOLS, libraryToolPrompt } from "./library-tools"
import { BUILDING_A_TOOL, SETUP_PROMPT } from "./setup-prompt"
import { REGISTRY_URL } from "./site"
import { TOOL_DOCS, toolPrompt } from "./tool-docs"

test("the registry URL is the homepage's /r/{name}.json", () => {
  expect(REGISTRY_URL).toBe(`${registry.homepage}/r/{name}.json`)
})

test("the setup prompt and the tool prompts point at the same registry", () => {
  const entry = `"@toolbelt": "${REGISTRY_URL}"`
  expect(SETUP_PROMPT).toContain(entry)
  expect(toolPrompt("viewport", "Viewport", TOOL_DOCS.viewport)).toContain(
    entry
  )
})

test("every made-by-you prompt sets up the toolbelt from the same registry", () => {
  for (const tool of CUSTOM_TOOLS) {
    const prompt = customToolPrompt(tool)
    expect(prompt).toContain(`"@toolbelt": "${REGISTRY_URL}"`)
    expect(prompt).toContain(BUILDING_A_TOOL)
  }
})

test("every library prompt installs its package and sets up the toolbelt", () => {
  for (const tool of LIBRARY_TOOLS) {
    const prompt = libraryToolPrompt(tool)
    expect(prompt).toContain(`"@toolbelt": "${REGISTRY_URL}"`)
    expect(prompt).toContain(tool.pkg)
  }
})
