// The phone states: the places a phone holds text — chats, social posts and
// comments, mail, search, translation, community boards, transfers, notes,
// the camera roll, the lock screen. Each takes the
// sung line in its own slot (see each folder's header). Add a state by giving
// it a folder under apps/, a PhoneApp name in ../states.ts, and an entry
// here.

import type { ComponentType } from "react";
import type { PhoneApp } from "./groups";
import ChatGPTApp from "./chatgpt";
import DiscordApp from "./discord";
import InstagramApp from "./instagram";
import InstagramDMApp from "./instagram-dm";
import KakaoTalkApp from "./kakaotalk";
import LineApp from "./line";
import LockApp from "./lock";
import MessagesApp from "./messages";
import MessengerApp from "./messenger";
import NotesApp from "./notes";
import TelegramApp from "./telegram";
import ThreadsApp from "./threads";
import TikTokApp from "./tiktok";
import VoicemailApp from "./voicemail";
import MailApp from "./mail";
import AiSummaryApp from "./ai-summary";
import SafariApp from "./safari";
import NaverApp from "./naver";
import EverytimeApp from "./everytime";
import BlindApp from "./blind";
import KarrotApp from "./karrot";
import RedditApp from "./reddit";
import SnapchatApp from "./snapchat";
import SignalApp from "./signal";
import CharacterAiApp from "./character-ai";
import GeminiApp from "./gemini";
import DocsApp from "./docs";
import PhotosApp from "./photos";
import type { PhoneAppProps } from "./types";
import WhatsAppApp from "./whatsapp";
import XApp from "./x";

export type PhoneAppDefinition = {
  readonly id: PhoneApp;
  readonly label: string;
  readonly Screen: ComponentType<PhoneAppProps>;
  /** Status-bar glyphs over this state: "light" on dark screens. */
  readonly statusTone: "light" | "dark";
  /** Sung lines the state keeps (the thread's scrollback, the feed, the notification stack). */
  readonly history: number;
};

const state = (id: PhoneApp, label: string, Screen: ComponentType<PhoneAppProps>, statusTone: "light" | "dark", history: number): PhoneAppDefinition => ({
  id,
  label,
  Screen,
  statusTone,
  history,
});

export const PHONE_APPS: Readonly<Record<PhoneApp, PhoneAppDefinition>> = {
  messages: state("messages", "Messages", MessagesApp, "dark", 24),
  kakaotalk: state("kakaotalk", "KakaoTalk", KakaoTalkApp, "dark", 24),
  "instagram-dm": state("instagram-dm", "Instagram DM", InstagramDMApp, "dark", 24),
  whatsapp: state("whatsapp", "WhatsApp", WhatsAppApp, "dark", 24),
  x: state("x", "X", XApp, "light", 12),
  chatgpt: state("chatgpt", "ChatGPT", ChatGPTApp, "dark", 24),
  telegram: state("telegram", "Telegram", TelegramApp, "dark", 24),
  tiktok: state("tiktok", "TikTok", TikTokApp, "light", 1),
  instagram: state("instagram", "Instagram", InstagramApp, "dark", 12),
  line: state("line", "LINE", LineApp, "dark", 24),
  discord: state("discord", "Discord", DiscordApp, "light", 24),
  threads: state("threads", "Threads", ThreadsApp, "dark", 8),
  messenger: state("messenger", "Messenger", MessengerApp, "dark", 24),
  notes: state("notes", "Notes", NotesApp, "dark", 24),
  "voicemail": state("voicemail", "Voicemail", VoicemailApp, "dark", 8),
  "mail": state("mail", "Mail", MailApp, "light", 10),
  "ai-summary": state("ai-summary", "Notification summary", AiSummaryApp, "light", 6),
  "safari": state("safari", "Safari", SafariApp, "dark", 8),
  "naver": state("naver", "NAVER 지식iN", NaverApp, "light", 8),
  "everytime": state("everytime", "에브리타임", EverytimeApp, "dark", 40),
  "blind": state("blind", "Blind", BlindApp, "dark", 40),
  "karrot": state("karrot", "당근", KarrotApp, "dark", 24),
  "reddit": state("reddit", "Reddit", RedditApp, "dark", 12),
  "snapchat": state("snapchat", "Snapchat", SnapchatApp, "dark", 1),
  "signal": state("signal", "Signal", SignalApp, "dark", 3),
  "character-ai": state("character-ai", "Character.AI", CharacterAiApp, "light", 24),
  "gemini": state("gemini", "Gemini", GeminiApp, "dark", 24),
  "docs": state("docs", "Google Docs", DocsApp, "dark", 30),
  "photos": state("photos", "Photos", PhotosApp, "light", 24),
  lock: state("lock", "Lock screen", LockApp, "light", 6),
};

/** Every state, in the order the verses deal them to seats; the lock screen lies on top. */
export const PHONE_APP_ORDER = Object.keys(PHONE_APPS) as readonly PhoneApp[];
