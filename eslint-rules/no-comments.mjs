const FUNCTIONAL = [
  /^\s*eslint(-disable|-enable|-env)?(-next-line|-line)?(\s|$)/,
  /^\s*(global|globals|exported)\s/,
  /^\s*@ts-(expect-error|ignore|nocheck|check)\b/,
  /^\s*prettier-ignore\b/,
  /^\/\s*<(reference|amd-module|amd-dependency)\b/,
  /[#@]__(PURE|NO_SIDE_EFFECTS)__/,
  /\b(webpack|turbopack)[A-Z]\w*\s*:/,
  /@vite-ignore\b/,
  /^\s*(istanbul|c8|v8)\s+ignore\b/,
  /^\s*@jsx(ImportSource|Runtime|Frag)?\s/,
]

export function isFunctionalComment(comment) {
  return FUNCTIONAL.some((pattern) => pattern.test(comment.value))
}

const noComments = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow comments other than tool directives; record decisions in docs/adr instead",
    },
    schema: [],
    messages: {
      comment:
        "Comments are not allowed. Make the code say it, or record the decision in docs/adr.",
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === "Shebang" || isFunctionalComment(comment)) {
            continue
          }
          context.report({ loc: comment.loc, messageId: "comment" })
        }
      },
    }
  },
}

const plugin = {
  meta: { name: "local" },
  rules: { "no-comments": noComments },
}

export default plugin
