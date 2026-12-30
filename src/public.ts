import { esc, getSettings, html, isImageUrl, json, mapPage, mapProduct, money, t } from "./lib";
import type { Row } from "./lib";
import { tr } from "./i18n";
import { orderSectionHtml, productPageHtml, publicLayout, renderBlocks } from "./render";

export async function handlePublic(
	request: Request,
	db: D1Database,
	path: string,
): Promise<Response> {
	if (path === "/health") {
		return json({ ok: true, service: "mystore" });
	}

	const settings = await getSettings(db);
	const currency = settings.currency || "DZD";

	if (path === "/" || path === "/index.html") {
		const [pages, products] = await Promise.all([
			db.prepare("SELECT * FROM pages WHERE published = 1 ORDER BY id DESC LIMIT 50").all<Row>(),
			db.prepare("SELECT * FROM products WHERE active = 1 ORDER BY id DESC LIMIT 50").all<Row>(),
		]);
		const pageCards = (pages.results ?? [])
			.map((r) => {
				const p = mapPage(r);
				const cover = p.blocks.find((b) => b.type === "image" && isImageUrl(b.url));
				return `<a href="/p/${esc(p.slug)}" class="card card-tight" style="display:block;color:inherit;text-decoration:none">
${cover ? `<img src="${esc(cover.url)}" alt="${esc(p.title)}" style="width:100%;border-radius:9px;margin-bottom:10px" loading="lazy">` : ""}
<strong>${esc(p.title)}</strong><div class="small muted">${esc(tr(settings, "View landing page →"))}</div></a>`;
			})
			.join("");
		const productCards = (products.results ?? [])
			.map((r) => {
				const p = mapProduct(r);
				return `<a href="/product/${esc(p.slug)}" class="card card-tight" style="display:block;color:inherit;text-decoration:none">
${p.images[0] ? `<img src="${esc(p.images[0])}" alt="${esc(p.name)}" style="width:100%;border-radius:9px;margin-bottom:10px" loading="lazy">` : ""}
<strong>${esc(p.name)}</strong><div style="font-weight:800;color:var(--brand)">${esc(money(p.price, currency))}</div>
<div class="small muted">${esc(tr(settings, "Order now →"))}</div></a>`;
			})
			.join("");
		const body = `<div class="pub-text">
<h1>${esc(settings.store_name || "My Store")}</h1>
${
	!pages.results?.length && !products.results?.length
		? `<div class="alert alert-info">${tr(settings, 'Your store is online! Open the <a href="/admin">admin dashboard</a> to set your password, create a product and build your first landing page.')}</div>`
		: ""
}
${pageCards ? `<h2 style="margin-top:18px">${esc(tr(settings, "Landing pages"))}</h2>${pageCards}` : ""}
${productCards ? `<h2 style="margin-top:18px">${esc(tr(settings, "Products"))}</h2>${productCards}` : ""}
</div>`;
		return html(publicLayout(settings.store_name || "My Store", body, settings));
	}

	const pageMatch = path.match(/^\/p\/([A-Za-z0-9_-]+)\/?$/);
	if (pageMatch) {
		const row = await db
			.prepare("SELECT * FROM pages WHERE slug = ? AND published = 1")
			.bind(pageMatch[1])
			.first<Row>();
		if (!row) {
			return new Response(tr(settings, "Page not found"), { status: 404 });
		}
		const page = mapPage(row);
		const productRow = page.product_id
			? await db
					.prepare("SELECT * FROM products WHERE id = ? AND active = 1")
					.bind(page.product_id)
					.first<Row>()
			: null;
		const product = productRow ? mapProduct(productRow) : null;
		const hasOrderBlock = page.blocks.some((b) => b.type === "order");
		const body =
			renderBlocks(page.blocks, product, settings, page.id) +
			(!hasOrderBlock && product
				? orderSectionHtml(product, settings, page.id, t(settings, "orderNow"))
				: "");
		return html(
			publicLayout(
				page.title,
				body,
				settings,
				page.seo_description,
				product ? { id: product.id, name: product.name, price: product.price } : undefined,
				product?.template ?? "",
			),
		);
	}

	const productMatch = path.match(/^\/product\/([A-Za-z0-9_-]+)\/?$/);
	if (productMatch) {
		const row = await db
			.prepare("SELECT * FROM products WHERE slug = ? AND active = 1")
			.bind(productMatch[1])
			.first<Row>();
		if (!row) {
			return new Response(tr(settings, "Product not found"), { status: 404 });
		}
		const product = mapProduct(row);
		return html(
			publicLayout(
				product.name,
				productPageHtml(product, settings, null),
				settings,
				"",
				{
					id: product.id,
					name: product.name,
					price: product.price,
				},
				product.template,
			),
		);
	}

	return new Response(tr(settings, "Not found"), { status: 404 });
}
