import { hashPassword, sameOrigin, unauthorized, verifyPassword } from "./auth";
import { esc, formValue, html, redirect, setSetting } from "./lib";
import type { Row } from "./lib";
import { adminLayout } from "./render";

const SCRIPT_CODE = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Order Code","Date","Product","Variant","Qty","Name","Phone","Wilaya","Commune","Notes","Unit Price","Delivery","Total","Currency","Status"]);
  }
  var d = JSON.parse(e.postData.contents);
  // The quote stops buyer text from running as a spreadsheet formula
  Object.keys(d).forEach(function (k) { if (typeof d[k] === "string") d[k] = "'" + d[k]; });
  sheet.appendRow([d.order_code, d.created_at, d.product, d.variant, d.quantity,
    d.customer_name, d.phone, d.wilaya, d.address, d.notes,
    d.unit_price, d.delivery_fee, d.total_price, d.currency, d.status]);
  return ContentService.createTextOutput("ok");
}`;

async function ordersCsv(db: D1Database): Promise<Response> {
	const rows =
		(
			await db
				.prepare(
					"SELECT order_code, created_at, status, customer_name, phone, wilaya, address, product_name, variant, quantity, delivery_fee, total_price, notes FROM orders ORDER BY id DESC LIMIT 5000",
				)
				.all<Row>()
		).results ?? [];
	// oxlint-disable-next-line unicorn/consistent-function-scoping
	const cell = (v: unknown) => {
		const s = String(v ?? "");
		const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
		return `"${safe.replaceAll('"', '""')}"`;
	};
	const head = Object.keys(rows[0] ?? { order_code: "" });
	const lines = [head, ...rows.map((r) => head.map((k) => r[k]))].map((l) => l.map(cell).join(","));
	return new Response("\uFEFF" + lines.join("\r\n"), {
		headers: {
			"content-type": "text/csv; charset=utf-8",
			"content-disposition": 'attachment; filename="orders.csv"',
		},
	});
}

const KEYS = [
	"store_name",
	"currency",
	"logo_url",
	"footer_text",
	"admin_language",
	"store_language",
	"theme",
	"accent_color",
	"default_delivery_fee",
	"delivery_fees",
	"contact_url",
	"contact_label",
	"social_links",
	"pixel_id",
	"extra_pixel_ids",
	"capi_token",
	"tiktok_pixel_id",
	"tiktok_access_token",
	"sheets_webhook",
];

