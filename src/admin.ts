import {
	clearSessionCookie,
	createSessionCookie,
	hasAdminPassword,
	requireAdmin,
	sameOrigin,
	unauthorized,
	verifyPassword,
	hashPassword,
} from "./auth";
import { runIntegrations } from "./integrations";
import { productForm, productOptions } from "./product-form";
import { tr } from "./i18n";
import type { Order } from "./integrations";
import {
	esc,
	formValue,
	getSettings,
	html,
	isBlockType,
	json,
	mapPage,
	mapProduct,
	money,
	normalizeBlocks,
	normalizeImages,
	parseIntSafe,
	redirect,
	setSetting,
	uniqueSlug,
} from "./lib";
import type { Block, Page, Row } from "./lib";
import { adminLayout } from "./render";

const ORDER_STATUSES = ["new", "confirmed", "shipped", "delivered", "canceled"];

function flash(query: URLSearchParams, settings: Record<string, string>): string {
	const msg = query.get("msg");
	const err = query.get("err");
	if (err) {
		return `<div class="alert alert-error">${esc(tr(settings, err))}</div>`;
	}
	if (msg) {
		return `<div class="alert alert-ok">${esc(tr(settings, msg))}</div>`;
	}
	return "";
}

function uploadScript(): string {
	return `<script>
(function(){
function notice(text){var box=document.getElementById('upload-notice');if(!box){box=document.createElement('div');box.id='upload-notice';box.className='alert alert-error';var main=document.querySelector('.admin-main');if(main)main.prepend(box);}box.textContent=text;box.style.display='block';}
function parseImages(val){
if(!val)return [];
var t=String(val).trim();
if(t.indexOf('[')===0){try{var p=JSON.parse(t);if(Array.isArray(p))return p.map(function(v){return String(v||'').trim();}).filter(Boolean);}catch(e){}}
return t.split(/[\\n,]/).map(function(v){return v.trim();}).filter(Boolean);
}
function syncImageManager(valueField){
var box=valueField&&valueField.closest('.field')&&valueField.closest('.field').querySelector('[data-image-manager]');
if(!box)return;
var grid=box.querySelector('[data-image-grid]');
if(!grid)return;
var images=parseImages(valueField.value);
valueField.value=images.join('\\n');
grid.innerHTML='';
images.forEach(function(url,i){
var card=document.createElement('div');card.className='image-card';
var img=document.createElement('img');img.src=url;img.alt='Product image';img.loading='lazy';
var del=document.createElement('button');del.type='button';del.className='image-del';del.dataset.imageRemove=String(i);del.textContent='×';del.title='Delete image';
card.appendChild(img);card.appendChild(del);grid.appendChild(card);
});
}
function syncSinglePreview(valueField){
var field=valueField&&valueField.closest('.field');var box=field&&field.querySelector('[data-single-preview]');
if(!box)return;
var url=(valueField.value||'').trim();
box.innerHTML='';
if(url){
var card=document.createElement('div');card.className='image-card';
var img=document.createElement('img');img.src=url;img.alt='Image preview';img.loading='lazy';
var del=document.createElement('button');del.type='button';del.className='image-del';del.dataset.singleRemove='1';del.textContent='×';del.title='Delete image';
card.appendChild(img);card.appendChild(del);box.appendChild(card);
}
}
function initImageManagers(){
document.querySelectorAll('[data-images-input]').forEach(function(field){syncImageManager(field);});
document.querySelectorAll('[data-single-image]').forEach(function(field){syncSinglePreview(field);});
}
async function uploadFiles(fileInput,files){
if(!files||!files.length)return;
var wrap=fileInput.closest('[data-upload-wrap]');
if(!wrap)return;
var field=wrap.closest('.field');
var urlInput=field&&field.querySelector('[data-url]');
if(!urlInput)return;
var btn=wrap.querySelector('[data-upload]');
var oldLabel=btn?btn.getAttribute('data-label')||btn.textContent:'';
if(btn){btn.disabled=true;btn.setAttribute('data-label',oldLabel);}
for(var i=0;i<files.length;i++){
if(btn)btn.textContent='Uploading '+(i+1)+' / '+files.length+'...';
var fd=new FormData();fd.append('file',files[i]);
try{
var r=await fetch('/admin/upload',{method:'POST',body:fd,credentials:'same-origin'});
var d=await r.json();
if(!r.ok||!d.ok||!d.url){notice(d.error||'Upload failed. Please try again.');}
else{
var cur=(urlInput.value||'').trim();
var val=d.url;
if(urlInput.dataset.imagesInput!==undefined){val=parseImages(cur).concat([d.url]).join('\\n');}
else if(urlInput.tagName==='TEXTAREA'&&cur){val=cur+'\\n'+d.url;}
urlInput.value=val;
syncImageManager(urlInput);
syncSinglePreview(urlInput);
urlInput.dispatchEvent(new Event('input',{bubbles:true}));
if(urlInput.tagName==='TEXTAREA')urlInput.dispatchEvent(new Event('change',{bubbles:true}));
}
}catch(x){notice('Upload failed. Check your internet connection and try again.');}
}
if(btn){btn.disabled=false;btn.textContent=oldLabel;}
fileInput.value='';
}
document.addEventListener('click',function(e){
var delImg=e.target.closest('[data-image-remove]');
if(delImg){
var delField=delImg.closest('.field');
var listField=delField&&delField.querySelector('[data-images-input]');
if(listField){var list=parseImages(listField.value);list.splice(Number(delImg.dataset.imageRemove),1);listField.value=list.join('\\n');syncImageManager(listField);}
return;
}
var delSingle=e.target.closest('[data-single-remove]');
if(delSingle){
var singleField=delSingle.closest('.field');
var valField=singleField&&singleField.querySelector('[data-single-image]');
if(valField){valField.value='';syncSinglePreview(valField);}
return;
}
var uploadBtn=e.target.closest('[data-upload]');
if(uploadBtn){
var uploadWrap=uploadBtn.closest('[data-upload-wrap]');
var picker=uploadWrap&&uploadWrap.querySelector('[data-upload-file]');
if(picker)picker.click();
return;
}
var pickZone=e.target.closest('[data-upload-zone]');
if(pickZone){
var zoneWrap=pickZone.closest('[data-upload-wrap]');
var zonePicker=zoneWrap&&zoneWrap.querySelector('[data-upload-file]');
if(zonePicker&&!e.target.closest('[data-upload]'))zonePicker.click();
}
});
document.addEventListener('input',function(e){
if(e.target.matches('[data-single-image]'))syncSinglePreview(e.target);
});
document.addEventListener('change',function(e){
if(e.target.matches('[data-upload-file]'))uploadFiles(e.target,Array.prototype.slice.call(e.target.files||[]));
});
document.addEventListener('dragover',function(e){
var zone=e.target.closest&&e.target.closest('[data-upload-zone]');
if(zone){e.preventDefault();zone.classList.add('drag');}
});
document.addEventListener('dragleave',function(e){
var zone=e.target.closest&&e.target.closest('[data-upload-zone]');
if(zone){zone.classList.remove('drag');}
});
document.addEventListener('drop',function(e){
var zone=e.target.closest&&e.target.closest('[data-upload-zone]');
if(!zone)return;
e.preventDefault();zone.classList.remove('drag');
var wrap=zone.closest('[data-upload-wrap]');
var picker=wrap&&wrap.querySelector('[data-upload-file]');
if(picker)uploadFiles(picker,Array.prototype.slice.call((e.dataTransfer&&e.dataTransfer.files)||[]));
});
initImageManagers();
})();
</script>`;
}

