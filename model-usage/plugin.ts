import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

function runScript(
  service: string,
  { timeoutMs = 30_000 } = {}
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("npx", ["tsx", join(__dirname, "scripts/model-usage.ts"), service], {
      cwd: __dirname,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (c) => (stdout += c));
    child.stderr.on("data", (c) => (stderr += c));

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Script timed out"));
    }, timeoutMs);

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("exit", (code) => {
      clearTimeout(timer);
      // The script outputs to both stdout and stderr for formatting
      const output = stdout + stderr;
      if (code !== 0 && !output.includes("Usage:")) {
        reject(new Error(stderr || `Exit ${code}`));
      } else {
        resolve(output.trim());
      }
    });
  });
}

export default function (api: {
  registerTool: (tool: unknown, opts?: { optional?: boolean }) => void;
  registerCommand: (command: {
    name: string;
    description: string;
    acceptsArgs?: boolean;
    requireAuth?: boolean;
    handler: (ctx: Record<string, unknown>) => { text: string } | Promise<{ text: string }>;
  }) => void;
  logger: { info: (msg: string) => void };
}) {
  api.logger.info("model-usage: registering model_usage tool and /usage command");

  api.registerTool({
    name: "model_usage",
    description:
      "Check coding plan usage across MiniMax, Z.ai (GLM Coding), and Kimi Code. Returns quota, percentage used, and reset times for each service.",
    parameters: {
      type: "object",
      properties: {
        service: {
          type: "string",
          enum: ["minimax", "zai", "kimi", "all"],
          description:
            "Which service to check: minimax, zai, kimi, or all",
        },
      },
      required: ["service"],
    },
    async execute(_id: string, params: { service: string }) {
      try {
        const result = await runScript(params.service);
        return { content: [{ type: "text", text: result }] };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }] };
      }
    },
  });

  // Register /model_usage slash command
  api.registerCommand({
    name: "model_usage",
    description: "Show current model usage for MiniMax, Z.ai, and Kimi",
    handler: async () => {
      try {
        const result = await runScript("all");
        return { text: result };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { text: `Error: ${msg}` };
      }
    },
  });
}
