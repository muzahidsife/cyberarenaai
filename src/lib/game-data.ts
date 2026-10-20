export type MissionAction = {
  id: string;
  label: string;
  effect: string;
  requires?: string[];
  unsafe?: boolean;
};
export type Mission = {
  id: string;
  category: string;
  title: string;
  description: string;
  minutes: number;
  briefing: string;
  evidence: string[];
  actions: MissionAction[];
  explanation: string;
  hints: string[];
};
export const missions: Mission[] = [
  {
    id: "network",
    category: "Network Defense",
    title: "Stop the silent intruder",
    description: "Inspect traffic. Block threats. Secure your network.",
    minutes: 12,
    briefing:
      "A workstation is sending unusual outbound traffic. Identify the command-and-control address, add a targeted firewall rule, and isolate the affected device without interrupting the rest of the network.",
    evidence: [
      "09:41  ws-04 → 198.51.100.23:443  repeated beacon every 10 seconds",
      "09:41  ws-02 → 192.0.2.10:443  approved software update",
      "09:42  ws-04 → file-server:445  unexpected connection attempts",
    ],
    actions: [
      {
        id: "inspect",
        label: "Inspect traffic",
        effect:
          "Traffic inspection confirms 198.51.100.23 is the beacon destination; ws-04 is compromised.",
      },
      {
        id: "block",
        label: "Block 198.51.100.23",
        effect: "Firewall rule applied: DENY outbound to 198.51.100.23. Beacon traffic blocked.",
        requires: ["inspect"],
      },
      {
        id: "isolate",
        label: "Isolate ws-04",
        effect: "ws-04 moved to quarantine VLAN. Other devices remain online.",
        requires: ["block"],
      },
      {
        id: "verify",
        label: "Verify clean traffic",
        effect: "No beacons or lateral connections detected. Network services healthy.",
        requires: ["isolate"],
      },
      {
        id: "all",
        label: "Block all network traffic",
        effect: "Legitimate services disrupted. Prefer a targeted firewall rule.",
        unsafe: true,
      },
    ],
    explanation:
      "You inspected before acting, blocked the exact destination, and isolated only the infected device. Verification confirmed containment while preserving availability. In a real incident, preserve evidence and investigate the initial compromise.",
    hints: [
      "Look for regular outbound connections and unexpected lateral traffic.",
      "The repeated beacon comes from ws-04 to 198.51.100.23.",
      "Inspect → block the beacon IP → isolate ws-04 → verify traffic.",
    ],
  },
  {
    id: "account",
    category: "Account & Login Security",
    title: "An identity under attack",
    description: "Investigate logins and take back account control.",
    minutes: 10,
    briefing:
      "Alex has reported an unrecognized login. Compare active sessions, revoke the suspicious one, reset the compromised password, and enable simulated MFA.",
    evidence: [
      "08:12  Alex  Stockholm  192.0.2.18  session S-01  trusted device",
      "08:14  Alex  Unknown location  203.0.113.77  session S-09  new device",
      "08:15  S-09 requested export of customer records; impossible travel alert",
    ],
    actions: [
      {
        id: "inspect",
        label: "Investigate sessions",
        effect:
          "Session S-09 has impossible travel and a new device fingerprint. S-01 remains trusted.",
      },
      {
        id: "revoke",
        label: "Revoke S-09",
        effect: "Suspicious session S-09 revoked. Export cancelled.",
        requires: ["inspect"],
      },
      {
        id: "reset",
        label: "Reset password",
        effect: "Compromised password replaced. Previous credentials invalidated.",
        requires: ["revoke"],
      },
      {
        id: "mfa",
        label: "Enable simulated MFA",
        effect: "MFA enabled; all future logins require a second factor.",
        requires: ["reset"],
      },
      {
        id: "ignore",
        label: "Dismiss login alert",
        effect: "The attacker still has access. Investigate before dismissing.",
        unsafe: true,
      },
    ],
    explanation:
      "Revoking the active session stops immediate access. A password reset removes the stolen credential, while MFA reduces future takeover risk. MFA alone does not necessarily terminate existing sessions.",
    hints: [
      "Compare session locations, device fingerprints, and timestamps.",
      "S-09 is suspicious: new device, impossible travel, and a data export.",
      "Investigate → revoke S-09 → reset password → enable MFA.",
    ],
  },
  {
    id: "ransomware",
    category: "Ransomware Containment",
    title: "Beat the encryption clock",
    description: "Contain infection. Protect backups. Restore safely.",
    minutes: 15,
    briefing:
      "Endpoint PC-07 is encrypting files. Contain the infection first, preserve offline backups, remove the virtual infection, then restore services from a verified clean snapshot.",
    evidence: [
      "10:03  PC-07  mass file renames: .locked extension",
      "10:04  PC-07 attempts connection to backup-store",
      "10:04  Clean offline snapshot available: yesterday 23:00",
    ],
    actions: [
      {
        id: "isolate",
        label: "Disconnect PC-07",
        effect: "PC-07 network disconnected. Encryption cannot spread to shared services.",
      },
      {
        id: "protect",
        label: "Protect offline backups",
        effect: "Backup-store access locked. Offline snapshot remains untouched.",
        requires: ["isolate"],
      },
      {
        id: "clean",
        label: "Remove virtual infection",
        effect: "PC-07 rebuilt in the sandbox from a known-good image.",
        requires: ["protect"],
      },
      {
        id: "restore",
        label: "Restore clean snapshot",
        effect: "Snapshot verified and restored. Services online; no encrypted files detected.",
        requires: ["clean"],
      },
      {
        id: "early",
        label: "Restore before containment",
        effect: "Active infection re-encrypts restored files. Contain and clean first.",
        unsafe: true,
      },
    ],
    explanation:
      "Isolation limited spread, backup protection preserved recovery options, and rebuilding removed the infection. Restoring only after cleaning avoids reinfection. Recovery should include integrity checks and root-cause investigation.",
    hints: [
      "Do not restore while the infection is active.",
      "Disconnect PC-07 and protect the offline snapshot before rebuilding.",
      "Disconnect → protect backups → remove infection → restore.",
    ],
  },
  {
    id: "web",
    category: "Web Application Defense",
    title: "Close the open door",
    description: "Find malicious requests and patch vulnerabilities.",
    minutes: 12,
    briefing:
      "A lab shop is receiving suspicious search requests. Inspect the payload and vulnerable query, apply parameterized queries, escape rendered output, and verify the fix.",
    evidence: [
      "11:23  GET /search?q=' OR 1=1 --  returned 500 records",
      "Query: SELECT * FROM products WHERE name = '" + "<user_input>'",
      "11:24  GET /search?q=<script>alert(1)</script>  reflected as HTML",
    ],
    actions: [
      {
        id: "inspect",
        label: "Inspect malicious requests",
        effect: "SQL injection and reflected XSS found. Input is concatenated into SQL and HTML.",
      },
      {
        id: "parameterize",
        label: "Parameterize SQL query",
        effect: "Query now uses bound parameters. SQL payload treated as a literal string.",
        requires: ["inspect"],
      },
      {
        id: "escape",
        label: "Escape rendered output",
        effect: "Context-aware HTML output escaping applied. Scripts render as text.",
        requires: ["parameterize"],
      },
      {
        id: "verify",
        label: "Run security checks",
        effect: "SQL injection returns no leaked records; reflected script does not execute.",
        requires: ["escape"],
      },
      {
        id: "filter",
        label: "Only filter quote characters",
        effect: "Character filters are bypassable and do not fix the unsafe query.",
        unsafe: true,
      },
    ],
    explanation:
      "Parameterized queries separate SQL instructions from user data. Context-aware output encoding prevents injected HTML from executing. Filtering a few characters is not a reliable substitute for fixing the underlying sinks.",
    hints: [
      "Find where untrusted input becomes SQL or HTML.",
      "Use bound SQL parameters and escape output in the correct rendering context.",
      "Inspect → parameterize query → escape output → run checks.",
    ],
  },
];
export type Challenge = {
  id: string;
  title: string;
  topic: string;
  description: string;
  objective: string;
  answer: string;
  files: Record<string, string>;
  hints: string[];
  explanation: string;
};
export const challenges: Challenge[] = [
  {
    id: "first-steps",
    title: "Your first foothold",
    topic: "Terminal navigation",
    description: "Every investigation starts with finding your way.",
    objective: "Navigate to /home/analyst/docs and read welcome.txt. Submit the flag inside.",
    answer: "CA{first_steps}",
    files: {
      "/home/analyst/readme.txt": "The first clue is in the docs directory.",
      "/home/analyst/docs/welcome.txt": "Welcome, analyst. Your flag is CA{first_steps}",
    },
    hints: [
      "List the current directory with ls.",
      "Use cd docs, then ls to find a text file.",
      "Run cat welcome.txt in /home/analyst/docs.",
    ],
    explanation:
      "ls lists files, cd changes directory, and cat reads a file. Absolute paths start at the virtual root.",
  },
  {
    id: "hidden-flag",
    title: "Hidden in plain sight",
    topic: "Hidden files",
    description: "The most useful clue isn’t always visible.",
    objective: "Find the hidden file in your home directory and submit its flag.",
    answer: "CA{look_closer}",
    files: {
      "/home/analyst/readme.txt": "Some files begin with a dot.",
      "/home/analyst/.secret": "CA{look_closer}",
    },
    hints: [
      "A normal ls hides dotfiles.",
      "Use ls -a to include hidden files.",
      "Read .secret with cat .secret.",
    ],
    explanation:
      "Files beginning with a dot are conventionally hidden from normal directory listings, not protected or encrypted.",
  },
  {
    id: "log-trail",
    title: "Follow the log trail",
    topic: "Log investigation",
    description: "A thousand events. One suspicious connection.",
    objective:
      "Investigate /var/log/auth.log and submit the IP address associated with the successful suspicious login.",
    answer: "203.0.113.77",
    files: {
      "/home/analyst/readme.txt": "Authentication events are in /var/log/auth.log.",
      "/var/log/auth.log":
        "08:10 SUCCESS trusted user=alex ip=192.0.2.18\n08:11 FAILED user=alex ip=203.0.113.77\n08:12 FAILED user=alex ip=203.0.113.77\n08:13 SUCCESS suspicious user=alex ip=203.0.113.77\n08:14 SUCCESS trusted user=sam ip=192.0.2.20",
    },
    hints: [
      "Read the authentication log or filter it with grep.",
      "Search for suspicious in /var/log/auth.log.",
      "Run grep suspicious /var/log/auth.log and submit the IP.",
    ],
    explanation:
      "Correlating failures with a later success can reveal a compromised account. Documentation-range IPs are used in this lab.",
  },
  {
    id: "cipher",
    title: "Crack the simple cipher",
    topic: "Cryptography",
    description: "Decode a message from an intercepted note.",
    objective: "Read cipher.txt. Decode the ROT13 message and submit the flag.",
    answer: "CA{rotate_thirteen}",
    files: {
      "/home/analyst/cipher.txt":
        "Cipher: ROT13\nPN{ebgngr_guvegrra}\nRotate each alphabetic character 13 places.",
      "/home/analyst/rot13.txt": "ABCDEFGHIJKLMNOPQRSTUVWXYZ\nNOPQRSTUVWXYZABCDEFGHIJKLM",
    },
    hints: [
      "ROT13 shifts letters 13 positions and leaves symbols unchanged.",
      "Use rot13.txt as a lookup table. PN becomes CA.",
      "The decoded flag is CA{rotate_thirteen}.",
    ],
    explanation:
      "ROT13 is a substitution puzzle, not secure encryption: applying it twice restores the original text.",
  },
  {
    id: "robots",
    title: "The forgotten endpoint",
    topic: "Web reconnaissance",
    description: "Read what a lab website leaves behind.",
    objective:
      "Inspect the lab website’s robots.txt, then retrieve the listed hidden path and submit the flag.",
    answer: "CA{robots_are_public}",
    files: {
      "/home/analyst/readme.txt": "Only https://lab.local is available in this sandbox.",
      "/web/robots.txt": "User-agent: *\nDisallow: /training-vault",
      "/web/training-vault": "CA{robots_are_public}",
      "/web/index": "CyberArena training site",
    },
    hints: [
      "Use curl https://lab.local/robots.txt.",
      "The Disallow entry lists a path, not an access restriction.",
      "Request https://lab.local/training-vault.",
    ],
    explanation:
      "robots.txt is public crawler guidance, not an authorization mechanism. Real private endpoints require access controls.",
  },
  {
    id: "headers",
    title: "A missing line of defense",
    topic: "Web security headers",
    description: "A tiny header can make a big difference.",
    objective:
      "Inspect the lab response with curl -I https://lab.local. Submit the missing header that controls allowed script sources.",
    answer: "content-security-policy",
    files: {
      "/home/analyst/readme.txt": "Inspect the HTTP headers. Which header controls script sources?",
      "/web/index":
        "HTTP/1.1 200 OK\nContent-Type: text/html\nX-Content-Type-Options: nosniff\nStrict-Transport-Security: max-age=31536000",
    },
    hints: [
      "Use curl -I to inspect the simulated headers.",
      "The missing header is commonly abbreviated CSP.",
      "Submit Content-Security-Policy.",
    ],
    explanation:
      "Content-Security-Policy can constrain where scripts load from. It complements, rather than replaces, safe output encoding.",
  },
];