function uploadControl(
	settings: Record<string, string>,
	label = "Upload image",
	multiple = false,
): string {
	return `<span class="upload-ctrl" data-upload-wrap>
<input type="file" accept="image/*" ${multiple ? "multiple" : ""} data-upload-file style="display:none!important">
<div class="upload-zone" data-upload-zone><div class="upload-icon">⬆</div>
<button type="button" class="btn btn-upload" data-upload data-label="${esc(tr(settings, label))}">${esc(tr(settings, label))}</button>
<span class="small muted">${esc(tr(settings, multiple ? "Select one or several photos from your PC or phone · JPG, PNG, WebP" : "Choose a photo from your PC or phone · JPG, PNG, WebP"))}</span>
</div></span>`;
}

function builderScript(): string {
	return `<script>
(function(){
function refresh(){
document.querySelectorAll('#blocks .block-card').forEach(function(card,i){
card.querySelectorAll('[data-name]').forEach(function(el){el.name='b['+i+']['+el.dataset.name+']';});
var n=card.querySelector('.block-num');if(n)n.textContent=String(i+1);
});
}
document.addEventListener('click',function(e){
var btn=e.target.closest('[data-act]');if(!btn)return;
var act=btn.dataset.act;
if(act==='add'){
var tpl=document.getElementById('tpl-'+btn.dataset.type);
if(!tpl)return;
document.getElementById('blocks').appendChild(tpl.content.cloneNode(true));refresh();
return;
}
var card=btn.closest('.block-card');if(!card)return;
if(act==='up'){var prev=card.previousElementSibling;if(prev)card.before(prev);refresh();}
else if(act==='down'){var next=card.nextElementSibling;if(next)card.after(next);refresh();}
else if(act==='remove'){card.remove();refresh();}
});
refresh();
})();
</script>`;
}

function blockTemplate(
	settings: Record<string, string>,
	type: Block["type"],
	label: string,
	fields: string,
): string {
	return `<template id="tpl-${type}"><div class="block-card">
<div class="block-head"><span class="block-type"><span class="block-num"></span>. ${esc(tr(settings, label))}</span>
<span class="actions">
<button type="button" class="btn btn-sm" data-act="up">↑</button>
<button type="button" class="btn btn-sm" data-act="down">↓</button>
<button type="button" class="btn btn-sm btn-danger" data-act="remove">${esc(tr(settings, "Remove"))}</button>
</span></div>
<input type="hidden" data-name="type" value="${type}">
${fields}
</div></template>`;
}

function blockEditor(b: Block, settings: Record<string, string>): string {
	const head = `<div class="block-head"><span class="block-type"><span class="block-num"></span>. ${esc(b.type)}</span>
<span class="actions"><button type="button" class="btn btn-sm" data-act="up">↑</button>
<button type="button" class="btn btn-sm" data-act="down">↓</button>
<button type="button" class="btn btn-sm btn-danger" data-act="remove">${esc(tr(settings, "Remove"))}</button></span></div>
<input type="hidden" data-name="type" value="${esc(b.type)}">`;
	if (b.type === "image") {
		return `<div class="block-card">${head}
<div class="field"><label>${esc(tr(settings, "Image (upload from your device or paste a URL)"))}</label><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
<input data-url data-single-image data-name="url" value="${esc(b.url)}" placeholder="${esc(tr(settings, "https://... or /img/..."))}" required style="flex:1;min-width:200px">
${uploadControl(settings)}</div><div class="image-manager" data-single-preview></div></div>
<div class="field"><label>${esc(tr(settings, "Caption or link (optional)"))}</label><input data-name="caption" value="${esc(b.caption)}" placeholder="${esc(tr(settings, "Text under image, or https:// link to make image clickable"))}"></div>
</div>`;
	}
	if (b.type === "text") {
		return `<div class="block-card">${head}
<div class="field"><label>${esc(tr(settings, "Heading (optional)"))}</label><input data-name="heading" value="${esc(b.heading)}"></div>
<div class="field"><label>${esc(tr(settings, "Text"))}</label><textarea data-name="body">${esc(b.body)}</textarea></div>
</div>`;
	}
	if (b.type === "video") {
		return `<div class="block-card">${head}
<div class="field"><label>${esc(tr(settings, "YouTube link or direct MP4 URL"))}</label><input data-url data-name="url" value="${esc(b.url)}" placeholder="${esc(tr(settings, "https://youtube.com/watch?v=..."))}" required></div>
</div>`;
	}
	if (b.type === "button") {
		return `<div class="block-card">${head}
<div class="field"><label>${esc(tr(settings, "Button text"))}</label><input data-name="label" value="${esc(b.label)}" placeholder="${esc(tr(settings, "Order now"))}"></div>
<div class="field"><label>${esc(tr(settings, "Button link"))}</label><input data-name="url" value="${esc(b.url)}" placeholder="${esc(tr(settings, "#order or https://..."))}"></div>
</div>`;
	}
	return `<div class="block-card">${head}
<div class="field"><label>${esc(tr(settings, "Order form heading"))}</label><input data-name="heading" value="${esc(b.heading)}" placeholder="${esc(tr(settings, "Order now"))}"></div>
<div class="field"><label><input type="checkbox" data-name="show_variants" value="1" ${b.showVariants !== false ? "checked" : ""}> ${esc(tr(settings, "Show product variants (size / color)"))}</label>
<div class="hint">${esc(tr(settings, 'This block shows the linked product and the cash-on-delivery order form. Seed "order" at the end of your landing page.'))}</div></div>
</div>`;
}

function readBlocks(form: FormData): Array<Block> {
	const out: Array<Block> = [];
	for (let i = 0; i < 80; i++) {
		const prefix = `b[${i}]`;
		const type = form.get(`${prefix}[type]`);
		if (!isBlockType(type)) {
			continue;
		}
		out.push({
			type,
			url: formValue(form, `${prefix}[url]`).slice(0, 2000),
			caption: formValue(form, `${prefix}[caption]`).slice(0, 500),
			heading: formValue(form, `${prefix}[heading]`).slice(0, 300),
			body: formValue(form, `${prefix}[body]`).slice(0, 10_000),
			label: formValue(form, `${prefix}[label]`).slice(0, 200),
			showVariants: form.get(`${prefix}[show_variants]`) === "1",
		});
	}
	return out;
}

