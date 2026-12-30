import {
	deliveryFeeFor,
	formValue,
	getSettings,
	json,
	normalizeColors,
	normalizeOffers,
	normalizeProductVariants,
	isColorAvailable,
	parseIntSafe,
	pixelIds,
	t,
} from "./lib";
import type { Row } from "./lib";
import { tr } from "./i18n";

export interface Order {
	id: number;
	order_code: string;
	product_id: number | null;
	page_id: number | null;
	product_name: string;
	variant: string;
	quantity: number;
	customer_name: string;
	phone: string;
	wilaya: string;
	address: string;
	notes: string;
	unit_price: number;
	delivery_fee: number;
	total_price: number;
	status: string;
	event_id: string;
	offer_label: string;
	selected_colors: string;
	selected_color_labels: string;
	selected_size: string;
	meta_sent: number;
	tiktok_sent: number;
	sheets_sent: number;
	created_at: string;
}

function normalizePhone(phone: string): string {
	const digits = String(phone ?? "").replaceAll(/[^\d+]/g, "");
	let out = digits.replaceAll("+", "");
	if (out.startsWith("00213")) {
		out = out.slice(5);
	} else if (out.startsWith("213")) {
		out = out.slice(3);
	} else if (out.startsWith("0")) {
		out = out.slice(1);
	}
	return "+213" + out;
}

async function sha256(value: string): Promise<string> {
	return Array.from(
		new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))),
	)
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
}

function getCookieVal(request: Request, name: string): string {
	for (const part of (request.headers.get("cookie") ?? "").split(";")) {
		const [k, ...v] = part.trim().split("=");
		if (k === name) {
			return decodeURIComponent(v.join("="));
		}
	}
	return "";
}

export async function sendMetaCapi(
	order: Order,
	settings: Record<string, string>,
	request: Request,
): Promise<boolean> {
	const ids = pixelIds(settings);
	const token = (settings.capi_token ?? "").trim();
	if (!ids.length || !token) {
		return false;
	}
	const userData: Record<string, string> = {};
	const phone = normalizePhone(order.phone).slice(1);
	if (phone.length > 6) {
		userData.ph = await sha256(phone);
		userData.external_id = await sha256(phone);
	}
	const ip = request.headers.get("cf-connecting-ip") ?? "";
	if (ip) {
		userData.client_ip_address = ip;
	}
	const ua = request.headers.get("user-agent") ?? "";
	if (ua) {
		userData.client_user_agent = ua;
	}
	const fbp = getCookieVal(request, "_fbp");
	if (fbp) {
		userData.fbp = fbp;
	}
	const fbc = getCookieVal(request, "_fbc");
	if (fbc) {
		userData.fbc = fbc;
	}

	const payload = {
		data: [
			{
				event_name: "Purchase",
				event_time: Math.floor(Date.now() / 1000),
				event_id: order.event_id || `order_${order.order_code}`,
				action_source: "website",
				event_source_url: request.headers.get("referer") || new URL(request.url).origin,
				user_data: userData,
				custom_data: {
					value: Number(order.total_price || 0),
					currency: settings.currency || "DZD",
					content_ids: [String(order.product_id || "")],
					content_name: order.product_name,
					content_type: "product",
					num_items: Number(order.quantity || 1),
					order_id: order.order_code,
				},
			},
		],
	};
	const results = await Promise.all(
		ids.map(async (pixelId) => {
			const url = `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`;
			try {
				const res = await fetch(url, {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(payload),
				});
				return res.ok;
			} catch {
				return false;
			}
		}),
	);
	return results.every(Boolean);
}

export async function sendTikTok(
	order: Order,
	settings: Record<string, string>,
	request: Request,
): Promise<boolean> {
	const pixelId = (settings.tiktok_pixel_id ?? "").trim();
	const token = (settings.tiktok_access_token ?? "").trim();
	if (!/^[A-Za-z0-9]{6,40}$/.test(pixelId) || !token) {
		return false;
	}
	const user: Record<string, string> = {};
	const phone = normalizePhone(order.phone);
	if (phone.length > 6) {
		user.phone_number = await sha256(phone);
	}
	const ip = request.headers.get("cf-connecting-ip") ?? "";
	if (ip) {
		user.ip = ip;
	}
	const ua = request.headers.get("user-agent") ?? "";
	if (ua) {
		user.user_agent = ua;
	}
	const fbp = getCookieVal(request, "_ttp");
	if (fbp) {
		user.ttp = fbp;
	}
	const payload = {
		event_source: "web",
		event_source_id: pixelId,
		event_data: [
			{
				event_name: "Purchase",
				event_time: Math.floor(Date.now() / 1000),
				event_id: order.event_id || `order_${order.order_code}`,
				page_url: request.headers.get("referer") || new URL(request.url).origin,
				user,
				properties: {
					value: Number(order.total_price || 0),
					currency: settings.currency || "DZD",
					content_ids: [String(order.product_id || "")],
					content_type: "product",
					order_id: order.order_code,
					num_items: Number(order.quantity || 1),
				},
			},
		],
	};
	try {
		const res = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
			method: "POST",
			headers: { "content-type": "application/json", "Access-Token": token },
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			return false;
		}
		const body: unknown = await res.json();
		return typeof body === "object" && body !== null && "code" in body && body.code === 0;
	} catch {
		return false;
	}
}

