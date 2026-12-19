import { readFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const script = ["game", "art", "sound", "main"]
  .map((name) =>
    read("src/" + name + ".js")
      .replace(/^import .*$/gm, "")
      .replace(/^export /gm, ""),
  )
  .join("\n");
writeFileSync(
  "BubuAdventure.html",
  read("index.html")
    .replace(/<link [^>]+>/, () => "<style>" + read("style.css") + "</style>")
    .replace(
      /<script.*<\/script>/,
      () => '<script type="module">' + script + "</script>",
    ),
);