export async function handleSettings(
	request: Request,
	db: D1Database,
	url: URL,
	settings: Record<string, string>,
): Promise<Response> {
	if (request.method === "POST") {
		if (!sameOrigin(request)) {
			return unauthorized();
		}
		const form = await request.formData();
		const newPass = formValue(form, "new_password");
		if (newPass) {
			const ok =
				newPass.length >= 8 &&
				(await verifyPassword(
					formValue(form, "current_password"),
					settings.admin_password_hash ?? "",
				));
			if (!ok) {
				return redirect("/admin/settings?err=1#security");
			}
		}
		for (const k of KEYS) {
			let v = formValue(form, k);
			if (k === "currency") {
				v = v.toUpperCase().slice(0, 8) || "DZD";
			}
			if (k === "accent_color" && !/^#[0-9a-fA-F]{6}$/.test(v)) {
				v = "";
			}
			await setSetting(db, k, v.slice(0, 4000));
		}
		await setSetting(db, "store_dir", formValue(form, "store_language") === "ar" ? "rtl" : "ltr");
		if (newPass) {
			await setSetting(db, "admin_password_hash", await hashPassword(newPass));
			// A new secret signs out every device
			await setSetting(db, "session_secret", "");
			return redirect("/admin/login");
		}
		return redirect("/admin/settings?msg=1");
	}
	if (url.searchParams.has("export")) {
		return ordersCsv(db);
	}

	const lang = settings.admin_language || "en";
	const T = (en: string, fr: string, ar: string) => (lang === "ar" ? ar : lang === "fr" ? fr : en);
	const input = (label: string, name: string, type = "text", hint = "") =>
		`<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${esc(settings[name] ?? "")}" placeholder="${esc(hint)}"></div>`;
	const area = (label: string, name: string, hint: string) =>
		`<div class="field"><label>${label}</label><textarea name="${name}" placeholder="${esc(hint)}">${esc(settings[name] ?? "")}</textarea></div>`;
	const select = (label: string, name: string, options: Array<[string, string]>) =>
		`<div class="field"><label>${label}</label><select name="${name}">${options.map(([v, text]) => `<option value="${v}" ${settings[name] === v ? "selected" : ""}>${text}</option>`).join("")}</select></div>`;
	const languages: Array<[string, string]> = [
		["en", "English"],
		["fr", "Français"],
		["ar", "العربية"],
	];
	// oxlint-disable-next-line unicorn/consistent-function-scoping
	const row = (...items: Array<string>) => `<div class="st-row">${items.join("")}</div>`;
	const status = (on: unknown) =>
		`<p><span class="badge ${on ? "badge-confirmed" : "badge-canceled"}">${on ? T("Filled in", "Renseigné", "تم الملء") : T("Not set", "Non configuré", "غير مضبوط")}</span></p>`;

	const tabs: Array<[string, string, string]> = [
		[
			"general",
			T("General", "Général", "عام"),
			row(
				input(T("Store name", "Nom de la boutique", "اسم المتجر"), "store_name"),
				input(T("Currency", "Devise", "العملة"), "currency"),
			) +
				row(
					select(
						T("Dashboard language", "Langue du tableau de bord", "لغة لوحة التحكم"),
						"admin_language",
						languages,
					),
					select(
						T("Product page language", "Langue de la page produit", "لغة صفحة المنتج"),
						"store_language",
						languages,
					),
				) +
				row(
					select(T("Theme", "Thème", "المظهر"), "theme", [
						["light", "Light"],
						["dark", "Dark"],
					]),
					input(
						T("Accent color", "Couleur principale", "اللون الرئيسي"),
						"accent_color",
						"text",
						"#dc2626",
					),
				) +
				row(
					input(T("Logo URL", "URL du logo", "رابط الشعار"), "logo_url"),
					input(T("Footer text", "Texte de pied de page", "نص أسفل الصفحة"), "footer_text"),
				),
		],
		[
			"delivery",
			T("Delivery", "Livraison", "التوصيل"),
			input(
				T("Default delivery fee", "Frais de livraison par défaut", "سعر التوصيل الافتراضي"),
				"default_delivery_fee",
				"number",
			) +
				area(
					T(
						"Fee per wilaya (one per line)",
						"Tarif par wilaya (un par ligne)",
						"السعر حسب الولاية (سطر لكل ولاية)",
					),
					"delivery_fees",
					"Alger=400",
				),
		],
		[
			"contact",
			T("Contact", "Contact", "التواصل"),
			row(
				input("WhatsApp URL", "contact_url", "text", "https://wa.me/213..."),
				input(T("Button text", "Texte du bouton", "نص الزر"), "contact_label"),
			) +
				area(
					T(
						"Social links (one per line)",
						"Réseaux sociaux (un par ligne)",
						"روابط التواصل (سطر لكل رابط)",
					),
					"social_links",
					"Instagram=https://...",
				),
		],
		[
			"pixels",
			T("Pixels and APIs", "Pixels et API", "البيكسل و API"),
			"<h2>Meta</h2>" +
				status(settings.pixel_id && settings.capi_token) +
				row(
					input("Pixel ID", "pixel_id"),
					input("Conversions API token", "capi_token", "password"),
				) +
				input("Extra Pixel IDs", "extra_pixel_ids") +
				"<h2>TikTok</h2>" +
				status(settings.tiktok_pixel_id && settings.tiktok_access_token) +
				row(
					input("Pixel ID", "tiktok_pixel_id"),
					input("Events API token", "tiktok_access_token", "password"),
				),
		],
		[
			"sheets",
			"Google Sheets",
			status(settings.sheets_webhook) +
				input(
					"Web App URL",
					"sheets_webhook",
					"url",
					"https://script.google.com/macros/s/.../exec",
				) +
				`<p>Google Sheet → Extensions → Apps Script → paste → Deploy → Web app (Execute as: Me, access: Anyone).</p><div class="code-box">${esc(SCRIPT_CODE)}</div>`,
		],
		[
			"security",
			T("Security", "Sécurité", "الأمان"),
			["current_password", "new_password"]
				.map(
					(n, i) =>
						`<div class="field"><label>${i ? T("New password (8+ characters)", "Nouveau mot de passe (8+)", "كلمة المرور الجديدة (8 أحرف على الأقل)") : T("Current password", "Mot de passe actuel", "كلمة المرور الحالية")}</label><input name="${n}" type="password" autocomplete="${i ? "new-password" : "current-password"}"></div>`,
				)
				.join("") +
				`<p class="muted">${T("Changing it signs out every device.", "Le changer déconnecte tous les appareils.", "تغييرها يسجل الخروج من كل الأجهزة.")}</p>`,
		],
		[
			"domain",
			T("Domain and data", "Domaine et données", "النطاق والبيانات"),
			`<p>${T("Current address", "Adresse actuelle", "العنوان الحالي")}: <strong>${esc(url.host)}</strong></p>
<p><a class="btn" href="/admin/settings?export=orders">${T("Download orders (CSV)", "Télécharger les commandes (CSV)", "تحميل الطلبات (CSV)")}</a></p>`,
		],
	];

	const flash = url.searchParams.has("err")
		? `<div class="alert alert-error">${T("Password not changed. Check the current one and use 8+ characters.", "Mot de passe inchangé. Vérifiez l’actuel (8+ caractères).", "لم تتغير كلمة المرور. تحقق من الحالية واستعمل 8 أحرف على الأقل.")}</div>`
		: url.searchParams.has("msg")
			? `<div class="alert alert-ok">${T("Saved", "Enregistré", "تم الحفظ")}</div>`
			: "";

	const body = `<style>.st-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}.st-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}</style>
${flash}<h1>${T("Settings", "Paramètres", "الإعدادات")}</h1>
<nav class="st-tabs">${tabs.map(([id, title]) => `<a class="btn" href="#${id}" data-tab="${id}">${title}</a>`).join("")}</nav>
<form method="post" action="/admin/settings" novalidate>
${tabs.map(([id, title, content]) => `<section class="card" data-panel="${id}"><h2>${title}</h2>${content}</section>`).join("")}
<button class="btn btn-primary" type="submit">${T("Save settings", "Enregistrer", "حفظ الإعدادات")}</button></form>
<script>
(function(){
function show(){
var id=location.hash.slice(1)||'general';
if(!document.querySelector('[data-panel="'+id+'"]'))id='general';
document.querySelectorAll('[data-panel]').forEach(function(p){p.hidden=p.dataset.panel!==id;});
document.querySelectorAll('[data-tab]').forEach(function(t){t.classList.toggle('btn-primary',t.dataset.tab===id);});
}
addEventListener('hashchange',show);show();
})();
</script>`;
	return html(adminLayout("Settings", body, "settings", settings));
}
