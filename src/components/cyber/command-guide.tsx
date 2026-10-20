const guide: [string, string][] = [
  ["help", "Show every command"],
  ["pwd", "Where am I?"],
  ["ls", "List files here"],
  ["ls -a", "Include hidden files"],
  ["cd docs", "Enter a folder"],
  ["cd ..", "Go up one folder"],
  ["cat file.txt", "Read a file"],
  ["clear", "Clear the screen"],
];

export function CommandGuide({ onPick }: { onPick: (command: string) => void }) {
  return (
    <div className="terminal-guide">
      <h3 className="font-medium">Command guide</h3>
      <p className="text-muted-foreground mt-1">
        Type a command, not just a path. Example: <code>cd /home/analyst/docs</code>. Click one to
        insert it.
      </p>
      <ul>
        {guide.map(([c, d]) => (
          <li key={c}>
            <button type="button" onClick={() => onPick(c)}>
              <code>{c}</code>
              <span className="text-muted-foreground">{d}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
