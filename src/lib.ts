export type Row = Record<string, string | number | null | undefined>;

export type Block = {
	type: "image" | "text" | "video" | "button" | "order";
	url?: string;
	caption?: string;
	heading?: string;
	body?: string;
	label?: string;
	showVariants?: boolean;
};

export type Offer = {
	label: string;
	quantity: number;
	price: number;
};

export type ColorOption = {
	label: string;
	data_label: string;
	hex: string;
};

export type Color = {
	id: string;
	name: string;
	hex: string;
};

export type OptionValue = {
	id: string;
	label: string;
};

export type ProductVariants = {
	optionName: string;
	values: Array<OptionValue>;
	colors: Array<Color>;
	colorDependsOnValue: boolean;
	unavailable: Record<string, Array<string>>;
};

export type ProductTemplate = "lf1";

export type Product = {
	id: number;
	name: string;
	slug: string;
	description: string;
	price: number;
	compare_price: number;
	images: Array<string>;
	variants: Array<string>;
	offers: Array<Offer>;
	colors: Array<ColorOption>;
	sizes: Array<string>;
	free_delivery: number;
	template: ProductTemplate;
	variant_note: string;
	active: number;
	created_at: string;
	updated_at: string;
	variants_json: ProductVariants;
};

export type Page = {
	id: number;
	title: string;
	slug: string;
	product_id: number | null;
	blocks: Array<Block>;
	published: number;
	seo_description: string;
	created_at: string;
	updated_at: string;
};

export const WILAYAS: Array<string> = [
	"Adrar",
	"Chlef",
	"Laghouat",
	"Oum El Bouaghi",
	"Batna",
	"Béjaïa",
	"Biskra",
	"Béchar",
	"Blida",
	"Bouira",
	"Tamanrasset",
	"Tébessa",
	"Tlemcen",
	"Tiaret",
	"Tizi Ouzou",
	"Alger",
	"Djelfa",
	"Jijel",
	"Sétif",
	"Saïda",
	"Skikda",
	"Sidi Bel Abbès",
	"Annaba",
	"Guelma",
	"Constantine",
	"Médéa",
	"Mostaganem",
	"M'Sila",
	"Mascara",
	"Ouargla",
	"Oran",
	"El Bayadh",
	"Illizi",
	"Bordj Bou Arréridj",
	"Boumerdès",
	"El Tarf",
	"Tindouf",
	"Tissemsilt",
	"El Oued",
	"Khenchela",
	"Souk Ahras",
	"Tipaza",
	"Mila",
	"Aïn Defla",
	"Naâma",
	"Aïn Témouchent",
	"Ghardaïa",
	"Relizane",
	"Timimoun",
	"Bordj Badji Mokhtar",
	"Ouled Djellal",
	"Béni Abbès",
	"In Salah",
	"In Guezzam",
	"Touggourt",
	"Djanet",
	"El M'Ghair",
	"El Meniaa",
];

export function esc(value: unknown): string {
	return String(value ?? "")
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

export function slugify(input: string): string {
	return (
		String(input ?? "")
			.trim()
			.toLowerCase()
			.normalize("NFD")
			.replaceAll(/[\u0300-\u036f]/g, "")
			.replaceAll(/[^a-z0-9]+/g, "-")
			.replaceAll(/^-+|-+$/g, "")
			.slice(0, 80) || "item"
	);
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
	return new Response(JSON.stringify(data), {
		status,
		headers: { "content-type": "application/json; charset=utf-8", ...headers },
	});
}

export function html(body: string, status = 200, headers: Record<string, string> = {}): Response {
	return new Response(body, {
		status,
		headers: {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store",
			...headers,
		},
	});
}

export function redirect(to: string, status = 302, headers: Record<string, string> = {}): Response {
	return new Response(null, { status, headers: { location: to, ...headers } });
}

export function str(value: unknown): string {
	return value === null || value === undefined ? "" : String(value);
}

export function num(value: unknown): number {
	const n = Number(value);
	return Number.isFinite(n) ? n : 0;
}

export function isImageUrl(url: string | undefined): boolean {
	return (
		/^https?:\/\//i.test(url ?? "") ||
		/^\/img\/[a-f0-9-]{36}\.(jpg|png|webp|gif|avif|bmp|heic|heif)$/i.test(url ?? "")
	);
}

export function normalizeTemplate(value: unknown): ProductTemplate {
	const v = String(value ?? "")
		.trim()
		.toLowerCase();
	if (v === "lf1") {
		return v;
	}
	return "lf1";
}

function stringList(value: unknown, limit: number): Array<string> {
	if (Array.isArray(value)) {
		return value
			.map((v) => String(v).trim())
			.filter(Boolean)
			.slice(0, limit);
	}
	if (typeof value === "string") {
		const trimmed = value.trim();
		if (trimmed.startsWith("[")) {
			try {
				const parsed: unknown = JSON.parse(trimmed);
				if (Array.isArray(parsed)) {
					return stringList(parsed, limit);
				}
			} catch {
				// Fall through to plain text parsing.
			}
		}
		return trimmed
			.split(/[\n,]/)
			.map((v) => v.trim())
			.filter(Boolean)
			.slice(0, limit);
	}
	return [];
}

export function normalizeImages(value: unknown): Array<string> {
	return stringList(value, 30);
}

export function normalizeVariants(value: unknown): Array<string> {
	return stringList(value, 50);
}

type JsonRecord = { [key: string]: string | number | boolean | null | undefined };

function isJsonRecord(value: unknown): value is JsonRecord {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return false;
	}
	const values: Array<unknown> = Object.values(value);
	return values.every(
		(v) => v === null || typeof v === "string" || typeof v === "number" || typeof v === "boolean",
	);
}