export async function sendSheets(order: Order, settings: Record<string, string>): Promise<boolean> {
	const url = (settings.sheets_webhook ?? "").trim();
	if (!/^https:\/\/script\.google\.com\/macros\/s\//.test(url)) {
		return false;
	}
	const row = {
		order_code: order.order_code,
		created_at: order.created_at,
		product: order.product_name,
		variant: order.variant,
		offer: order.offer_label,
		colors: order.selected_colors,
		colors_data: order.selected_color_labels,
		size: order.selected_size,
		quantity: order.quantity,
		customer_name: order.customer_name,
		phone: order.phone,
		wilaya: order.wilaya,
		address: order.address,
		notes: order.notes,
		unit_price: order.unit_price,
		delivery_fee: order.delivery_fee,
		total_price: order.total_price,
		currency: settings.currency || "DZD",
		status: order.status,
	};
	try {
		const res = await fetch(url, {
			method: "POST",
			headers: { "content-type": "text/plain;charset=utf-8" },
			body: JSON.stringify(row),
			redirect: "follow",
		});
		return res.ok;
	} catch {
		return false;
	}
}

export async function runIntegrations(
	db: D1Database,
	order: Order,
	settings: Record<string, string>,
	request: Request,
): Promise<void> {
	const [metaOk, sheetsOk, tiktokOk] = await Promise.all([
		sendMetaCapi(order, settings, request),
		sendSheets(order, settings),
		sendTikTok(order, settings, request),
	]);
	await db
		.prepare("UPDATE orders SET meta_sent = ?, sheets_sent = ?, tiktok_sent = ? WHERE id = ?")
		.bind(metaOk ? 1 : 0, sheetsOk ? 1 : 0, tiktokOk ? 1 : 0, order.id)
		.run();
}

