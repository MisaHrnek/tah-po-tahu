import { build, context } from "esbuild";
import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
if (process.argv.includes("--serve")) {
  // Include the OLL data outside src without exposing the whole repository.
  const server = await context({
    entryPoints: ["src/app.js"],
    bundle: true,
    format: "esm",
    outfile: "src/app.js",
    write: false,
  });
  const { port } = await server.serve({
    servedir: "src",
    host: "127.0.0.1",
    port: 8080,
  });
  console.log("http://127.0.0.1:" + port);
} else {
  await mkdir("dist", { recursive: true });
  await build({
    entryPoints: ["src/app.js"],
    bundle: true,
    format: "iife",
    target: "es2022",
    outfile: "dist/app.js",
  });
  const html = await readFile("src/index.html", "utf8");
  const page = html.replace(
    /<script[^>]*src="app\.js"[^>]*><\/script>/,
    '<script src="app.js"></script>',
  );
  if (html === page) throw Error("Missing module entry");
  await writeFile("dist/index.html", page);
  for (const f of ["base.css", "training.css"])
    await copyFile("src/" + f, "dist/" + f);
}