function parseJsonArray(value: unknown): Array<unknown> {
	if (Array.isArray(value)) {
		return value;
	}
	if (typeof value !== "string" || !value.trim()) {
		return [];
	}
	try {
		const parsed: unknown = JSON.parse(value);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

export function normalizeOffers(value: unknown): Array<Offer> {
	return parseJsonArray(value)
		.slice(0, 20)
		.map((item) => {
			if (!isJsonRecord(item)) {
				return null;
			}
			const obj = item;
			const quantity = Math.min(50, Math.max(1, parseIntSafe(str(obj.quantity), 1)));
			const price = Math.max(0, parseIntSafe(str(obj.price), 0));
			const label = str(obj.label).slice(0, 200);
			return { label, quantity, price };
		})
		.filter((o): o is Offer => o !== null && (o.label !== "" || o.price > 0));
}

export function normalizeColors(value: unknown): Array<ColorOption> {
	return parseJsonArray(value)
		.slice(0, 30)
		.map((item) => {
			if (typeof item === "string") {
				const label = item.trim().slice(0, 80);
				return { label, data_label: label, hex: "" };
			}
			if (!isJsonRecord(item)) {
				return null;
			}
			const obj = item;
			const label = str(obj.label).slice(0, 80);
			const dataLabel = str(obj.data_label).slice(0, 80);
			const rawHex = str(obj.hex).trim();
			const hex = /^#[0-9a-fA-F]{6}$/.test(rawHex) ? rawHex : "";
			const finalLabel = label || dataLabel || hex;
			return finalLabel ? { label: finalLabel, data_label: dataLabel || finalLabel, hex } : null;
		})
		.filter((c): c is ColorOption => c !== null);
}

export function emptyProductVariants(): ProductVariants {
	return {
		optionName: "Size",
		values: [],
		colors: [],
		colorDependsOnValue: false,
		unavailable: {},
	};
}

export function normalizeProductVariants(value: unknown): ProductVariants {
	const base = emptyProductVariants();
	if (value === null || value === undefined || value === "") {
		return base;
	}
	let raw: unknown = value;
	if (typeof value === "string") {
		try {
			raw = JSON.parse(value);
		} catch {
			return base;
		}
	}
	if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
		return base;
	}
	// oxlint-disable-next-line quality/no-unsafe-dictionary-type, typescript/no-unsafe-type-assertion
	const obj = raw as Record<string, unknown>;
	const out: ProductVariants = {
		optionName:
			typeof obj.optionName === "string" && obj.optionName.trim() ? obj.optionName.trim() : "Size",
		values: [],
		colors: [],
		colorDependsOnValue:
			obj.colorDependsOnValue === true ||
			obj.colorDependsOnValue === "1" ||
			obj.colorDependsOnValue === 1,
		unavailable: {},
	};
	if (Array.isArray(obj.values)) {
		const seen = new Set<string>();
		for (const item of obj.values) {
			if (!isJsonRecord(item)) {
				continue;
			}
			const idRaw = item.id;
			const id = typeof idRaw === "string" && idRaw.trim() ? idRaw.trim() : `v${out.values.length}`;
			if (seen.has(id)) {
				continue;
			}
			seen.add(id);
			const label = str(item.label).trim().slice(0, 80);
			if (!label) {
				continue;
			}
			out.values.push({ id, label });
		}
	}
	if (Array.isArray(obj.colors)) {
		const seen = new Set<string>();
		for (const item of obj.colors) {
			if (!isJsonRecord(item)) {
				continue;
			}
			const idRaw = item.id;
			const id = typeof idRaw === "string" && idRaw.trim() ? idRaw.trim() : `c${out.colors.length}`;
			if (seen.has(id)) {
				continue;
			}
			seen.add(id);
			const name = (str(item.name) || str(item.label)).trim().slice(0, 80);
			if (!name) {
				continue;
			}
			const rawHex = str(item.hex).trim();
			const hex = /^#[0-9a-fA-F]{6}$/.test(rawHex) ? rawHex : "#000000";
			out.colors.push({ id, name, hex });
		}
	}
	if (obj.unavailable && typeof obj.unavailable === "object" && !Array.isArray(obj.unavailable)) {
		// oxlint-disable-next-line quality/no-unsafe-dictionary-type, typescript/no-unsafe-type-assertion
		const unav = obj.unavailable as Record<string, unknown>;
		for (const [key, val] of Object.entries(unav)) {
			if (Array.isArray(val)) {
				out.unavailable[key] = val
					.filter((x): x is string => typeof x === "string")
					.filter(Boolean);
			}
		}
	}
	return out;
}

export type AvailabilityRule = (p: ProductVariants, valueId: string, colorId: string) => boolean;

export const existingVariantRules: Array<AvailabilityRule> = [];

export function isColorAvailable(p: ProductVariants, valueId: string, colorId: string): boolean {
	if (
		p.colorDependsOnValue &&
		Array.isArray(p.unavailable[valueId]) &&
		p.unavailable[valueId].includes(colorId)
	) {
		return false;
	}
	return existingVariantRules.every((rule) => rule(p, valueId, colorId));
}

export const BLOCK_TYPES = new Set(["image", "text", "video", "button", "order"]);

export function isBlockType(value: unknown): value is Block["type"] {
	return typeof value === "string" && BLOCK_TYPES.has(value);
}

export function normalizeBlocks(value: unknown): Array<Block> {
	let raw: unknown;
	try {
		raw = typeof value === "string" ? JSON.parse(value) : value;
	} catch {
		return [];
	}
	const items: Array<unknown> = Array.isArray(raw) ? (raw as Array<unknown>) : [];
	const out: Array<Block> = [];
	for (const item of items.slice(0, 80)) {
		if (typeof item !== "object" || item === null || Array.isArray(item)) {
			continue;
		}
		if (!("type" in item) || !isBlockType(item.type)) {
			continue;
		}
		out.push({
			type: item.type,
			url: str("url" in item ? item.url : "").slice(0, 2000),
			caption: str("caption" in item ? item.caption : "").slice(0, 500),
			heading: str("heading" in item ? item.heading : "").slice(0, 300),
			body: str("body" in item ? item.body : "").slice(0, 10_000),
			label: str("label" in item ? item.label : "").slice(0, 200),
			showVariants: "showVariants" in item ? Boolean(item.showVariants) : false,
		});
	}
	return out;
}

export function mapProduct(row: Row): Product {
	return {
		id: num(row.id),
		name: str(row.name),
		slug: str(row.slug),
		description: str(row.description),
		price: num(row.price),
		compare_price: num(row.compare_price),
		images: normalizeImages(row.images),
		variants: normalizeVariants(row.variants),
		offers: normalizeOffers(row.offers_json),
		colors: normalizeColors(row.colors_json),
		sizes: normalizeVariants(row.sizes_json),
		variants_json: normalizeProductVariants(row.variants_json),
		free_delivery: num(row.free_delivery),
		template: normalizeTemplate(row.template),
		variant_note: str(row.variant_note),
		active: num(row.active),
		created_at: str(row.created_at),
		updated_at: str(row.updated_at),
	};
}

export function mapPage(row: Row): Page {
	return {
		id: num(row.id),
		title: str(row.title),
		slug: str(row.slug),
		product_id:
			row.product_id === null || row.product_id === undefined ? null : num(row.product_id),
		blocks: normalizeBlocks(row.blocks),
		published: num(row.published),
		seo_description: str(row.seo_description),
		created_at: str(row.created_at),
		updated_at: str(row.updated_at),
	};
}

export async function getSettings(db: D1Database): Promise<Record<string, string>> {
	const res = await db
		.prepare("SELECT key, value FROM settings")
		.all<{ key: string; value: string }>();
	const out: Record<string, string> = {};
	for (const r of res.results ?? []) {
		out[r.key] = str(r.value);
	}
	return out;
}

export async function setSetting(db: D1Database, key: string, value: string): Promise<void> {
	await db
		.prepare(
			"INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')",
		)
		.bind(key, value)
		.run();
}

export function money(amount: unknown, currency = "DZD"): string {
	return `${Math.round(num(amount)).toLocaleString("fr-DZ")} ${currency}`;
}

export function safeUrl(url: string): string {
	const trimmed = String(url ?? "").trim();
	if (/^https?:\/\//i.test(trimmed)) {
		return trimmed;
	}
	if (trimmed.startsWith("/")) {
		return trimmed;
	}
	return "";
}

export async function uniqueSlug(
	db: D1Database,
	table: "products" | "pages",
	base: string,
	exceptId = 0,
): Promise<string> {
	const slug = slugify(base);
	let candidate = slug;
	let n = 1;
	while (true) {
		const row = await db
			.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`)
			.bind(candidate, exceptId)
			.first();
		if (!row) {
			return candidate;
		}
		n += 1;
		candidate = `${slug}-${n}`;
	}
}

export function formValue(form: FormData, key: string): string {
	const val = form.get(key);
	return typeof val === "string" ? val.trim() : "";
}

export function parseIntSafe(value: string, fallback = 0): number {
	const n = Number.parseInt(String(value ?? "").replaceAll(/[^\d-]/g, ""), 10);
	return Number.isFinite(n) ? n : fallback;
}

export const PUBLIC_LABELS = {
	en: {
		admin: "Admin",
		contact: "Chat with us",
		orderNow: "Order now",
		confirmOrder: "Confirm order",
		quantity: "Quantity",
		variant: "Variant / Size",
		offer: "Choose an offer",
		colors: "Choose colors",
		size: "Choose size",
		sizeOther: "Other size (optional)",
		colorLimit: "You chose the {n}-piece offer, so you can select at most {n} color(s).",
		ok: "OK",
		wilaya: "Wilaya",
		chooseWilaya: "Choose wilaya",
		fullName: "Full name",
		fullNamePlaceholder: "Your full name",
		phone: "Phone number",
		phonePlaceholder: "05XX XX XX XX",
		address: "Address / Commune",
		addressPlaceholder: "Street, commune...",
		notes: "Notes (optional)",
		notesPlaceholder: "Delivery instructions...",
		total: "Total (delivery included)",
		freeDelivery: "Free delivery",
		cod: "Cash on delivery · We will call you to confirm",
		sending: "Sending...",
		orderReceived: "Order received!",
		contactSoon: "We will contact you shortly to confirm.",
		missingFields: "Please fill in your name, phone number and wilaya",
		invalidOrigin: "Invalid origin",
		invalidForm: "Invalid form data",
		spamWait: "Please wait a moment and try again",
		tooMany: "Too many orders. Please try again later.",
		notAvailable: "Product not available",
	},
	fr: {
		admin: "Admin",
		contact: "Nous contacter",
		orderNow: "Commander",
		confirmOrder: "Confirmer la commande",
		quantity: "Quantité",
		variant: "Taille / Modèle",
		offer: "Choisir une offre",
		colors: "Choisir les couleurs",
		size: "Choisir la taille",
		sizeOther: "Autre taille (facultatif)",
		colorLimit:
			"Vous avez choisi l'offre de {n} pièces, vous ne pouvez sélectionner que {n} couleur(s) au maximum.",
		ok: "OK",
		wilaya: "Wilaya",
		chooseWilaya: "Choisir la wilaya",
		fullName: "Nom complet",
		fullNamePlaceholder: "Votre nom complet",
		phone: "Numéro de téléphone",
		phonePlaceholder: "05XX XX XX XX",
		address: "Adresse / Commune",
		addressPlaceholder: "Rue, commune...",
		notes: "Notes (facultatif)",
		notesPlaceholder: "Instructions de livraison...",
		total: "Total (livraison incluse)",
		freeDelivery: "Livraison gratuite",
		cod: "Paiement à la livraison · Nous vous appellerons pour confirmer",
		sending: "Envoi...",
		orderReceived: "Commande reçue !",
		contactSoon: "Nous vous contacterons bientôt pour confirmation.",
		missingFields: "Veuillez saisir votre nom, téléphone et wilaya",
		invalidOrigin: "Origine invalide",
		invalidForm: "Formulaire invalide",
		spamWait: "Veuillez patienter un instant et réessayer",
		tooMany: "Trop de commandes. Veuillez réessayer plus tard.",
		notAvailable: "Produit indisponible",
	},
	ar: {
		admin: "لوحة التحكم",
		contact: "تواصل معنا",
		orderNow: "اطلب الآن",
		confirmOrder: "تأكيد الطلب",
		quantity: "الكمية",
		variant: "المقاس / اللون",
		offer: "اختر العرض",
		colors: "اختر الألوان",
		size: "اختر المقاس",
		sizeOther: "مقاس آخر (اختياري)",
		colorLimit: "لقد اخترت عرض {n} قطع، يمكنك اختيار {n} ألوان كحد أقصى فقط.",
		ok: "حسناً",
		wilaya: "الولاية",
		chooseWilaya: "اختر الولاية",
		fullName: "الاسم الكامل",
		fullNamePlaceholder: "اكتب اسمك الكامل",
		phone: "رقم الهاتف",
		phonePlaceholder: "05XX XX XX XX",
		address: "العنوان / البلدية",
		addressPlaceholder: "الشارع، البلدية...",
		notes: "ملاحظات (اختياري)",
		notesPlaceholder: "تعليمات التوصيل...",
		total: "المجموع (مع التوصيل)",
		freeDelivery: "توصيل مجاني",
		cod: "الدفع عند الاستلام · سنتصل بك للتأكيد",
		sending: "جارٍ الإرسال...",
		orderReceived: "تم استلام طلبك!",
		contactSoon: "سنتواصل معك قريباً لتأكيد الطلب.",
		missingFields: "يرجى إدخال الاسم ورقم الهاتف والولاية",
		invalidOrigin: "طلب غير صالح",
		invalidForm: "بيانات غير صالحة",
		spamWait: "يرجى الانتظار قليلاً ثم المحاولة مجدداً",
		tooMany: "عدد الطلبات كبير جداً، يرجى المحاولة لاحقاً",
		notAvailable: "المنتج غير متوفر",
	},
} as const;

export type LabelKey = keyof (typeof PUBLIC_LABELS)["en"];

export function t(settings: Record<string, string>, key: LabelKey): string {
	const lang = settings.store_language || (settings.store_dir === "rtl" ? "ar" : "en");
	const table =
		lang === "ar" ? PUBLIC_LABELS.ar : lang === "fr" ? PUBLIC_LABELS.fr : PUBLIC_LABELS.en;
	return table[key];
}

export function pixelIds(settings: Record<string, string>): Array<string> {
	const raw = [settings.pixel_id ?? "", settings.extra_pixel_ids ?? ""].join(",");
	return [...new Set(raw.split(/[\s,;]+/).filter((id) => /^\d{6,20}$/.test(id)))];
}

export function parseDeliveryFees(settings: Record<string, string>): Record<string, number> {
	const raw = settings.delivery_fees ?? "";
	const fees: Record<string, number> = {};
	for (const line of raw.split(/[\n,;]+/)) {
		const [wilaya, amount] = line.split("=");
		if (!wilaya || !amount) {
			continue;
		}
		const key = wilaya.trim().toLowerCase();
		const fee = parseIntSafe(amount, -1);
		if (key && fee >= 0) {
			fees[key] = fee;
		}
	}
	return fees;
}

export function defaultDeliveryFee(settings: Record<string, string>): number {
	return Math.max(0, parseIntSafe(settings.default_delivery_fee ?? "500", 500));
}

export function deliveryFeeFor(settings: Record<string, string>, wilaya: string): number {
	const fees = parseDeliveryFees(settings);
	const key = String(wilaya ?? "")
		.trim()
		.toLowerCase();
	return key in fees ? fees[key] : defaultDeliveryFee(settings);
}
