import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";
import { hashPassword, verifyPassword } from "../src/auth";
import { adminLayout } from "../src/render";
import {
	deliveryFeeFor,
	normalizeColors,
	normalizeImages,
	normalizeVariants,
	parseDeliveryFees,
	pixelIds,
} from "../src/lib";

function toHex(bytes: Uint8Array): string {
	return Array.from(bytes)
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
}

it("responds to health check", async () => {
	const response = await exports.default.fetch("https://example.com/health");
	expect(response.status).toBe(200);
	expect(await response.text()).toBe('{"ok":true,"service":"mystore"}');
});

it("hashes and verifies passwords (current and legacy format)", async () => {
	const hash = await hashPassword("MyPassword123!");
	expect(await verifyPassword("MyPassword123!", hash)).toBe(true);
	expect(await verifyPassword("WrongPassword123!", hash)).toBe(false);
	const legacy = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode("LegacyPass123!"),
		"PBKDF2",
		false,
		["deriveBits"],
	);
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const bits = new Uint8Array(
		await crypto.subtle.deriveBits(
			{ name: "PBKDF2", salt, iterations: 120_000, hash: "SHA-256" },
			legacy,
			256,
		),
	);
	const legacyHash = `pbkdf2$${toHex(salt)}$${toHex(bits)}`;
	expect(await verifyPassword("LegacyPass123!", legacyHash)).toBe(true);
});

it("parses delivery fees and pixel IDs", () => {
	const settings = {
		default_delivery_fee: "500",
		delivery_fees: "Alger=400\nOran=600\nInvalid=abc",
		pixel_id: "123456789012345",
		extra_pixel_ids: "987654321098765, 123456789012345, bad",
	};
	expect(parseDeliveryFees(settings)).toEqual({ alger: 400, oran: 600 });
	expect(deliveryFeeFor(settings, "Alger")).toBe(400);
	expect(deliveryFeeFor(settings, "Constantine")).toBe(500);
	expect(pixelIds(settings)).toEqual(["123456789012345", "987654321098765"]);
});

it("normalizes JSON array strings and plain text for product options", () => {
	expect(normalizeImages('["/img/a.png","/img/b.png"]')).toEqual(["/img/a.png", "/img/b.png"]);
	expect(normalizeImages("https://example.com/a.jpg\nhttps://example.com/b.jpg")).toEqual([
		"https://example.com/a.jpg",
		"https://example.com/b.jpg",
	]);
	expect(normalizeVariants('["M (60-70kg)","L (70-80kg)"]')).toEqual([
		"M (60-70kg)",
		"L (70-80kg)",
	]);
	expect(normalizeVariants("S\nXL")).toEqual(["S", "XL"]);
	expect(normalizeColors('[{"label":"أحمر","data_label":"red","hex":"#dc2626"}]')).toEqual([
		{ label: "أحمر", data_label: "red", hex: "#dc2626" },
	]);
});

it("uses admin_language for the dashboard sidebar, not store_language", () => {
	const html = adminLayout("Settings", "", "settings", {
		admin_language: "fr",
		store_language: "ar",
		store_dir: "rtl",
	});
	expect(html).toContain('lang="fr" dir="ltr" translate="no"');
	expect(html).toContain("Aperçu");
	expect(html).toContain("Paramètres");
	expect(html).toContain("Langue");
	expect(html).toContain(">Français</option>");
	expect(html).not.toContain("اللغة");
});
