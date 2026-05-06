const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { packager } = require("@electron/packager");
const { path7za } = require("7zip-bin");

const rootDir = path.resolve(__dirname, "..");
const releaseDir = path.join(rootDir, "release");
const buildDir = path.join(releaseDir, "build");
const appName = "Antiwerbung Browser";
const executableName = "antiwerbung-browser";

const targets = [
  {
    platform: "win32",
    arch: "x64",
    label: "windows-x64",
    launcher: null
  },
  {
    platform: "linux",
    arch: "x64",
    label: "ubuntu-x64",
    launcher: "start-antiwerbung.sh"
  }
];

async function main() {
  await fs.rm(releaseDir, { recursive: true, force: true });
  await fs.mkdir(buildDir, { recursive: true });

  for (const target of targets) {
    const appPaths = await packager({
      dir: rootDir,
      out: buildDir,
      name: appName,
      executableName,
      platform: target.platform,
      arch: target.arch,
      asar: true,
      overwrite: true,
      prune: true,
      ignore: [
        /^\/\.git($|\/)/,
        /^\/release($|\/)/,
        /^\/test($|\/)/,
        /^\/scripts($|\/)/,
        /^\/.*\.log$/
      ]
    });

    const appPath = appPaths[0];

    await copyLicenseFiles(appPath);

    if (target.launcher) {
      await writeLinuxLauncher(appPath, target.launcher);
    }

    await createZip(appPath, archivePath(target.label, "zip"));
    await create7z(appPath, archivePath(target.label, "7z"));
  }

  await fs.rm(buildDir, { recursive: true, force: true });
}

async function copyLicenseFiles(appPath) {
  await fs.copyFile(
    path.join(rootDir, "LICENSE"),
    path.join(appPath, "LICENSE-ANTIWERBUNG.txt")
  );
  await fs.copyFile(
    path.join(rootDir, "THIRD_PARTY_NOTICES.txt"),
    path.join(appPath, "THIRD_PARTY_NOTICES.txt")
  );
}

async function writeLinuxLauncher(appPath, launcherName) {
  const launcherPath = path.join(appPath, launcherName);
  const content = [
    "#!/usr/bin/env sh",
    "set -eu",
    'APP_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"',
    'exec "$APP_DIR/antiwerbung-browser" "$@"',
    ""
  ].join("\n");

  await fs.writeFile(launcherPath, content, { mode: 0o755 });
  await fs.chmod(path.join(appPath, executableName), 0o755);
}

function archivePath(label, extension) {
  return path.join(releaseDir, `Antiwerbung-Browser-${label}.${extension}`);
}

function createZip(sourceDir, destination) {
  return run(path7za, [
    "a",
    "-tzip",
    "-mx=9",
    path.resolve(destination),
    `${path.resolve(sourceDir)}\\*`
  ]);
}

function create7z(sourceDir, destination) {
  return run(path7za, [
    "a",
    "-t7z",
    "-mx=9",
    path.resolve(destination),
    `${path.resolve(sourceDir)}\\*`
  ]);
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: rootDir,
      stdio: "inherit",
      windowsHide: true
    });

    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`${command} exited with code ${code}`));
    });
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