function pageForm(
	page: Partial<Page> | null,
	products: Array<Row>,
	settings: Record<string, string>,
	url: string,
): string {
	const pg = page ?? {};
	const blocks = normalizeBlocks(pg.blocks ?? []);
	const selectedProduct = Number(pg.product_id ?? 0);
	return `<div class="page-head"><h1>${pg.id ? "Edit landing page" : "New landing page"}</h1><a class="btn" href="/admin/pages">${esc(tr(settings, "← Back to pages"))}</a></div>
<form method="post" action="${url}">
<div class="card"><h2>${esc(tr(settings, "Page details"))}</h2>
<div class="field-inline">
<div class="field"><label for="pg-title">${esc(tr(settings, "Page title *"))}</label><input id="pg-title" name="title" value="${esc(pg.title ?? "")}" required maxlength="200"></div>
<div class="field"><label for="pg-slug">${esc(tr(settings, "URL slug"))}</label><input id="pg-slug" name="slug" value="${esc(pg.slug ?? "")}" placeholder="${esc(tr(settings, "auto-from-title"))}"><div class="hint">${esc(tr(settings, "Live at /p/your-slug"))}</div></div>
</div>
<div class="field-inline">
<div class="field"><label for="pg-product">${esc(tr(settings, "Linked product"))}</label><select id="pg-product" name="product_id">
<option value="">${esc(tr(settings, "— No product —"))}</option>
${products.map((p) => `<option value="${p.id}" ${selectedProduct === Number(p.id) ? "selected" : ""}>${esc(p.name)} — ${mapProduct(p).offers.length ? "from " : ""}${esc(money(p.price, settings.currency || "DZD"))}</option>`).join("")}
</select><div class="hint">${esc(tr(settings, 'Shown in any "Order form" block at the end of the page.'))}</div></div>
<div class="field"><label>${esc(tr(settings, "Published"))}</label><select name="published"><option value="1" ${pg.published !== 0 ? "selected" : ""}>${esc(tr(settings, "Yes (public)"))}</option><option value="0" ${pg.published === 0 ? "selected" : ""}>${esc(tr(settings, "No (hidden)"))}</option></select></div>
</div>
<div class="field"><label>${esc(tr(settings, "SEO description (optional)"))}</label><input name="seo_description" value="${esc(pg.seo_description ?? "")}" maxlength="300"></div>
</div>
<div class="card"><h2>${esc(tr(settings, "Page builder"))}</h2>
<p class="muted small">${esc(tr(settings, 'Add blocks in the order you want them to appear. Use ↑ and ↓ to reorder. For the classic "image after image" landing page: add several Image blocks, then one Order form block at the end.'))}</p>
<div id="blocks">${blocks.map((b) => blockEditor(b, settings)).join("")}</div>
<div class="add-bar">
<button type="button" class="btn" data-act="add" data-type="image">${esc(tr(settings, "+ Image"))}</button>
<button type="button" class="btn" data-act="add" data-type="text">${esc(tr(settings, "+ Text"))}</button>
<button type="button" class="btn" data-act="add" data-type="video">${esc(tr(settings, "+ Video"))}</button>
<button type="button" class="btn" data-act="add" data-type="button">${esc(tr(settings, "+ Button"))}</button>
<button type="button" class="btn btn-primary" data-act="add" data-type="order">${esc(tr(settings, "+ Order form"))}</button>
</div>
<button type="submit" class="btn btn-primary">${esc(tr(settings, "Save page"))}</button>
</div>
</form>
${blockTemplate(settings, "image", tr(settings, "Image"), `<div class="field"><label>${esc(tr(settings, "Image (upload from your device or paste a URL)"))}</label><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input data-url data-single-image data-name="url" placeholder="${esc(tr(settings, "https://... or /img/..."))}" required style="flex:1;min-width:200px">${uploadControl(settings)}</div><div class="image-manager" data-single-preview></div></div><div class="field"><label>${esc(tr(settings, "Caption or link (optional)"))}</label><input data-name="caption" placeholder="${esc(tr(settings, "Caption text, or https:// link"))}"></div>`)}
${blockTemplate(settings, "text", "Text", `<div class="field"><label>${esc(tr(settings, "Heading (optional)"))}</label><input data-name="heading"></div><div class="field"><label>${esc(tr(settings, "Text"))}</label><textarea data-name="body"></textarea></div>`)}
${blockTemplate(settings, "video", "Video", `<div class="field"><label>${esc(tr(settings, "YouTube link or direct MP4 URL"))}</label><input data-url data-name="url" placeholder="${esc(tr(settings, "https://youtube.com/watch?v=..."))}" required></div>`)}
${blockTemplate(settings, "button", "Button", `<div class="field"><label>${esc(tr(settings, "Button text"))}</label><input data-name="label" placeholder="${esc(tr(settings, "Order now"))}"></div><div class="field"><label>${esc(tr(settings, "Button link"))}</label><input data-name="url" value="#order"></div>`)}
${blockTemplate(settings, "order", "Order form", `<div class="field"><label>${esc(tr(settings, "Order form heading"))}</label><input data-name="heading" value="Order now"></div><div class="field"><label><input type="checkbox" data-name="show_variants" value="1" checked> ${esc(tr(settings, "Show product variants"))}</label></div>`)}
${builderScript()}${uploadScript()}`;
}

function appsScriptCode(): string {
	return `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Order Code","Date","Product","Variant","Qty","Name","Phone","Wilaya","Address","Notes","Unit Price","Delivery","Total","Currency","Status"]);
  }
  var d = JSON.parse(e.postData.contents);
  sheet.appendRow([d.order_code, d.created_at, d.product, d.variant, d.quantity,
    d.customer_name, d.phone, d.wilaya, d.address, d.notes,
    d.unit_price, d.delivery_fee, d.total_price, d.currency, d.status]);
  return ContentService.createTextOutput("ok");
}`;
}

export async function handleAdmin(
	request: Request,
	db: D1Database,
	url: URL,
	kv: KVNamespace,
): Promise<Response> {
	const path = url.pathname;
	const method = request.method;
	const settings = await getSettings(db);

	// Setup / login / logout (public)
	if (path === "/admin/setup") {
		if (await hasAdminPassword(db)) {
			return redirect("/admin/login");
		}
		if (method === "POST") {
			if (!sameOrigin(request)) {
				return unauthorized(settings);
			}
			const form = await request.formData();
			const pass = formValue(form, "password");
			if (pass.length < 8) {
				return html(
					layoutAuth(
						settings,
						"Set up your dashboard",
						"Password must be at least 8 characters.",
						"/admin/setup",
						"Create password",
						true,
					),
				);
			}
			await setSetting(db, "admin_password_hash", await hashPassword(pass));
			return redirect("/admin?msg=Welcome%20to%20your%20dashboard", 302, {
				"set-cookie": await createSessionCookie(db, request),
			});
		}
		return html(
			layoutAuth(
				settings,
				"Set up your dashboard",
				"",
				"/admin/setup",
				"Create password",
				true,
				flash(url.searchParams, settings),
			),
		);
	}

	if (path === "/admin/login") {
		if (!settings.admin_password_hash) {
			return redirect(
				"/admin/setup?msg=No%20password%20yet.%20Create%20one%20below%20to%20continue.",
			);
		}
		if (method === "POST") {
			if (!sameOrigin(request)) {
				return unauthorized(settings);
			}
			const form = await request.formData();
			const pass = formValue(form, "password");
			const hash = settings.admin_password_hash ?? "";
			if (!hash || !(await verifyPassword(pass, hash))) {
				return html(
					layoutAuth(
						settings,
						"Admin login",
						"Wrong password. Try again.",
						"/admin/login",
						"Log in",
					),
				);
			}
			return redirect("/admin", 302, { "set-cookie": await createSessionCookie(db, request) });
		}
		return html(layoutAuth(settings, "Admin login", "", "/admin/login", "Log in"));
	}

	if (path === "/admin/logout" && method === "POST") {
		return redirect("/admin/login", 302, { "set-cookie": clearSessionCookie(request) });
	}

	const guard = await requireAdmin(db, request);
	if (guard) {
		return guard;
	}

	if (path === "/admin/upload" && method === "POST") {
		if (!sameOrigin(request)) {
			return unauthorized(settings);
		}
		const form = await request.formData();
		const file = form.get("file");
		const types: Record<string, string> = {
			"image/jpeg": "jpg",
			"image/png": "png",
			"image/webp": "webp",
			"image/gif": "gif",
			"image/avif": "avif",
			"image/bmp": "bmp",
			"image/heic": "heic",
			"image/heif": "heif",
		};
		if (typeof file === "string" || !file || !(file.type in types)) {
			return json({ ok: false, error: "Choose a photo (JPG, PNG, WebP, GIF, AVIF or HEIC)." }, 400);
		}
		if (file.size > 4 * 1024 * 1024) {
			return json({ ok: false, error: "Image must be smaller than 4 MB." }, 400);
		}
		const key = `img/${crypto.randomUUID()}.${types[file.type]}`;
		await kv.put(key, await file.arrayBuffer(), { metadata: { type: file.type } });
		return json({ ok: true, url: `/${key}` });
	}

	// Overview
	if (path === "/admin" && method === "GET") {
		const [p, pg, o, recent, revenue] = await Promise.all([
			db.prepare("SELECT COUNT(*) AS c FROM products").first<Row>(),
			db.prepare("SELECT COUNT(*) AS c FROM pages").first<Row>(),
			db.prepare("SELECT COUNT(*) AS c FROM orders").first<Row>(),
			db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 8").all<Row>(),
			db
				.prepare("SELECT COALESCE(SUM(total_price),0) AS s FROM orders WHERE status != 'canceled'")
				.first<Row>(),
		]);
		const newOrders = await db
			.prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'new'")
			.first<Row>();
		const body = `${flash(url.searchParams, settings)}
