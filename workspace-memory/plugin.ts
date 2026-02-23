import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Path to the txtai venv Python
const TXTAI_PYTHON = join(
  process.env.HOME || "/Users/wende",
  ".openclaw/workspace/txtai-uv/bin/python"
);

function runSearch(
  query: string,
  limit: number,
  showFull: boolean,
  { timeoutMs = 30_000 } = {}
): Promise<string> {
  return new Promise((resolve, reject) => {
    const args = [join(__dirname, "scripts/search_memory.py"), query];
    args.push("--limit", String(limit));
    if (showFull) args.push("--full");

    const child = spawn(TXTAI_PYTHON, args, {
      cwd: __dirname,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (c) => (stdout += c));
    child.stderr.on("data", (c) => (stderr += c));

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Search timed out"));
    }, timeoutMs);

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("exit", (code) => {
      clearTimeout(timer);
      const output = stdout + stderr;
      if (code !== 0 && !output.includes("No results found")) {
        reject(new Error(stderr || `Exit ${code}`));
      } else {
        resolve(output.trim());
      }
    });
  });
}

export default function (api: {
  registerTool: (tool: unknown, opts?: { optional?: boolean }) => void;
  logger: { info: (msg: string) => void };
}) {
  api.logger.info("workspace-memory: registering workspace_search tool");

  api.registerTool({
    name: "workspace_search",
    description:
      "Semantic search across workspace files using txtai embeddings. Searches markdown, code, configs, and other text files. Use when looking for prior work, decisions, code patterns, or any content in the workspace.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "The search query - describe what you're looking for",
        },
        limit: {
          type: "integer",
          description: "Maximum number of results to return",
          default: 5,
        },
        full: {
          type: "boolean",
          description: "Include content previews in results",
          default: false,
        },
      },
      required: ["query"],
    },
    async execute(_id: string, params: { query: string; limit?: number; full?: boolean }) {
      try {
        const limit = params.limit ?? 5;
        const showFull = params.full ?? false;
        const result = await runSearch(params.query, limit, showFull);
        return { content: [{ type: "text", text: result }] };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }] };
      }
    },
  });
}
