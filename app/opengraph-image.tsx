import { renderHomeImage } from "./_og/og-image"

export { contentType, size } from "./_og/og-image"

export const alt = "toolbelt: all your devtools in one place"

export default function Image() {
  return renderHomeImage({
    title: "All your devtools in one place",
    description: "One bar, all your tools, one click away.",
  })
}