<div class="page-head"><h1>${esc(tr(settings, "Overview"))}</h1><div class="actions"><a class="btn btn-primary" href="/admin/products/new">${esc(tr(settings, "+ New product"))}</a><a class="btn" href="/admin/pages/new">${esc(tr(settings, "+ New landing page"))}</a></div></div>
<div class="stats">
<div class="stat"><div class="num">${p?.c ?? 0}</div><div class="lbl">${esc(tr(settings, "Products"))}</div></div>
<div class="stat"><div class="num">${pg?.c ?? 0}</div><div class="lbl">${esc(tr(settings, "Landing pages"))}</div></div>
<div class="stat"><div class="num">${o?.c ?? 0}</div><div class="lbl">${esc(tr(settings, "Orders"))}</div></div>
<div class="stat"><div class="num">${newOrders?.c ?? 0}</div><div class="lbl">${esc(tr(settings, "New orders"))}</div></div>
<div class="stat"><div class="num">${esc(money(Number(revenue?.s ?? 0), settings.currency || "DZD"))}</div><div class="lbl">${esc(tr(settings, "Revenue"))}</div></div>
</div>
<div class="card"><div class="page-head"><h2>${esc(tr(settings, "Recent orders"))}</h2><a class="btn btn-sm" href="/admin/orders">${esc(tr(settings, "All orders →"))}</a></div>
${
	(recent.results ?? []).length
		? `<div class="table-wrap"><table><thead><tr><th>${esc(tr(settings, "Code"))}</th><th>${esc(tr(settings, "Customer"))}</th><th>${esc(tr(settings, "Phone"))}</th><th>${esc(tr(settings, "Wilaya"))}</th><th>${esc(tr(settings, "Product"))}</th><th>${esc(tr(settings, "Total"))}</th><th>${esc(tr(settings, "Status"))}</th></tr></thead><tbody>
${(recent.results ?? []).map((r) => `<tr><td><a href="/admin/orders">${esc(r.order_code)}</a></td><td>${esc(r.customer_name)}</td><td>${esc(r.phone)}</td><td>${esc(r.wilaya)}</td><td>${esc(r.product_name)}</td><td>${esc(money(r.total_price, settings.currency || "DZD"))}</td><td>${statusBadge(r.status, settings)}</td></tr>`).join("")}
</tbody></table></div>`
		: `<p class="muted">${esc(tr(settings, "No orders yet. Create a product and a landing page to start selling."))}</p>`
}
</div>`;
		return html(adminLayout("Overview", body, "overview", settings));
	}

	// Products list & create
	if (path === "/admin/products") {
		if (method === "POST") {
			if (!sameOrigin(request)) {
				return unauthorized(settings);
			}
			const form = await request.formData();
			const name = formValue(form, "name");
			if (!name) {
				return redirect("/admin/products/new?err=Name%20is%20required");
			}
			const slug = await uniqueSlug(db, "products", formValue(form, "slug") || name);
			const opts = productOptions(form);
			const basePrice = opts.offers.length
				? Math.min(...opts.offers.map((o) => o.price))
				: Math.max(0, parseIntSafe(formValue(form, "price")));
			await db
				.prepare(`INSERT INTO products (name, slug, description, price, compare_price, images, variants, offers_json, colors_json, sizes_json, free_delivery, template, variant_note, active, variants_json)
				VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
				.bind(
					name,
					slug,
					formValue(form, "description"),
					basePrice,
					Math.max(0, parseIntSafe(formValue(form, "compare_price"))),
					JSON.stringify(normalizeImages(formValue(form, "images"))),
					JSON.stringify(opts.sizes),
					JSON.stringify(opts.offers),
					JSON.stringify(opts.colors),
					JSON.stringify(opts.sizes),
					opts.free_delivery,
					opts.template,
					formValue(form, "variant_note").slice(0, 500),
					formValue(form, "active") === "0" ? 0 : 1,
					formValue(form, "variants_json") || "null",
				)
				.run();
			return redirect("/admin/products?msg=Product%20saved");
		}
		const rows =
			(await db.prepare("SELECT * FROM products ORDER BY id DESC").all<Row>()).results ?? [];
		const body = `${flash(url.searchParams, settings)}
<div class="page-head"><h1>${esc(tr(settings, "Products"))}</h1><a class="btn btn-primary" href="/admin/products/new">${esc(tr(settings, "+ New product"))}</a></div>
<div class="card">${
			rows.length
				? `<div class="table-wrap"><table><thead><tr><th></th><th>${esc(tr(settings, "Name"))}</th><th>${esc(tr(settings, "Price"))}</th><th>${esc(tr(settings, "Slug"))}</th><th>${esc(tr(settings, "Status"))}</th><th>${esc(tr(settings, "Actions"))}</th></tr></thead><tbody>
