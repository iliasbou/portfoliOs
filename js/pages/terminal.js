import { fetchJSON } from "../services/fetchJSON.js";

export async function createTerminalPage() {
  const fileSystem = await fetchJSON("js/data/fileSystem.json");

  const terminal = document.createElement("section");
  terminal.className = "terminal-page";
  terminal.setAttribute("aria-label", "Portfolio terminal");

  const output = document.createElement("div");
  output.className = "terminal-page__output";

  const form = document.createElement("form");
  form.className = "terminal-page__form";

  const prompt = document.createElement("span");
  prompt.className = "terminal-page__prompt";

  const input = document.createElement("input");
  input.className = "terminal-page__input";
  input.type = "text";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("aria-label", "Terminal command input");

  form.append(prompt, input);
  terminal.append(output, form);

  const state = {
    cwd: ["home", "elias"],
    history: [],
    env: {
      HOME: "/home/elias",
      USER: "elias",
      SHELL: "/bin/portfolio-sh",
      PATH: "/bin:/usr/bin:/portfolio/bin",
      HOSTNAME: "portfolio-os"
    }
  };

  printLine("Elias Portfolio OS Terminal");
  printLine('Type "help" to see available commands.');
  printLine("");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const rawCommand = input.value.trim();

    if (!rawCommand) {
      return;
    }

    printLine(`${getPromptText(state.cwd)} ${rawCommand}`, "terminal-page__line--command");

    state.history.push(rawCommand);
    input.value = "";

    runCommand(rawCommand);
    updatePrompt();
    scrollTerminalToBottom();
  });

  terminal.addEventListener("click", () => {
    input.focus();
  });

  requestAnimationFrame(() => {
    input.focus();
  });

  function runCommand(rawCommand) {
    const tokens = tokenize(rawCommand);

    if (tokens.length === 0) {
      return;
    }

    const [command, ...args] = tokens;

    switch (command.toLowerCase()) {
      case "help":
        printHelp();
        break;
      case "pwd":
        printLine(formatPath(state.cwd));
        break;
      case "ls":
        listPath(args);
        break;
      case "cd":
        changeDirectory(args[0]);
        break;
      case "cat":
        printFile(args[0]);
        break;
      case "clear":
        output.replaceChildren();
        break;
      case "whoami":
        printLine(state.env.USER);
        break;
      case "date":
        printLine(new Date().toString());
        break;
      case "echo":
        printLine(args.join(" "));
        break;
      case "history":
        printHistory();
        break;
      case "tree":
        printTree(args[0] || ".");
        break;
      case "find":
        findPath(args);
        break;
      case "grep":
        grepFile(args);
        break;
      case "head":
        printFileSlice(args, "head");
        break;
      case "tail":
        printFileSlice(args, "tail");
        break;
      case "wc":
        countFile(args[0]);
        break;
      case "stat":
        printStat(args[0]);
        break;
      case "file":
        printFileType(args[0]);
        break;
      case "uname":
        printLine("PortfolioOS 0.1 static-browser x86_64");
        break;
      case "hostname":
        printLine(state.env.HOSTNAME);
        break;
      case "id":
        printLine("uid=1000(elias) gid=1000(elias) groups=1000(elias),27(sudo),1001(portfolio)");
        break;
      case "groups":
        printLine("elias sudo portfolio");
        break;
      case "env":
      case "printenv":
        printEnvironment(args[0]);
        break;
      case "basename":
        printBaseNameCommand(args[0]);
        break;
      case "dirname":
        printDirNameCommand(args[0]);
        break;
      case "mkdir":
      case "touch":
      case "rm":
      case "cp":
      case "mv":
        printLine(`${command}: read-only fake filesystem`, "terminal-page__line--error");
        printLine("This browser app can read JSON data, but it cannot save changes back into JSON files.");
        break;
      default:
        printLine(`Command not found: ${command}`, "terminal-page__line--error");
        printLine('Type "help" for available commands.');
    }
  }

  function printHelp() {
    printLine("Available commands:");
    printLine("  pwd                    Show current directory");
    printLine("  ls [-l] [path]         List files and folders");
    printLine("  cd <path>              Change directory");
    printLine("  cat <file>             Print file content");
    printLine("  clear                  Clear terminal output");
    printLine("  whoami                 Show current user");
    printLine("  date                   Show current date and time");
    printLine("  echo <text>            Print text");
    printLine("  history                Show command history");
    printLine("  tree [path]            Print directory tree");
    printLine("  find [path] [text]     Find files/folders by name");
    printLine("  grep <text> <file>     Search text inside a file");
    printLine("  head [-n N] <file>     Print first lines of a file");
    printLine("  tail [-n N] <file>     Print last lines of a file");
    printLine("  wc <file>              Count lines, words, and bytes");
    printLine("  stat <path>            Show fake file metadata");
    printLine("  file <path>            Show fake file type");
    printLine("  uname                  Show fake OS info");
    printLine("  hostname               Show fake host name");
    printLine("  id                     Show fake user ids");
    printLine("  groups                 Show fake user groups");
    printLine("  env | printenv [name]  Show environment values");
    printLine("  basename <path>        Print final path segment");
    printLine("  dirname <path>         Print parent path");
  }

  function listPath(args) {
    const options = args.filter((arg) => arg.startsWith("-"));
    const pathInput = args.find((arg) => !arg.startsWith("-")) || ".";
    const longFormat = options.some((option) => option.includes("l"));

    const resolvedPath = resolvePath(pathInput);
    const node = getNode(resolvedPath);

    if (!node) {
      printLine(`ls: cannot access '${pathInput}': No such file or directory`, "terminal-page__line--error");
      return;
    }

    if (node.type === "file") {
      printLine(longFormat ? formatLongEntry(getBaseName(resolvedPath), node) : getBaseName(resolvedPath));
      return;
    }

    const entries = Object.entries(node.children).map(([name, child]) => {
      return longFormat ? formatLongEntry(name, child) : child.type === "directory" ? `${name}/` : name;
    });

    printLine(longFormat ? entries.join("\n") : entries.join("  "));
  }

  function changeDirectory(pathInput) {
    if (!pathInput) {
      state.cwd = ["home", "elias"];
      return;
    }

    const resolvedPath = resolvePath(pathInput);
    const node = getNode(resolvedPath);

    if (!node) {
      printLine(`cd: no such file or directory: ${pathInput}`, "terminal-page__line--error");
      return;
    }

    if (node.type !== "directory") {
      printLine(`cd: not a directory: ${pathInput}`, "terminal-page__line--error");
      return;
    }

    state.cwd = resolvedPath;
  }

  function printFile(pathInput) {
    const fileNode = getRequiredFile(pathInput, "cat");

    if (!fileNode) {
      return;
    }

    fileNode.content.split("\n").forEach((line) => {
      printLine(line);
    });
  }

  function printHistory() {
    state.history.forEach((item, index) => {
      printLine(`${index + 1}  ${item}`);
    });
  }

  function printTree(pathInput) {
    const resolvedPath = resolvePath(pathInput);
    const node = getNode(resolvedPath);

    if (!node) {
      printLine(`tree: ${pathInput}: No such file or directory`, "terminal-page__line--error");
      return;
    }

    printLine(formatPath(resolvedPath));
    walkTree(node, "");
  }

  function walkTree(node, prefix) {
    if (node.type !== "directory") {
      return;
    }

    const entries = Object.entries(node.children);

    entries.forEach(([name, child], index) => {
      const isLast = index === entries.length - 1;
      const connector = isLast ? "└── " : "├── ";
      const childPrefix = isLast ? "    " : "│   ";
      const suffix = child.type === "directory" ? "/" : "";

      printLine(`${prefix}${connector}${name}${suffix}`);
      walkTree(child, `${prefix}${childPrefix}`);
    });
  }

  function findPath(args) {
    const startPath = args[0] || ".";
    const searchText = args[1]?.toLowerCase() || "";
    const resolvedPath = resolvePath(startPath);
    const node = getNode(resolvedPath);

    if (!node) {
      printLine(`find: '${startPath}': No such file or directory`, "terminal-page__line--error");
      return;
    }

    const results = [];
    collectFindResults(node, resolvedPath, searchText, results);

    results.forEach((path) => printLine(path));
  }

  function collectFindResults(node, pathParts, searchText, results) {
    const currentPath = formatPath(pathParts);
    const currentName = getBaseName(pathParts).toLowerCase();

    if (!searchText || currentName.includes(searchText)) {
      results.push(currentPath);
    }

    if (node.type !== "directory") {
      return;
    }

    Object.entries(node.children).forEach(([name, child]) => {
      collectFindResults(child, [...pathParts, name], searchText, results);
    });
  }

  function grepFile(args) {
    const [needle, pathInput] = args;

    if (!needle || !pathInput) {
      printLine("grep: usage: grep <text> <file>", "terminal-page__line--error");
      return;
    }

    const fileNode = getRequiredFile(pathInput, "grep");

    if (!fileNode) {
      return;
    }

    const needleLower = needle.toLowerCase();

    fileNode.content.split("\n").forEach((line) => {
      if (line.toLowerCase().includes(needleLower)) {
        printLine(line);
      }
    });
  }

  function printFileSlice(args, mode) {
    const parsed = parseLineCountArgs(args, 10);
    const fileNode = getRequiredFile(parsed.pathInput, mode);

    if (!fileNode) {
      return;
    }

    const lines = fileNode.content.split("\n");
    const selectedLines = mode === "head"
      ? lines.slice(0, parsed.count)
      : lines.slice(Math.max(0, lines.length - parsed.count));

    selectedLines.forEach((line) => printLine(line));
  }

  function countFile(pathInput) {
    const fileNode = getRequiredFile(pathInput, "wc");

    if (!fileNode) {
      return;
    }

    const lineCount = fileNode.content.length === 0 ? 0 : fileNode.content.split("\n").length;
    const wordCount = fileNode.content.trim() ? fileNode.content.trim().split(/\s+/).length : 0;
    const byteCount = new TextEncoder().encode(fileNode.content).length;

    printLine(`${lineCount} ${wordCount} ${byteCount} ${pathInput}`);
  }

  function printStat(pathInput) {
    if (!pathInput) {
      printLine("stat: missing operand", "terminal-page__line--error");
      return;
    }

    const resolvedPath = resolvePath(pathInput);
    const node = getNode(resolvedPath);

    if (!node) {
      printLine(`stat: cannot stat '${pathInput}': No such file or directory`, "terminal-page__line--error");
      return;
    }

    const size = node.type === "file"
      ? new TextEncoder().encode(node.content).length
      : Object.keys(node.children).length;

    printLine(`File: ${formatPath(resolvedPath)}`);
    printLine(`Type: ${node.type}`);
    printLine(`Size: ${size}`);
    printLine("Access: read-only fake filesystem");
  }

  function printFileType(pathInput) {
    if (!pathInput) {
      printLine("file: missing operand", "terminal-page__line--error");
      return;
    }

    const resolvedPath = resolvePath(pathInput);
    const node = getNode(resolvedPath);

    if (!node) {
      printLine(`file: cannot open '${pathInput}'`, "terminal-page__line--error");
      return;
    }

    const type = node.type === "directory" ? "directory" : "ASCII text";
    printLine(`${pathInput}: ${type}`);
  }

  function printEnvironment(name) {
    if (name) {
      printLine(state.env[name] ?? "");
      return;
    }

    Object.entries(state.env).forEach(([key, value]) => {
      printLine(`${key}=${value}`);
    });
  }

  function printBaseNameCommand(pathInput) {
    if (!pathInput) {
      printLine("basename: missing operand", "terminal-page__line--error");
      return;
    }

    printLine(getBaseName(resolvePath(pathInput)));
  }

  function printDirNameCommand(pathInput) {
    if (!pathInput) {
      printLine("dirname: missing operand", "terminal-page__line--error");
      return;
    }

    const parts = resolvePath(pathInput).slice(0, -1);
    printLine(formatPath(parts));
  }

  function getRequiredFile(pathInput, commandName) {
    if (!pathInput) {
      printLine(`${commandName}: missing file operand`, "terminal-page__line--error");
      return null;
    }

    const resolvedPath = resolvePath(pathInput);
    const node = getNode(resolvedPath);

    if (!node) {
      printLine(`${commandName}: ${pathInput}: No such file`, "terminal-page__line--error");
      return null;
    }

    if (node.type !== "file") {
      printLine(`${commandName}: ${pathInput}: Is a directory`, "terminal-page__line--error");
      return null;
    }

    return node;
  }

  function resolvePath(pathInput = ".") {
    const isAbsolute = pathInput.startsWith("/");
    const parts = isAbsolute ? [] : [...state.cwd];

    pathInput.split("/").forEach((part) => {
      if (!part || part === ".") {
        return;
      }

      if (part === "~") {
        parts.length = 0;
        parts.push("home", "elias");
        return;
      }

      if (part === "..") {
        parts.pop();
        return;
      }

      parts.push(part);
    });

    return parts;
  }

  function getNode(pathParts) {
    let current = fileSystem.root;

    for (const part of pathParts) {
      if (!current.children || !current.children[part]) {
        return null;
      }

      current = current.children[part];
    }

    return current;
  }

  function formatPath(pathParts) {
    return `/${pathParts.join("/")}`;
  }

  function getBaseName(pathParts) {
    return pathParts[pathParts.length - 1] || "/";
  }

  function getPromptText(pathParts) {
    return `elias@portfolio-os:${formatPath(pathParts)}$`;
  }

  function updatePrompt() {
    prompt.textContent = getPromptText(state.cwd);
  }

  function formatLongEntry(name, node) {
    const mode = node.type === "directory" ? "dr-xr-xr-x" : "-r--r--r--";
    const size = node.type === "file"
      ? new TextEncoder().encode(node.content).length
      : Object.keys(node.children).length;
    const suffix = node.type === "directory" ? "/" : "";

    return `${mode} 1 elias portfolio ${String(size).padStart(4, " ")} ${name}${suffix}`;
  }

  function parseLineCountArgs(args, fallbackCount) {
    if (args[0] === "-n") {
      return {
        count: Number.parseInt(args[1], 10) || fallbackCount,
        pathInput: args[2]
      };
    }

    return {
      count: fallbackCount,
      pathInput: args[0]
    };
  }

  function tokenize(rawCommand) {
    const tokens = [];
    const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let match = pattern.exec(rawCommand);

    while (match) {
      tokens.push(match[1] ?? match[2] ?? match[3]);
      match = pattern.exec(rawCommand);
    }

    return tokens;
  }

    function printLine(text, className = "") {
    const line = document.createElement("div");
    line.className = `terminal-page__line ${className}`.trim();
    line.textContent = text;
    output.append(line);

    return line;
    }
function scrollTerminalToBottom() {
  requestAnimationFrame(() => {
    output.scrollTop = output.scrollHeight;
  });
}
  updatePrompt();

  return terminal;
}