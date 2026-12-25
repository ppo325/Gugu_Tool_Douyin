import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const project = join(root, "native-audio-host", "GuguNativeAudio.csproj");
const output = join(root, "resources", "native-audio-host");
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
const child = spawn("dotnet", ["publish", project, "-c", "Release", "-r", "win-x64", "--self-contained", "true", "-p:PublishSingleFile=true", "-o", output], { stdio: "inherit", windowsHide: true });
child.once("error", error => { console.error(error.message); process.exitCode = 1; });
child.once("close", code => { process.exitCode = code || 0; });
