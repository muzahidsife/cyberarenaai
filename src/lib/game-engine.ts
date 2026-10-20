// Sandbox-only command parser and mission rules. Nothing here touches the host or network.
import type { Mission } from "./game-data";

export type CommandResult = { output: string; cwd: string };
type Files = Record<string, string>;
type CommandHandler = (args: string[], cwd: string, files: Files) => CommandResult;

export const HOME = "/home/analyst";
export const CLEAR_SIGNAL = "__CLEAR__";
const HELP_TEXT =
  "help · ls [-a] [path] · cd [path] · pwd · cat <file> · grep <text> <file> · curl [-I] https://lab.local/<path> · clear\n" +
  "All commands operate only inside this training sandbox.";
const LAB_ORIGIN = "https://lab.local";

export function resolvePath(cwd: string, path: string) {
  const parts = (path.startsWith("/") ? path : `${cwd}/${path}`).split("/");
  const normalized: string[] = [];
  for (const part of parts) {
    if (part === "..") normalized.pop();
    else if (part && part !== ".") normalized.push(part);
  }
  return "/" + normalized.join("/");
}

const dirPrefix = (path: string) => (path === "/" ? "/" : path + "/");
const ok = (output: string, cwd: string): CommandResult => ({ output, cwd });

const commands: Record<string, CommandHandler> = {
  help: (_args, cwd) => ok(HELP_TEXT, cwd),
  pwd: (_args, cwd) => ok(cwd, cwd),
  clear: (_args, cwd) => ok(CLEAR_SIGNAL, cwd),
  cd: (args, cwd, files) => {
    const path = resolvePath(cwd, args[0] ?? HOME);
    const exists = Object.keys(files).some((f) => f.startsWith(dirPrefix(path)));
    return exists ? ok("", path) : ok("cd: directory not found", cwd);
  },
  ls: (args, cwd, files) => {
    const showHidden = args.includes("-a");
    const prefix = dirPrefix(resolvePath(cwd, args.find((a) => a !== "-a") ?? "."));
    const entries = [
      ...new Set(
        Object.keys(files)
          .filter((f) => f.startsWith(prefix))
          .map((f) => f.slice(prefix.length).split("/")[0] ?? ""),
      ),
    ].filter((e) => showHidden || !e.startsWith("."));
    return ok(entries.join("    ") || "(empty or directory not found)", cwd);
  },
  cat: (args, cwd, files) =>
    ok(files[resolvePath(cwd, args[0] ?? "")] ?? "cat: file not found", cwd),
  grep: (args, cwd, files) => {
    const [pattern, path] = args;
    if (pattern === undefined || path === undefined) return ok("Usage: grep <text> <file>", cwd);
    const text = files[resolvePath(cwd, path)];
    if (text === undefined) return ok("grep: file not found", cwd);
    return ok(
      text
        .split("\n")
        .filter((line) => line.includes(pattern))
        .join("\n") || "(no matches)",
      cwd,
    );
  },
  curl: (args, cwd, files) => {
    const raw = args.find((a) => !a.startsWith("-"));
    try {
      const url = new URL(raw ?? "");
      if (url.origin !== LAB_ORIGIN || url.username || url.password)
        return ok("Only https://lab.local is allowed. External network access is disabled.", cwd);
      const path = url.pathname === "/" ? "index" : url.pathname.slice(1);
      return ok(files["/web/" + path] ?? "HTTP/1.1 404 Not Found", cwd);
    } catch {
      return ok("Usage: curl [-I] https://lab.local/<path>", cwd);
    }
  },
};

function tokenize(command: string) {
  return (
    command
      .trim()
      .match(/"[^"]*"|'[^']*'|\S+/g)
      ?.map((s) => s.replace(/^['"]|['"]$/g, "")) ?? []
  );
}

export function runCommand(command: string, cwd: string, files: Files): CommandResult {
  const [cmd, ...args] = tokenize(command);
  if (!cmd) return ok("", cwd);
  if (/[;|`]|\$\(/.test(command))
    return ok("Shell operators are disabled. Use one supported command at a time.", cwd);
  const handler = commands[cmd];
  return handler ? handler(args, cwd, files) : ok(`${cmd}: command not supported. Type help.`, cwd);
}

export type ActionResult = { completed: string[]; message: string; penalty: number };

export const PENALTY = { unsafe: 15, outOfOrder: 5 } as const;

type ActionRule = (mission: Mission, completed: string[], id: string) => ActionResult | null;

// Rules are checked in order; the first rule that returns a result wins.
const actionRules: ActionRule[] = [
  (m, completed, id) =>
    m.actions.some((a) => a.id === id)
      ? null
      : { completed, message: "Unknown action.", penalty: 0 },
  (_m, completed, id) =>
    completed.includes(id)
      ? { completed, message: "This action has already been completed.", penalty: 0 }
      : null,
  (m, completed, id) => {
    const action = m.actions.find((a) => a.id === id)!;
    return action.unsafe ? { completed, message: action.effect, penalty: PENALTY.unsafe } : null;
  },
  (m, completed, id) => {
    const action = m.actions.find((a) => a.id === id)!;
    const blocked = action.requires?.some((r) => !completed.includes(r));
    return blocked
      ? {
          completed,
          message: "Not yet: complete the preceding objective before taking this action.",
          penalty: PENALTY.outOfOrder,
        }
      : null;
  },
];

export function applyAction(mission: Mission, completed: string[], id: string): ActionResult {
  for (const rule of actionRules) {
    const result = rule(mission, completed, id);
    if (result) return result;
  }
  const action = mission.actions.find((a) => a.id === id)!;
  return { completed: [...completed, id], message: action.effect, penalty: 0 };
}
