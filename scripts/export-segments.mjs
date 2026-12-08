import { copyFile, readdir } from "node:fs/promises";
import path from "node:path";

// On Windows the static export writes nested RSC segments. The browser requests
// the same segments with dots as separators, including on plain static hosts.
async function prepareSegments(directory, routeDirectory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_next") continue;
      const route = routeDirectory ?? (entry.name.startsWith("__next.") ? directory : undefined);
      await prepareSegments(filename, route);
    } else if (routeDirectory && entry.name.endsWith(".txt")) {
      const alias = path.relative(routeDirectory, filename).split(path.sep).join(".");
      await copyFile(filename, path.join(routeDirectory, alias));
    }
  }
}

await prepareSegments(path.resolve("out"));
