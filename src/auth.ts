import { getSettings, setSetting, redirect } from "./lib";
import { tr } from "./i18n";

const COOKIE = "ms_session";
const SESSION_DAYS = 7;
// Free Cloudflare Workers allow ~10 ms CPU per request; PBKDF2 at 120k
// iterations can exceed that on setup/login. 10k iterations stays within budget.
const PBKDF2_ITERATIONS = 10_000;

function toHex(bytes: Uint8Array): string {
	return Array.from(bytes)
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
}

function fromHex(hex: string): Uint8Array {
	const out = new Uint8Array(hex.length / 2);
	for (let i = 0; i < out.length; i++) {
		out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
	}
	return out;
}

function b64urlEncode(bytes: Uint8Array): string {
	let str = "";
	for (const b of bytes) {
		str += String.fromCharCode(b);
	}
	return btoa(str).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function b64urlDecode(str: string): Uint8Array {
	const padded =
		str.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - (str.length % 4)) % 4);
	const bin = atob(padded);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) {
		out[i] = bin.charCodeAt(i);
	}
	return out;
}

export async function hashPassword(password: string): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const key = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(password),
		"PBKDF2",
		false,
		["deriveBits"],
	);
	const bits = await crypto.subtle.deriveBits(
		{ name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
		key,
		256,
	);
	return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const parts = stored.split("$");
	const legacy = parts.length === 3;
	if (parts[0] !== "pbkdf2" || (!legacy && parts.length !== 4)) {
		return false;
	}
	const iterations = legacy ? 120_000 : Number.parseInt(parts[1], 10);
	if (!Number.isFinite(iterations) || iterations < 1000 || iterations > 200_000) {
		return false;
	}
	try {
		const salt = fromHex(legacy ? parts[1] : parts[2]);
		const expected = fromHex(legacy ? parts[2] : parts[3]);
		const key = await crypto.subtle.importKey(
			"raw",
			new TextEncoder().encode(password),
			"PBKDF2",
			false,
			["deriveBits"],
		);
		const bits = new Uint8Array(
			await crypto.subtle.deriveBits(
				{ name: "PBKDF2", salt, iterations, hash: "SHA-256" },
				key,
				256,
			),
		);
		if (bits.length !== expected.length) {
			return false;
		}
		let diff = 0;
		for (let i = 0; i < bits.length; i++) {
			diff |= bits[i] ^ expected[i];
		}
		return diff === 0;
	} catch {
		return false;
	}
}

async function getSessionSecret(db: D1Database): Promise<string> {
	const settings = await getSettings(db);
	if (settings.session_secret) {
		return settings.session_secret;
	}
	const secret = toHex(crypto.getRandomValues(new Uint8Array(32)));
	await setSetting(db, "session_secret", secret);
	return secret;
}

async function sign(payload: string, secret: string): Promise<string> {
	const key = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	return toHex(
		new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))),
	);
}

export async function createSessionCookie(db: D1Database, request: Request): Promise<string> {
	const secret = await getSessionSecret(db);
	const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86_400;
	const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify({ exp })));
	const sig = await sign(payload, secret);
	const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
	return `${COOKIE}=${payload}.${sig}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86_400}${secure}`;
}

export function getCookie(request: Request, name: string): string {
	const header = request.headers.get("cookie") ?? "";
	for (const part of header.split(";")) {
		const [k, ...v] = part.trim().split("=");
		if (k === name) {
			return decodeURIComponent(v.join("="));
		}
	}
	return "";
}

export async function isValidSession(db: D1Database, request: Request): Promise<boolean> {
	const token = getCookie(request, COOKIE);
	if (!token || !token.includes(".")) {
		return false;
	}
	const [payload, sig] = token.split(".");
	if (!payload || !sig) {
		return false;
	}
	try {
		const secret = await getSessionSecret(db);
		const expected = await sign(payload, secret);
		if (expected.length !== sig.length) {
			return false;
		}
		let diff = 0;
		for (let i = 0; i < expected.length; i++) {
			diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
		}
		if (diff !== 0) {
			return false;
		}
		const data: unknown = JSON.parse(new TextDecoder().decode(b64urlDecode(payload)));
		if (
			typeof data === "object" &&
			data !== null &&
			"exp" in data &&
			typeof data.exp === "number"
		) {
			return data.exp > Math.floor(Date.now() / 1000);
		}
		return false;
	} catch {
		return false;
	}
}

export function clearSessionCookie(request: Request): string {
	const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
	return `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}

export async function hasAdminPassword(db: D1Database): Promise<boolean> {
	const settings = await getSettings(db);
	return Boolean(settings.admin_password_hash);
}

export async function requireAdmin(db: D1Database, request: Request): Promise<Response | null> {
	if (await isValidSession(db, request)) {
		return null;
	}
	const loginUrl = (await hasAdminPassword(db)) ? "/admin/login" : "/admin/setup";
	return redirect(loginUrl);
}

export function sameOrigin(request: Request): boolean {
	const origin = request.headers.get("origin");
	if (!origin || origin === "null") {
		return true;
	}
	try {
		return new URL(origin).host === new URL(request.url).host;
	} catch {
		return false;
	}
}

export function unauthorized(settings: Record<string, string> = {}): Response {
	return htmlError(
		"Forbidden",
		"This request could not be verified. Please reload the page and try again.",
		403,
		settings,
	);
}

export function htmlError(
	title: string,
	message: string,
	status: number,
	settings: Record<string, string> = {},
): Response {
	const pageTitle = tr(settings, title);
	const pageMessage = tr(settings, message);
	return new Response(
		`<!doctype html><html lang="${escHtml(settings.store_language || "en")}" dir="${settings.store_language === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(pageTitle)}</title><style>body{font-family:system-ui,sans-serif;background:#f6f7fb;color:#141824;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}.card{background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:24px;max-width:420px;box-shadow:0 1px 3px rgba(16,24,40,.08)}h1{font-size:20px;margin:0 0 8px}p{margin:0 0 16px;color:#667085}a{color:#2257e8}</style></head><body><div class="card"><h1>${escHtml(pageTitle)}</h1><p>${escHtml(pageMessage)}</p><a href="/admin">${escHtml(tr(settings, "Go to dashboard"))}</a></div></body></html>`,
		{ status, headers: { "content-type": "text/html; charset=utf-8" } },
	);
}

function escHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}