export async function createOrder(
	db: D1Database,
	request: Request,
	ctx: ExecutionContext,
): Promise<Response> {
	const settings = await getSettings(db);
	if (!sameOriginCheck(request)) {
		return json({ ok: false, error: t(settings, "invalidOrigin") }, 403);
	}

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return json({ ok: false, error: t(settings, "invalidForm") }, 400);
	}

	const honeypot = formValue(form, "website");
	const startedAt = parseIntSafe(formValue(form, "started_at"), 0);
	if (honeypot || (startedAt && Date.now() - startedAt < 1500)) {
		return json({ ok: false, error: t(settings, "spamWait") }, 429);
	}

	const recent = await db
		.prepare(
			"SELECT COUNT(*) AS c FROM orders WHERE created_at >= datetime('now', '-10 minutes') AND phone = ?",
		)
		.bind(formValue(form, "phone"))
		.first<Row>();
	if (Number(recent?.c ?? 0) >= 5) {
		return json({ ok: false, error: t(settings, "tooMany") }, 429);
	}

	const productId = parseIntSafe(formValue(form, "product_id"));
	const product = await db
		.prepare("SELECT * FROM products WHERE id = ? AND active = 1")
		.bind(productId)
		.first<Row>();
	if (!product) {
		return json({ ok: false, error: t(settings, "notAvailable") }, 404);
	}

	const customerName = formValue(form, "customer_name").slice(0, 120);
	const phone = formValue(form, "phone").slice(0, 30);
	const wilaya = formValue(form, "wilaya").slice(0, 80);
	const address = (formValue(form, "commune") || formValue(form, "address")).slice(0, 250);
	const notes = formValue(form, "notes").slice(0, 500);
	const offers = normalizeOffers(product.offers_json);
	const colors = normalizeColors(product.colors_json);
	const offerIndex = Math.min(
		Math.max(0, parseIntSafe(formValue(form, "offer_index"), 0)),
		Math.max(0, offers.length - 1),
	);
	const offer = offers.length ? offers[offerIndex] : null;
	const quantity = offer
		? offer.quantity
		: Math.min(50, Math.max(1, parseIntSafe(formValue(form, "quantity"), 1)));
	const unitPrice = offer ? offer.price : Number(product.price || 0);
	const offerLabel = offer ? (offer.label || `${offer.quantity}`).slice(0, 200) : "";
	const colorLimit = quantity;
	const picked = [
		...new Set(
			form
				.getAll("colors")
				.map((v) => parseIntSafe(String(v), -1))
				.filter((i) => i >= 0 && i < colors.length),
		),
	];
	if (picked.length > colorLimit) {
		return json(
			{
				ok: false,
				error: t(settings, "colorLimit").replaceAll("{n}", String(colorLimit)),
			},
			400,
		);
	}
	const selectedColors = picked
		.map((i) => colors[i].label || colors[i].data_label || colors[i].hex)
		.join(", ")
		.slice(0, 500);
	const selectedColorLabels = picked
		.map((i) => colors[i].data_label || colors[i].label || colors[i].hex)
		.join(", ")
		.slice(0, 500);
	const selectedSize = (
		formValue(form, "size_custom") ||
		formValue(form, "size") ||
		formValue(form, "variant")
	).slice(0, 120);
	// Variant availability validation (new model)
	const variantsJson = normalizeProductVariants(product.variants_json);
	if (variantsJson.values.length && variantsJson.colors.length) {
		const valueId = variantsJson.values.find((v) => v.label === selectedSize)?.id;
		if (valueId && picked.length) {
			for (const idx of picked) {
				const color = colors[idx];
				if (!color) {
					continue;
				}
				const colorId = variantsJson.colors[idx]?.id;
				if (colorId && !isColorAvailable(variantsJson, valueId, colorId)) {
					return json(
						{ ok: false, error: tr(settings, "Selected color is not available in this size") },
						400,
					);
				}
			}
		}
		// If dependency on and a value selected, ensure value exists
		if (selectedSize && variantsJson.colorDependsOnValue) {
			const exists = variantsJson.values.some((v) => v.label === selectedSize);
			if (!exists && variantsJson.values.length) {
				return json({ ok: false, error: tr(settings, "Invalid size") }, 400);
			}
		}
	}
	const variant = [
		...new Set(
			[offerLabel, selectedColors, selectedSize, formValue(form, "variant").slice(0, 120)].filter(
				Boolean,
			),
		),
	]
		.join(" | ")
		.slice(0, 500);
	if (customerName.length < 2 || phone.length < 8 || !wilaya) {
		return json({ ok: false, error: t(settings, "missingFields") }, 400);
	}

	const freeDelivery = Number(product.free_delivery || 0) === 1;
	const delivery = freeDelivery ? 0 : deliveryFeeFor(settings, wilaya);
	const total = unitPrice * (offer ? 1 : quantity) + delivery;
	const code = `MS-${Math.floor(Date.now() / 1000)
		.toString(36)
		.toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
	const eventId = formValue(form, "event_id").slice(0, 100) || crypto.randomUUID();
	const pageIdRaw = parseIntSafe(formValue(form, "page_id"), 0);

	const res = await db
		.prepare(`INSERT INTO orders
		(order_code, product_id, page_id, product_name, variant, quantity, customer_name, phone, wilaya, address, notes, unit_price, delivery_fee, total_price, status, event_id, offer_label, selected_colors, selected_color_labels, selected_size)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?, ?, ?)`)
		.bind(
			code,
			product.id,
			pageIdRaw || null,
			product.name,
			variant,
			quantity,
			customerName,
			phone,
			wilaya,
			address,
			notes,
			unitPrice,
			delivery,
			total,
			eventId,
			offerLabel,
			selectedColors,
			selectedColorLabels,
			selectedSize,
		)
		.run();

	const inserted = await db
		.prepare("SELECT * FROM orders WHERE id = ?")
		.bind(res.meta?.last_row_id ?? 0)
		.first<Order>();
	if (inserted) {
		ctx.waitUntil(runIntegrations(db, inserted, settings, request));
	}

	return json({
		ok: true,
		order_code: code,
		value: total,
		currency: settings.currency || "DZD",
		product_id: product.id,
		product_name: product.name,
	});
}

function sameOriginCheck(request: Request): boolean {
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
