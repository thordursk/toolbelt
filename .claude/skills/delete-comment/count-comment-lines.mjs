import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const root = process.cwd()
const targets = process.argv.slice(2)
const emptySuppressions = path.join(
  os.tmpdir(),
  "toolbelt-no-suppressions.json"
)
fs.writeFileSync(emptySuppressions, "{}")

let output
try {
  output = execFileSync(
    "npx",
    [
      "eslint",
      "--format",
      "json",
      "--suppressions-location",
      emptySuppressions,
      ...(targets.length ? targets : ["."]),
    ],
    { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  )
} catch (error) {
  output = error.stdout
}

const ranges = new Map()
const add = (file, range) => {
  if (!ranges.has(file)) ranges.set(file, [])
  ranges.get(file).push(range)
}

for (const result of JSON.parse(output)) {
  const file = path.relative(root, result.filePath)
  for (const message of result.messages) {
    if (message.ruleId !== "local/no-comments") continue
    add(file, [
      message.line,
      message.column - 1,
      message.endLine,
      message.endColumn - 1,
    ])
  }
}

const cssFiles = execFileSync("git", ["ls-files", "*.css"], {
  cwd: root,
  encoding: "utf8",
})
  .split("\n")
  .filter(Boolean)
  .filter((file) => !targets.length || targets.some((t) => file.startsWith(t)))

for (const file of cssFiles) {
  const text = fs.readFileSync(path.join(root, file), "utf8")
  const starts = [0]
  for (const line of text.split("\n"))
    starts.push(starts.at(-1) + line.length + 1)
  const toLineColumn = (offset) => {
    const index = starts.findIndex((start) => start > offset) - 1
    return [index + 1, offset - starts[index]]
  }
  for (const match of text.matchAll(/\/\*[\s\S]*?\*\//g)) {
    add(file, [
      ...toLineColumn(match.index),
      ...toLineColumn(match.index + match[0].length),
    ])
  }
}

const byDirectory = new Map()
let totalComments = 0
let totalLines = 0

for (const [file, fileRanges] of ranges) {
  const lines = fs.readFileSync(path.join(root, file), "utf8").split("\n")
  const masked = lines.map((line) => new Array(line.length).fill(false))
  for (const [startLine, startColumn, endLine, endColumn] of fileRanges) {
    for (let line = startLine; line <= endLine; line++) {
      const from = line === startLine ? startColumn : 0
      const to = line === endLine ? endColumn : lines[line - 1].length
      for (let column = from; column < to; column++)
        masked[line - 1][column] = true
    }
  }
  const commentOnlyLines = lines.filter((line, index) => {
    if (!masked[index].some(Boolean)) return false
    const rest = [...line]
      .filter((_, column) => !masked[index][column])
      .join("")
      .replace(/\s/g, "")
    return ["", "{", "}", "{}"].includes(rest)
  }).length

  const parts = file.split("/")
  const directory =
    parts.length === 1
      ? "(root)"
      : parts.slice(0, Math.min(parts.length - 1, 3)).join("/")
  const entry = byDirectory.get(directory) ?? { comments: 0, lines: 0 }
  entry.comments += fileRanges.length
  entry.lines += commentOnlyLines
  byDirectory.set(directory, entry)
  totalComments += fileRanges.length
  totalLines += commentOnlyLines
}

for (const [directory, { comments, lines }] of [...byDirectory].sort(
  (a, b) => b[1].lines - a[1].lines
)) {
  console.log(
    `${String(lines).padStart(6)} lines  ${String(comments).padStart(5)} comments  ${directory}`
  )
}
console.log(
  `${String(totalLines).padStart(6)} lines  ${String(totalComments).padStart(5)} comments  total`
)