${rows
	.map((r) => {
		const p = mapProduct(r);
		return `<tr>
<td>${p.images[0] ? `<img class="thumb" src="${esc(p.images[0])}" alt="">` : `<div class="thumb"></div>`}</td>
<td><strong>${esc(p.name)}</strong></td>
<td>${p.offers.length ? "From " : ""}${esc(money(p.price, settings.currency || "DZD"))}${p.offers.length ? `<div class="small muted">${p.offers.length} offers</div>` : ""}</td>
<td class="small muted">${esc(p.slug)}</td>
<td><span class="badge ${p.active ? "badge-confirmed" : "badge-canceled"}">${p.active ? "Active" : "Hidden"}</span></td>
<td><div class="actions"><a class="btn btn-sm" href="/admin/products/${p.id}/edit">${esc(tr(settings, "Edit"))}</a><a class="btn btn-sm" href="/product/${esc(p.slug)}" target="_blank">${esc(tr(settings, "View"))}</a>
<form method="post" action="/admin/products/${p.id}/delete" onsubmit="return confirm('Delete this product?')"><button class="btn btn-sm btn-danger" type="submit">${esc(tr(settings, "Delete"))}</button></form></div></td></tr>`;
	})
	.join("")}
</tbody></table></div>`
				: `<p class="muted">${esc(tr(settings, 'No products yet. Click "+ New product" to create your first one.'))}</p>`
		}</div>`;
		return html(adminLayout("Products", body, "products", settings));
	}

	if (path === "/admin/products/new" && method === "GET") {
		return html(
			adminLayout(
				"New product",
				productForm(
					null,
					settings,
					"/admin/products",
					uploadControl(settings, "Upload images", true),
				) + uploadScript(),
				"products",
				settings,
			),
		);
	}

	let m = path.match(/^\/admin\/products\/(\d+)\/edit$/);
	if (m && method === "GET") {
		const row = await db
			.prepare("SELECT * FROM products WHERE id = ?")
			.bind(Number(m[1]))
			.first<Row>();
		if (!row) {
			return redirect("/admin/products");
		}
		const p = mapProduct(row);
		return html(
			adminLayout(
				"Edit product",
				productForm(
					p,
					settings,
					`/admin/products/${p.id}`,
					uploadControl(settings, "Upload images", true),
					row.variants_json,
				) + uploadScript(),
				"products",
				settings,
			),
		);
	}

	m = path.match(/^\/admin\/products\/(\d+)$/);
	if (m && method === "POST") {
		if (!sameOrigin(request)) {
			return unauthorized(settings);
		}
		const id = Number(m[1]);
		const form = await request.formData();
		const name = formValue(form, "name");
		if (!name) {
			return redirect(`/admin/products/${id}/edit?err=Name%20is%20required`);
		}
		const slug = await uniqueSlug(db, "products", formValue(form, "slug") || name, id);
		const opts = productOptions(form);
		const basePrice = opts.offers.length
			? Math.min(...opts.offers.map((o) => o.price))
			: Math.max(0, parseIntSafe(formValue(form, "price")));
		await db
			.prepare(
				`UPDATE products SET name=?, slug=?, description=?, price=?, compare_price=?, images=?, variants=?, offers_json=?, colors_json=?, sizes_json=?, free_delivery=?, template=?, variant_note=?, active=?, variants_json=?, updated_at=datetime('now') WHERE id=?`,
			)
			.bind(
				name,
				slug,
				formValue(form, "description"),
				basePrice,
				Math.max(0, parseIntSafe(formValue(form, "compare_price"))),
				JSON.stringify(normalizeImages(formValue(form, "images"))),
				JSON.stringify(opts.sizes),
				JSON.stringify(opts.offers),
				JSON.stringify(opts.colors),
				JSON.stringify(opts.sizes),
				opts.free_delivery,
				opts.template,
				formValue(form, "variant_note").slice(0, 500),
				formValue(form, "active") === "0" ? 0 : 1,
				formValue(form, "variants_json") || "null",
				id,
			)
			.run();
		return redirect("/admin/products?msg=Product%20updated");
	}

	m = path.match(/^\/admin\/products\/(\d+)\/delete$/);
	if (m && method === "POST") {
		if (!sameOrigin(request)) {
			return unauthorized(settings);
		}
		await db.prepare("DELETE FROM products WHERE id = ?").bind(Number(m[1])).run();
		return redirect("/admin/products?msg=Product%20deleted");
	}

	// Pages list & create
	if (path === "/admin/pages") {
		if (method === "POST") {
			if (!sameOrigin(request)) {
				return unauthorized(settings);
			}
			const form = await request.formData();
			const title = formValue(form, "title");
			if (!title) {
				return redirect("/admin/pages/new?err=Title%20is%20required");
			}
			const slug = await uniqueSlug(db, "pages", formValue(form, "slug") || title);
			await db
				.prepare(`INSERT INTO pages (title, slug, product_id, blocks, published, seo_description)
				VALUES (?, ?, ?, ?, ?, ?)`)
				.bind(
					title,
					slug,
					parseIntSafe(formValue(form, "product_id"), 0) || null,
					JSON.stringify(readBlocks(form)),
					formValue(form, "published") === "0" ? 0 : 1,
					formValue(form, "seo_description"),
				)
				.run();
			return redirect("/admin/pages?msg=Page%20saved");
		}
		const rows =
			(await db.prepare("SELECT * FROM pages ORDER BY id DESC").all<Row>()).results ?? [];
		const body = `${flash(url.searchParams, settings)}
<div class="page-head"><h1>${esc(tr(settings, "Landing pages"))}</h1><a class="btn btn-primary" href="/admin/pages/new">${esc(tr(settings, "+ New landing page"))}</a></div>
<div class="card">${
			rows.length
				? `<div class="table-wrap"><table><thead><tr><th>${esc(tr(settings, "Title"))}</th><th>${esc(tr(settings, "URL"))}</th><th>${esc(tr(settings, "Blocks"))}</th><th>${esc(tr(settings, "Status"))}</th><th>${esc(tr(settings, "Actions"))}</th></tr></thead><tbody>
${rows
	.map((r) => {
		const pg = mapPage(r);
		return `<tr>
<td><strong>${esc(pg.title)}</strong></td>
<td class="small muted">/p/${esc(pg.slug)}</td>
<td>${pg.blocks.length}</td>
<td><span class="badge ${pg.published ? "badge-confirmed" : "badge-canceled"}">${pg.published ? "Live" : "Hidden"}</span></td>
<td><div class="actions"><a class="btn btn-sm" href="/admin/pages/${pg.id}/edit">${esc(tr(settings, "Edit"))}</a><a class="btn btn-sm" href="/p/${esc(pg.slug)}" target="_blank">${esc(tr(settings, "View"))}</a>
<form method="post" action="/admin/pages/${pg.id}/delete" onsubmit="return confirm('Delete this page?')"><button class="btn btn-sm btn-danger" type="submit">${esc(tr(settings, "Delete"))}</button></form></div></td></tr>`;
	})
	.join("")}
</tbody></table></div>`
				: `<p class="muted">${esc(tr(settings, "No landing pages yet. Create one with stacked images and an order form at the end."))}</p>`
		}</div>`;
		return html(adminLayout("Pages", body, "pages", settings));
	}

	if (path === "/admin/pages/new" && method === "GET") {
		const products =
			(await db.prepare("SELECT * FROM products WHERE active = 1 ORDER BY id DESC").all<Row>())
				.results ?? [];
		return html(
			adminLayout(
				"New landing page",
				pageForm(null, products, settings, "/admin/pages"),
				"pages",
				settings,
			),
		);
	}

	m = path.match(/^\/admin\/pages\/(\d+)\/edit$/);
	if (m && method === "GET") {
		const row = await db
			.prepare("SELECT * FROM pages WHERE id = ?")
			.bind(Number(m[1]))
			.first<Row>();
		if (!row) {
			return redirect("/admin/pages");
		}
		const products =
			(await db.prepare("SELECT * FROM products ORDER BY id DESC").all<Row>()).results ?? [];
		return html(
			adminLayout(
				"Edit landing page",
				pageForm(mapPage(row), products, settings, `/admin/pages/${row.id}`),
				"pages",
				settings,
			),
		);
	}

	m = path.match(/^\/admin\/pages\/(\d+)$/);
	if (m && method === "POST") {
		if (!sameOrigin(request)) {
			return unauthorized(settings);
		}
		const id = Number(m[1]);
		const form = await request.formData();
		const title = formValue(form, "title");
		if (!title) {
			return redirect(`/admin/pages/${id}/edit?err=Title%20is%20required`);
		}
		const slug = await uniqueSlug(db, "pages", formValue(form, "slug") || title, id);
		await db
			.prepare(
				`UPDATE pages SET title=?, slug=?, product_id=?, blocks=?, published=?, seo_description=?, updated_at=datetime('now') WHERE id=?`,
			)
			.bind(
				title,
				slug,
				parseIntSafe(formValue(form, "product_id"), 0) || null,
				JSON.stringify(readBlocks(form)),
				formValue(form, "published") === "0" ? 0 : 1,
				formValue(form, "seo_description"),
				id,
			)
			.run();
		return redirect("/admin/pages?msg=Page%20updated");
	}

	m = path.match(/^\/admin\/pages\/(\d+)\/delete$/);
	if (m && method === "POST") {
		if (!sameOrigin(request)) {
			return unauthorized(settings);
		}
		await db.prepare("DELETE FROM pages WHERE id = ?").bind(Number(m[1])).run();
		return redirect("/admin/pages?msg=Page%20deleted");
	}

	// Orders
	if (path === "/admin/orders" && method === "GET") {
		const filter = url.searchParams.get("status") ?? "";
		const valid = ORDER_STATUSES.includes(filter) ? filter : "";
		const rows = valid
			? ((
					await db
						.prepare("SELECT * FROM orders WHERE status = ? ORDER BY id DESC LIMIT 300")
						.bind(valid)
						.all<Row>()
				).results ?? [])
			: ((await db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 300").all<Row>()).results ??
				[]);
		const body = `${flash(url.searchParams, settings)}
<div class="page-head"><h1>${esc(tr(settings, "Orders"))}</h1><div class="actions">${["", ...ORDER_STATUSES].map((s) => `<a class="btn btn-sm ${filter === s ? "btn-primary" : ""}" href="/admin/orders${s ? "?status=" + s : ""}">${s ? s[0].toUpperCase() + s.slice(1) : "All"}</a>`).join("")}</div></div>
<div class="card">${
			rows.length
				? `<div class="table-wrap"><table><thead><tr><th>${esc(tr(settings, "Code / Date"))}</th><th>${esc(tr(settings, "Customer"))}</th><th>${esc(tr(settings, "Product"))}</th><th>${esc(tr(settings, "Wilaya"))}</th><th>${esc(tr(settings, "Total"))}</th><th>${esc(tr(settings, "Status"))}</th><th>${esc(tr(settings, "Actions"))}</th></tr></thead><tbody>
${rows
	.map(
		(r) => `<tr>
<td><strong>${esc(r.order_code)}</strong><br><span class="small muted">${esc(r.created_at)}</span></td>
<td>${esc(r.customer_name)}<br><a href="tel:${esc(r.phone)}" class="small">${esc(r.phone)}</a><br><span class="small muted">${esc(r.address)}</span>${r.notes ? `<br><span class="small muted">Note: ${esc(r.notes)}</span>` : ""}</td>
<td>${esc(r.product_name)}${r.variant ? `<br><span class="small muted">${esc(r.variant)}</span>` : ""}${r.selected_color_labels ? `<br><span class="small muted">Data colors: ${esc(r.selected_color_labels)}</span>` : ""}<br><span class="small muted">×${esc(r.quantity)}</span></td>
<td>${esc(r.wilaya)}</td>
<td><strong>${esc(money(r.total_price, settings.currency || "DZD"))}</strong><br><span class="small muted">incl. ${esc(money(r.delivery_fee, settings.currency || "DZD"))} delivery</span></td>
<td>${statusBadge(r.status, settings)}</td>
<td><div class="actions">
<form method="post" action="/admin/orders/${r.id}/status"><select name="status" class="small">${ORDER_STATUSES.map((s) => `<option value="${s}" ${r.status === s ? "selected" : ""}>${s}</option>`).join("")}</select><button class="btn btn-sm" type="submit">${esc(tr(settings, "Save"))}</button></form>
<form method="post" action="/admin/orders/${r.id}/retry"><button class="btn btn-sm" type="submit" title="${esc(tr(settings, "Resend to Meta CAPI and Google Sheets"))}">${esc(tr(settings, "Retry sync"))}</button></form>
</div><div class="small muted" style="margin-top:4px">Meta: ${r.meta_sent ? "✓" : "—"} · TikTok: ${r.tiktok_sent ? "✓" : "—"} · Sheets: ${r.sheets_sent ? "✓" : "—"}</div></td></tr>`,
	)
	.join("")}
</tbody></table></div>`
				: `<p class="muted">${esc(tr(settings, "No orders yet."))}</p>`
		}</div>`;
		return html(adminLayout("Orders", body, "orders", settings));
	}

	m = path.match(/^\/admin\/orders\/(\d+)\/status$/);
	if (m && method === "POST") {
		if (!sameOrigin(request)) {
			return unauthorized(settings);
		}
		const form = await request.formData();
		const status = formValue(form, "status");
		if (ORDER_STATUSES.includes(status)) {
			await db
				.prepare("UPDATE orders SET status = ? WHERE id = ?")
				.bind(status, Number(m[1]))
				.run();
		}
		return redirect("/admin/orders?msg=Order%20updated");
	}

	m = path.match(/^\/admin\/orders\/(\d+)\/retry$/);
	if (m && method === "POST") {
		if (!sameOrigin(request)) {
			return unauthorized(settings);
		}
		const order = await db
			.prepare("SELECT * FROM orders WHERE id = ?")
			.bind(Number(m[1]))
			.first<Order>();
		if (order) {
			await runIntegrations(db, order, settings, request);
		}
		return redirect("/admin/orders?msg=Sync%20retried");
	}

	// Language switcher
	if (path === "/admin/lang") {
		if (method === "POST") {
			if (!sameOrigin(request)) {
				return unauthorized(settings);
			}
			const form = await request.formData();
			const lang = formValue(form, "lang");
			if (["ar", "en", "fr"].includes(lang)) {
				await setSetting(db, "store_language", lang);
				await setSetting(db, "store_dir", lang === "ar" ? "rtl" : "ltr");
			}
			return redirect(formValue(form, "return") || "/admin");
		}
		return redirect("/admin");
	}

	// Settings
	if (path === "/admin/settings") {
		if (method === "POST") {
			if (!sameOrigin(request)) {
				return unauthorized(settings);
			}
			const form = await request.formData();
			const keys = [
				"store_name",
				"currency",
				"default_delivery_fee",
				"store_dir",
				"store_language",
				"theme",
				"accent_color",
				"logo_url",
				"delivery_fees",
				"contact_url",
				"contact_label",
				"social_links",
				"footer_text",
				"pixel_id",
				"extra_pixel_ids",
				"capi_token",
				"tiktok_pixel_id",
				"tiktok_access_token",
				"sheets_webhook",
				"cloudinary_cloud_name",
				"cloudinary_upload_preset",
			];
			for (const k of keys) {
				let v = formValue(form, k);
				if (k === "store_dir" && v !== "rtl") {
					v = "ltr";
				}
				if (k === "store_language" && !["ar", "en", "fr"].includes(v)) {
					v = "en";
				}
				if (k === "theme" && v !== "dark") {
					v = "light";
				}
				if (k === "accent_color" && !/^#[0-9a-fA-F]{6}$/.test(v)) {
					v = "";
				}
				if (k === "currency") {
					v = v.toUpperCase().slice(0, 8) || "DZD";
				}
				if (k === "delivery_fees") {
					v = v.slice(0, 4000);
				}
				await setSetting(db, k, v);
			}
			const newPass = formValue(form, "new_password");
			if (newPass) {
				if (newPass.length < 8) {
					return redirect("/admin/settings?err=Password%20must%20be%20at%20least%208%20characters");
				}
				await setSetting(db, "admin_password_hash", await hashPassword(newPass));
			}
			return redirect("/admin/settings?msg=Settings%20saved");
		}
		const v = (k: string) => esc(settings[k] ?? "");
		const body = `${flash(url.searchParams, settings)}
<div class="page-head"><h1>${esc(tr(settings, "Settings"))}</h1></div>
<div class="card"><h2>${esc(tr(settings, "Store"))}</h2><form method="post" action="/admin/settings">
<div class="field-inline">
<div class="field"><label>${esc(tr(settings, "Store name"))}</label><input name="store_name" value="${v("store_name")}"></div>
<div class="field"><label>${esc(tr(settings, "Currency"))}</label><input name="currency" value="${v("currency")}" placeholder="${esc(tr(settings, "DZD"))}"></div>
</div>
<div class="field-inline">
<div class="field"><label>${esc(tr(settings, "Default delivery fee (DZD)"))}</label><input name="default_delivery_fee" type="number" min="0" value="${v("default_delivery_fee")}"></div>
<div class="field"><label>${esc(tr(settings, "Text direction"))}</label><select name="store_dir"><option value="ltr" ${settings.store_dir !== "rtl" ? "selected" : ""}>${esc(tr(settings, "Left to right"))}</option><option value="rtl" ${settings.store_dir === "rtl" ? "selected" : ""}>${esc(tr(settings, "Right to left (Arabic)"))}</option></select></div>
</div>
<div class="field-inline">
<div class="field"><label>${esc(tr(settings, "Language (form labels)"))}</label><select name="store_language"><option value="en" ${settings.store_language === "en" || !settings.store_language ? "selected" : ""}>${esc(tr(settings, "English"))}</option><option value="fr" ${settings.store_language === "fr" ? "selected" : ""}>${esc(tr(settings, "Français"))}</option><option value="ar" ${settings.store_language === "ar" ? "selected" : ""}>${esc(tr(settings, "العربية"))}</option></select></div>
<div class="field"><label>${esc(tr(settings, "Theme"))}</label><select name="theme"><option value="light" ${settings.theme !== "dark" ? "selected" : ""}>${esc(tr(settings, "Light"))}</option><option value="dark" ${settings.theme === "dark" ? "selected" : ""}>${esc(tr(settings, "Dark"))}</option></select></div>
</div>
<div class="field-inline">
<div class="field"><label>${esc(tr(settings, "Accent color (optional)"))}</label><input name="accent_color" value="${v("accent_color")}" placeholder="${esc(tr(settings, "#dc2626"))}"></div>
<div class="field"><label>${esc(tr(settings, "Logo image URL (optional)"))}</label><input name="logo_url" value="${v("logo_url")}" placeholder="${esc(tr(settings, "https://..."))}"></div>
</div>
<div class="field"><label>${esc(tr(settings, "Wilaya-specific delivery fees (optional)"))}</label><textarea name="delivery_fees" style="min-height:90px" placeholder="${esc(tr(settings, "Alger=400\nOran=500\nConstantine=600"))}">${v("delivery_fees")}</textarea>
<div class="hint">${esc(tr(settings, "One per line: Wilaya name = fee in DZD. Any wilaya not listed uses the default delivery fee. The order form total updates automatically."))}</div></div>
<div class="field-inline">
<div class="field"><label>${esc(tr(settings, "WhatsApp / contact URL (optional)"))}</label><input name="contact_url" value="${v("contact_url")}" placeholder="${esc(tr(settings, "https://wa.me/213..."))}"></div>
<div class="field"><label>${esc(tr(settings, "Contact button label"))}</label><input name="contact_label" value="${v("contact_label")}" placeholder="${esc(tr(settings, "Chat with us"))}"></div>
</div>
<div class="field"><label>${esc(tr(settings, "Social links (optional, one per line)"))}</label><textarea name="social_links" style="min-height:70px" placeholder="${esc(tr(settings, "Facebook=https://facebook.com/...\nInstagram=https://instagram.com/..."))}">${v("social_links")}</textarea></div>
<div class="field"><label>${esc(tr(settings, "Footer text (optional)"))}</label><input name="footer_text" value="${v("footer_text")}" placeholder="${esc(tr(settings, "Your store name"))}"></div>
<h2 style="margin-top:22px">${esc(tr(settings, "Images — Cloudinary"))}</h2>
<p class="muted small">${tr(settings, 'Create an <strong>Unsigned upload preset</strong> in Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode: Unsigned. Then fill these two fields to enable the "Upload image" buttons.')}</p>
<div class="field-inline">
<div class="field"><label>${esc(tr(settings, "Cloud name"))}</label><input name="cloudinary_cloud_name" value="${v("cloudinary_cloud_name")}" placeholder="${esc(tr(settings, "e.g. my-cloud"))}"></div>
<div class="field"><label>${esc(tr(settings, "Unsigned upload preset"))}</label><input name="cloudinary_upload_preset" value="${v("cloudinary_upload_preset")}" placeholder="${esc(tr(settings, "e.g. ml_default"))}"></div>
</div>
<h2 style="margin-top:22px">${esc(tr(settings, "Facebook Pixel + Conversions API"))}</h2>
<p class="muted small">${tr(settings, "Pixel ID goes in the browser, Conversions API token sends purchases from the server with the same event ID so purchases aren't double-counted. Create a System User token in Meta Business Suite with <code>ads_management</code> permission.")}</p>
<div class="field-inline">
<div class="field"><label>${esc(tr(settings, "Facebook Pixel ID"))}</label><input name="pixel_id" value="${v("pixel_id")}" placeholder="${esc(tr(settings, "Numeric ID"))}"></div>
<div class="field"><label>${esc(tr(settings, "Conversions API access token"))}</label><input name="capi_token" type="password" value="${v("capi_token")}" placeholder="${esc(tr(settings, "EAA..."))}"></div>
</div>
<div class="field"><label>${esc(tr(settings, "Extra Facebook Pixel IDs (optional, comma-separated)"))}</label><input name="extra_pixel_ids" value="${v("extra_pixel_ids")}" placeholder="${esc(tr(settings, "123456789, 987654321"))}"></div>
<div class="field-inline">
<div class="field"><label>${esc(tr(settings, "TikTok Pixel ID (optional)"))}</label><input name="tiktok_pixel_id" value="${v("tiktok_pixel_id")}" placeholder="${esc(tr(settings, "e.g. CXXXXXXXXXXXXXXXXXXX"))}"></div>
<div class="field"><label>${esc(tr(settings, "TikTok Events API access token (optional)"))}</label><input name="tiktok_access_token" type="password" value="${v("tiktok_access_token")}" placeholder="${esc(tr(settings, "Access token"))}"></div>
</div>
<h2 style="margin-top:22px">${esc(tr(settings, "Google Sheets"))}</h2>
<p class="muted small">${esc(tr(settings, "Paste a Google Apps Script Web App URL here. Each new order is added as a row. Setup instructions are below the form."))}</p>
<div class="field"><label>${esc(tr(settings, "Google Sheets Web App URL"))}</label><input name="sheets_webhook" value="${v("sheets_webhook")}" placeholder="${esc(tr(settings, "https://script.google.com/macros/s/.../exec"))}"></div>
<h2 style="margin-top:22px">${esc(tr(settings, "Dashboard password"))}</h2>
<div class="field"><label>${esc(tr(settings, "New password (leave blank to keep current)"))}</label><input name="new_password" type="password" minlength="8" autocomplete="new-password"></div>
<button class="btn btn-primary" type="submit">${esc(tr(settings, "Save settings"))}</button></form></div>
<div class="card"><h2>${esc(tr(settings, "How to connect Google Sheets"))}</h2>
<ol style="padding-left:20px;margin:0">
<li>${esc(tr(settings, "Open a blank Google Sheet (sheets.google.com)."))}</li>
<li>${tr(settings, "Click <strong>Extensions → Apps Script</strong>.")}</li>
<li>${esc(tr(settings, "Delete everything in the editor and paste this code:"))}</li>
</ol>
<div class="code-box" style="margin:12px 0">${esc(appsScriptCode())}</div>
<ol start="4" style="padding-left:20px;margin:0">
<li>${tr(settings, 'Click <strong>Deploy → New deployment</strong> → click the gear next to "Select type" → choose <strong>Web app</strong>.')}</li>
<li>${tr(settings, 'Set "Execute as" to <strong>Me</strong> and "Who has access" to <strong>Anyone</strong>, then click <strong>Deploy</strong> and authorize.')}</li>
<li>${tr(settings, "Copy the <strong>Web app URL</strong> and paste it into the field above, then click Save settings.")}</li>
</ol></div>`;
		return html(adminLayout("Settings", body, "settings", settings));
	}

	return new Response("Not found", { status: 404 });
}

