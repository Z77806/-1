import { createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { request } from "node:https";
import { dirname, join } from "node:path";

const host = "spellverse.taprootwizards.com";
const vercelIp = process.env.VERCEL_IP || "76.76.21.21";
const root = process.cwd();

const list = JSON.parse(readFileSync(join(root, "spellverse-data/list.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(root, "baluchon-fmgtnfj.manifest.json"), "utf8"));
const postPaths = list.map((entry) => {
  const [user, hash] = entry.split("/");
  return `/spellverse-data/posts/${user}_${hash}.json`;
});

const assetPaths = [
  "/assets/loader.CyM18EVSb923c4c3.js",
  "/assets/hat.CJ4kixkub923c4c3.bin",
  "/vendors/draco/draco_wasm_wrapper.js",
  "/vendors/draco/draco_decoder.wasm",
  "/vendors/basis/basis_transcoder.js",
  "/vendors/basis/basis_transcoder.wasm",
  "/b/0jQE48muje21.glb",
  "/b/p0aO8f_gxUba.glb",
  "/b/pogrRyShBRrB.mp4",
  "/b/rjJwHif0lnJL.mp4",
  "/b/CCOBCbJX8nal.mp4",
  "/b/UGyRKlsZoAFK.mp4"
];

function collectManifestPaths() {
  const found = new Set();

  for (const group of Object.values(manifest)) {
    for (const value of Object.values(group.files || {})) {
      if (typeof value === "string") {
        found.add(`/${value}`);
      } else if (Array.isArray(value)) {
        const [base, , , formats] = value;
        if (Array.isArray(formats)) {
          for (const format of formats) found.add(`/${base}.${format}`);
        } else if (typeof formats === "string") {
          found.add(`/${base}.${formats}`);
          if (group.type === "texturePacker") found.add(`/${base}.json`);
        }
      } else if (value?.url) {
        found.add(`/${value.url}`);
      }
    }
  }

  return [...found];
}

const paths = [...new Set([...assetPaths, ...collectManifestPaths(), ...postPaths])];
let completed = 0;
let downloaded = 0;
let failed = 0;

function fetchPath(pathname) {
  const output = join(root, pathname);
  if (existsSync(output)) {
    completed += 1;
    return Promise.resolve();
  }

  mkdirSync(dirname(output), { recursive: true });
  const temporary = `${output}.part`;

  return new Promise((resolve) => {
    const req = request(
      {
        hostname: vercelIp,
        servername: host,
        path: pathname,
        headers: {
          host,
          "user-agent": "spellverse-owner-recovery/1.0"
        }
      },
      (response) => {
        const contentType = response.headers["content-type"] || "";
        if (response.statusCode !== 200 || contentType.includes("text/html")) {
          response.resume();
          failed += 1;
          console.error(`FAIL ${response.statusCode} ${contentType} ${pathname}`);
          resolve();
          return;
        }

        const stream = createWriteStream(temporary);
        response.pipe(stream);
        stream.on("finish", () => {
          stream.close();
          renameSync(temporary, output);
          downloaded += 1;
          completed += 1;
          if (completed % 50 === 0) console.log(`Progress ${completed}/${paths.length}`);
          resolve();
        });
        stream.on("error", (error) => {
          rmSync(temporary, { force: true });
          failed += 1;
          console.error(`FAIL ${error.message} ${pathname}`);
          resolve();
        });
      }
    );

    req.setTimeout(20000, () => req.destroy(new Error("timeout")));
    req.on("error", (error) => {
      rmSync(temporary, { force: true });
      failed += 1;
      console.error(`FAIL ${error.message} ${pathname}`);
      resolve();
    });
    req.end();
  });
}

const concurrency = 12;
let next = 0;

async function worker() {
  while (next < paths.length) {
    const index = next;
    next += 1;
    await fetchPath(paths[index]);
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));
console.log(`Finished: ${downloaded} downloaded, ${paths.length - downloaded - failed} existing, ${failed} failed.`);
