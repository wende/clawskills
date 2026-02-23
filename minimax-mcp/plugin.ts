import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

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

function runMcp(
  tool: string,
  params: Record<string, unknown>,
  { timeoutMs = 60_000 } = {}
): Promise<string> {
  return new Promise((resolve, reject) => {
    const paramsJson = JSON.stringify(params);
    const args = [
      "call",
      tool,
      "--params",
      paramsJson,
      "uvx",
      "minimax-coding-plan-mcp",
      "-y",
    ];

    const child = spawn("mcp", args, {
      cwd: __dirname,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (c) => (stdout += c));
    child.stderr.on("data", (c) => (stderr += c));

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("MCP call timed out"));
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
  api.logger.info("minimax-mcp: registering minimax_web_search and minimax_understand_image tools");

  // Tool 1: Web Search
  api.registerTool({
    name: "minimax_web_search",
    description:
      "Web search via MiniMax MCP. No rate limits (unlike Brave). Returns organic results with title, link, snippet, and related searches. Use for research tasks requiring multiple queries.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search query (3-5 keywords recommended)",
        },
      },
      required: ["query"],
    },
    async execute(_id: string, params: { query: string }) {
      try {
        const result = await runMcp("web_search", { query: params.query });
        // Convert JSON to YAML for readability
        try {
          const yaml = await jsonToYaml(result);
          return { content: [{ type: "text", text: yaml }] };
        } catch {
          // If YAML conversion fails, return original JSON
          return { content: [{ type: "text", text: result }] };
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }] };
      }
    },
  });

  // Tool 2: Image Analysis
  api.registerTool({
    name: "minimax_understand_image",
    description:
      "Analyze images via MiniMax MCP. Supports URLs and local file paths (JPEG, PNG, WebP). Use when the built-in `image` tool fails or for images requiring detailed analysis.",
    parameters: {
      type: "object",
      properties: {
        image_source: {
          type: "string",
          description: "Image URL or local file path (strip @ prefix if present)",
        },
        prompt: {
          type: "string",
          description: "What to analyze or extract from the image",
        },
      },
      required: ["image_source", "prompt"],
    },
    async execute(_id: string, params: { image_source: string; prompt: string }) {
      try {
        // Strip @ prefix if present
        const imageSource = params.image_source.startsWith("@")
          ? params.image_source.slice(1)
          : params.image_source;

        const result = await runMcp("understand_image", {
          image_source: imageSource,
          prompt: params.prompt,
        });
        // Convert JSON to YAML for readability
        try {
          const yaml = await jsonToYaml(result);
          return { content: [{ type: "text", text: yaml }] };
        } catch {
          // If YAML conversion fails, return original JSON
          return { content: [{ type: "text", text: result }] };
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { content: [{ type: "text", text: `Error: ${msg}` }] };
      }
    },
  });
}
