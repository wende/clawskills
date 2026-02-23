import { spawn } from "node:child_process";

function jsonToYaml(jsonString: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("yq", ["-P"], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (c) => (stdout += c));
    child.stderr.on("data", (c) => (stderr += c));

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("yq timed out"));
    }, 5000);

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(stderr || `yq exit ${code}`));
      } else {
        resolve(stdout.trim());
      }
    });

    child.stdin.write(jsonString);
    child.stdin.end();
  });
}

function runGog(
  args: string[],
  { timeoutMs = 30_000 } = {}
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("gog", args, {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, GOG_ACCOUNT: "iraasta@gmail.com" },
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (c) => (stdout += c));
    child.stderr.on("data", (c) => (stderr += c));

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("gog timed out"));
    }, timeoutMs);

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(stderr || `Exit ${code}`));
      } else {
        resolve(stdout.trim());
      }
    });
  });
}

export default function (api: {
  registerTool: (tool: unknown, opts?: { optional?: boolean }) => void;
  logger: { info: (msg: string) => void };
}) {
  api.logger.info("gog: registering gog_gmail_search tool");

  api.registerTool({
    name: "gog_gmail_search",
    description:
      "Search Gmail using gog CLI. Supports Gmail search operators (is:unread, from:, newer_than:, etc.). Returns threads with id, date, from, subject, and labels.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            "Gmail search query (e.g., 'is:unread', 'from:stripe.com newer_than:7d')",
        },
        max: {
          type: "number",
          description: "Maximum number of results (default: 10)",
        },
      },
      required: ["query"],
    },
    async execute(_id: string, params: { query: string; max?: number }) {
      try {
        const args = [
          "gmail",
          "search",
          params.query,
          "--json",
          "--no-input",
        ];
        if (params.max) {
          args.push("--max", String(params.max));
        }

        const result = await runGog(args);
        
        // Convert JSON to YAML for readability
        try {
          const yaml = await jsonToYaml(result);
          return { content: [{ type: "text", text: yaml }] };
        } catch {
          return { content: [{ type: "text", text: result }] };
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }] };
      }
    },
  });
}
