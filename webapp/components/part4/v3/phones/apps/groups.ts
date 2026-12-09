// The phone's apps, grouped by the kind of interface. Only text interfaces
// that belong to this situation (a relationship, a break-up) are here. The
// options control lists them by these groups.

export const APP_GROUPS = [
  {
    id: "chat",
    // A room with one other person; each follows the "Messages" option (types.ts Direction).
    label: "1 Chat",
    apps: ["messages", "kakaotalk", "instagram-dm", "whatsapp", "telegram", "line", "messenger", "snapchat", "signal", "discord", "karrot"],
  },
  { id: "ai", label: "2 AI chat", apps: ["chatgpt", "gemini", "character-ai"] },
  { id: "posts", label: "3 Posts and comments", apps: ["x", "threads", "reddit", "everytime", "blind", "naver"] },
  { id: "media", label: "4 Media", apps: ["tiktok", "instagram", "photos"] },
  { id: "writing", label: "5 Writing and search", apps: ["notes", "mail", "docs", "safari"] },
  { id: "system", label: "6 Phone and system", apps: ["voicemail", "lock"] },
] as const;

export type PhoneApp = (typeof APP_GROUPS)[number]["apps"][number];

/**
 * Every app, in the order seats take them: kinds are mixed, so a field of any
 * size shows several (the first twelve fill the default grid). The lock
 * screen is not one: it lies on top of an app, and only on a "We were toxic"
 * line. No app looks like a lock screen either: v2's notification summary (a
 * wallpaper and a stack of notifications through the whole song) was taken
 * out (user, 2026-12-09), so a wallpaper means that line and nothing else.
 */
export const APPS: readonly PhoneApp[] = [
  "messages", "kakaotalk", "safari", "whatsapp", "everytime", "chatgpt",
  "voicemail", "tiktok", "karrot", "instagram", "photos", "x",
  "telegram", "reddit", "notes",
  "naver", "snapchat", "mail", "line", "discord",
  "instagram-dm", "blind", "character-ai",
  "threads", "signal", "gemini", "messenger", "docs",
];