function statusBadge(status: unknown, settings: Record<string, string>): string {
	const s =
		typeof status === "string" &&
		["new", "confirmed", "shipped", "delivered", "canceled"].includes(status)
			? status
			: "new";
	return `<span class="badge badge-${s}">${esc(tr(settings, s))}</span>`;
}

function layoutAuth(
	settings: Record<string, string>,
	title: string,
	error: string,
	action: string,
	button: string,
	firstTime = false,
	notice = "",
): string {
	return `<!doctype html><html lang="${esc(settings.store_language || "en")}" dir="${settings.store_language === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(tr(settings, title))}</title><style>${adminLayoutCSS()}</style></head><body>
<div class="login-wrap"><div class="card">
<h1>${esc(tr(settings, title))}</h1>
<p class="muted">${
		firstTime
			? esc(
					tr(
						settings,
						"First time here? Choose a password (at least 8 characters) to unlock your private dashboard. You will use it every time you open /admin.",
					),
				)
			: esc(tr(settings, "Private dashboard for managing your products, landing pages and orders."))
	}</p>
${error ? `<div class="alert alert-error">${esc(tr(settings, error))}</div>` : ""}
${notice ? `<div class="alert alert-ok">${esc(notice)}</div>` : ""}
<form method="post" action="${action}">
<div class="field"><label for="pw">${esc(tr(settings, "Password"))}</label><input id="pw" name="password" type="password" required minlength="8" autofocus autocomplete="current-password"></div>
<button class="btn btn-primary btn-block" type="submit">${esc(tr(settings, button))}</button>
</form></div></div></body></html>`;
}

function adminLayoutCSS(): string {
	// Small standalone stylesheet for auth pages (avoids a sidebar on login)
	return `:root{--bg:#f6f7fb;--card:#fff;--ink:#141824;--muted:#667085;--line:#e4e7ec;--brand:#2257e8;--brand2:#1740b8;--radius:12px;--shadow:0 1px 3px rgba(16,24,40,.08)}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:15px;line-height:1.5}
h1{font-size:24px;margin:0 0 8px}.muted{color:var(--muted)}.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:24px}
.login-wrap{max-width:420px;margin:10vh auto;padding:0 16px}.field{display:block;margin-bottom:16px}.field label{display:block;font-weight:600;font-size:13px;margin-bottom:5px}
.field input{width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:9px;font:inherit}
.btn{display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);background:#fff;color:var(--ink);padding:10px 16px;border-radius:9px;font:inherit;font-weight:600;cursor:pointer}
.btn-primary{background:var(--brand);border-color:var(--brand);color:#fff}.btn-block{width:100%;padding:13px;font-size:16px}
.alert{padding:12px 14px;border-radius:9px;margin-bottom:16px}.alert-error{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}.alert-ok{background:#ecfdf3;color:#027a48;border:1px solid #abefc6}`;
}
