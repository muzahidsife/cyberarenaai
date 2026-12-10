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
  level: 1 | 2;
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
    level: 1,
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
    level: 1,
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
    level: 1,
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
    level: 1,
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
    level: 1,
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
    level: 1,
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
  {
    id: "incident-correlation",
    level: 2,
    title: "Follow the incident timeline",
    topic: "Incident response",
    description: "Correlate authentication events to identify a suspicious session.",
    objective:
      "Review the case notes and simulated authentication log. Submit the IP tied to the suspicious successful login.",
    answer: "198.51.100.42",
    files: {
      "/home/analyst/case-notes.txt":
        "Case IR-204: Review the authentication timeline for analyst nina. A successful login after repeated failures needs investigation.",
      "/var/log/auth.log":
        "22:03 FAILED user=nina ip=192.0.2.44\n22:06 FAILED user=nina ip=198.51.100.42\n22:08 SUCCESS user=nina ip=198.51.100.42 status=suspicious\n22:11 SUCCESS user=lee ip=192.0.2.51 status=trusted",
    },
    hints: [
      "Read the case notes, then inspect the authentication log.",
      "Compare the failed attempts with the later suspicious success for nina.",
      "Use grep suspicious /var/log/auth.log to isolate the relevant event.",
    ],
    explanation:
      "A timeline helps distinguish ordinary access from a suspicious session. Correlate identity, result, and source address before containment; these addresses are documentation-only examples.",
  },
  {
    id: "header-audit",
    level: 2,
    title: "Harden the training site",
    topic: "Web defense",
    description: "Audit a simulated response and spot a missing browser safeguard.",
    objective:
      "Inspect the simulated response headers and submit the missing policy that restricts allowed script sources.",
    answer: "content-security-policy",
    files: {
      "/home/analyst/reviews/header-check.txt":
        "Review target: https://lab.local\nCheck the response headers for browser-side protections. Do not contact any other host.",
      "/web/index":
        "HTTP/1.1 200 OK\nContent-Type: text/html\nX-Content-Type-Options: nosniff\nStrict-Transport-Security: max-age=31536000\nAudit note: Content-Security-Policy is missing",
    },
    hints: [
      "Use curl -I https://lab.local to read the simulated response.",
      "The response already lists content type and transport protections.",
      "Submit the standard policy name abbreviated CSP.",
    ],
    explanation:
      "A Content-Security-Policy can limit trusted script sources. It should be designed and tested for the application rather than copied blindly.",
  },
  {
    id: "code-review",
    level: 2,
    title: "Review the search endpoint",
    topic: "Secure code review",
    description: "Choose a safe way to keep user input separate from database instructions.",
    objective:
      "Read the simulated review notes and submit the query pattern that safely handles user input.",
    answer: "parameterized query",
    files: {
      "/home/analyst/reviews/search-route.txt":
        "Review finding: the search handler joins a user-supplied term into a query string.\nRequired remediation: use a parameterized query with a bound value.\nVerification: confirm the input is treated only as data.",
      "/home/analyst/reviews/checklist.txt":
        "Secure review checklist\n1. Identify untrusted input.\n2. Trace the data flow.\n3. Prefer parameterized queries over string concatenation.",
    },
    hints: [
      "Read the search-route review and the checklist.",
      "The fix should separate the query structure from the submitted value.",
      "Submit the two-word safe query pattern named in the notes.",
    ],
    explanation:
      "Parameterized queries keep input values separate from SQL instructions. The challenge reviews a written scenario only; no database or live endpoint is involved.",
  },
  {
    id: "cloud-config",
    level: 2,
    title: "Lock down the storage policy",
    topic: "Configuration review",
    description: "Find the overly broad permission in a fictional storage policy.",
    objective:
      "Inspect the policy review and submit the public permission that must be removed.",
    answer: "public read",
    files: {
      "/home/analyst/cases/storage-policy.txt":
        "Bucket: training-archive\nCurrent access: public read\nApproved access: named training service account only\nReview action: remove the public read grant and verify access is private.",
      "/home/analyst/cases/change-record.txt":
        "Change CHG-318\nOwner: platform team\nValidation: confirm anonymous visitors cannot list or retrieve stored files.",
    },
    hints: [
      "Read the storage policy and its change record.",
      "Compare current access with the approved service-account-only access.",
      "Submit the two-word permission marked for removal.",
    ],
    explanation:
      "Least privilege means granting access only to the intended identity. This is a fictional policy review and makes no cloud requests.",
  },
  {
    id: "recovery-check",
    level: 2,
    title: "Verify the clean restore",
    topic: "Recovery assurance",
    description: "Use a simulated verification report to select a trusted recovery point.",
    objective:
      "Read the recovery notes and submit the snapshot label whose integrity checks passed.",
    answer: "snapshot-04",
    files: {
      "/home/analyst/recovery/verification.txt":
        "Snapshot-03: integrity check failed; do not restore.\nSnapshot-04: offline copy; integrity checks passed; approved for recovery.\nSnapshot-05: still under review.",
      "/home/analyst/recovery/runbook.txt":
        "Recovery order: contain the incident, validate a clean offline copy, restore the approved snapshot, then verify services.",
    },
    hints: [
      "Read the verification report and recovery runbook.",
      "Choose the offline snapshot with passed integrity checks and recovery approval.",
      "Submit its snapshot label exactly as written.",
    ],
    explanation:
      "A safe recovery point should be isolated, integrity-checked, and explicitly approved. The scenario only reads static training files.",
  },
  {
    id: "mailbox-audit",
    level: 2,
    title: "Trace a suspicious mailbox rule",
    topic: "Account investigation",
    description: "Compare an audit trail with approved settings to find unauthorized forwarding.",
    objective:
      "Inspect the simulated mail audit and approved rules. Submit the ID of the unauthorized forwarding rule.",
    answer: "rule-17",
    files: {
      "/home/analyst/cases/approved-mail-rules.txt":
        "Approved rules for account alex: rule-02 (label receipts). No external forwarding rules are approved.",
      "/var/log/mail/audit.log":
        "14:20 UPDATE rule-02 action=label source=admin-console\n14:26 ADD rule-17 action=forward destination=external status=unapproved\n14:30 REVIEW rule-17 status=flagged",
    },
    hints: [
      "Read the approved rules and the simulated audit log.",
      "Look for an added forwarding rule that is not on the approved list.",
      "Submit the rule ID shown beside the unapproved action.",
    ],
    explanation:
      "Comparing audit events with approved settings can reveal unauthorized forwarding. In a real incident, revoke the rule through authorized account controls and preserve the audit evidence.",
  },
];
