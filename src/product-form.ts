import { esc, formValue, normalizeColors, normalizeOffers, normalizeVariants } from "./lib";
import type { Product } from "./lib";

type ColorValue = { id: string; name: string; data: string; hex: string };
type VariantState = {
	enabled: boolean;
	optionName: string;
	values: Array<{ id: string; label: string }>;
	colors: Array<ColorValue>;
};

const EN = {
	buyer: "Text the buyer sees",
	offerEx: "2-piece offer",
	pieces: "Pieces",
	total: "Total price",
	remove: "Remove",
	option: "Option",
	type: "Type",
	radio: "Radio buttons",
	value: "Values",
	sizeEx: "L ( 60 - 70 kg ), then press Enter",
	colors: "Colors",
	colorEx: "Color name, then press Enter",
	color: "Color",
	square: "Show as a color square",
	add: "Add",
	del: "Delete option",
	note: "Note under the options",
	addOffer: "+ Add offer",
	compare: "Compare-at price",
	status: "Status",
	active: "Active",
	hidden: "Hidden",
	free: "Free delivery",
	yes: "Yes",
	no: "No",
	edit: "Edit product",
	new: "New product",
	back: "Back to products",
	title: "Title",
	url: "URL: /product/",
	auto: "auto from title",
	price: "Base price",
	desc: "Description",
	images: "Images",
	variants: "Variants",
	enable: "Enable variants",
	offers: "Offers",
	advanced: "Advanced options",
	save: "Save product",
	upload: "Upload images",
	hint: "Choose photos · JPG, PNG, WebP",
};
const TEXT: Record<string, typeof EN> = {
	en: EN,
	fr: {
		buyer: "Texte vu par l’acheteur",
		offerEx: "Offre 2 pièces",
		pieces: "Pièces",
		total: "Prix total",
		remove: "Retirer",
		option: "Option",
		type: "Type",
		radio: "Boutons radio",
		value: "Valeurs",
		sizeEx: "L ( 60 - 70 kg ), puis Entrée",
		colors: "Couleurs",
		colorEx: "Nom de couleur, puis Entrée",
		color: "Couleur",
		square: "Afficher en carré de couleur",
		add: "Ajouter",
		del: "Supprimer l’option",
		note: "Note sous les options",
		addOffer: "+ Ajouter une offre",
		compare: "Ancien prix barré",
		status: "Statut",
		active: "Actif",
		hidden: "Masqué",
		free: "Livraison gratuite",
		yes: "Oui",
		no: "Non",
		edit: "Modifier le produit",
		new: "Nouveau produit",
		back: "Retour aux produits",
		title: "Titre",
		url: "URL : /product/",
		auto: "généré depuis le titre",
		price: "Prix de base",
		desc: "Description",
		images: "Images",
		variants: "Variantes",
		enable: "Activer les variantes",
		offers: "Offres",
		advanced: "Options avancées",
		save: "Enregistrer le produit",
		upload: "Importer des images",
		hint: "Choisissez des photos · JPG, PNG, WebP",
	},
	ar: {
		buyer: "النص الذي يراه الزبون",
		offerEx: "عرض 2 قطع",
		pieces: "عدد القطع",
		total: "السعر الإجمالي",
		remove: "حذف",
		option: "الخيار",
		type: "النوع",
		radio: "أزرار الاختيار",
		value: "القيم",
		sizeEx: "L ( 60 - 70 kg ) ثم اضغط Enter",
		colors: "الألوان",
		colorEx: "اسم اللون ثم اضغط Enter",
		color: "اللون",
		square: "إظهار كمربع لون",
		add: "إضافة",
		del: "حذف الخيار",
		note: "ملاحظة تحت الخيارات",
		addOffer: "+ إضافة عرض",
		compare: "السعر قبل التخفيض",
		status: "الحالة",
		active: "ظاهر",
		hidden: "مخفي",
		free: "توصيل مجاني",
		yes: "نعم",
		no: "لا",
		edit: "تعديل المنتج",
		new: "منتج جديد",
		back: "العودة إلى المنتجات",
		title: "العنوان",
		url: "الرابط: /product/",
		auto: "يُنشأ من العنوان",
		price: "السعر الأساسي",
		desc: "الوصف",
		images: "الصور",
		variants: "المتغيرات",
		enable: "تفعيل المتغيرات",
		offers: "العروض",
		advanced: "خيارات متقدمة",
		save: "حفظ المنتج",
		upload: "رفع الصور",
		hint: "اختر الصور · JPG, PNG, WebP",
	},
};

function parseState(raw: unknown): Partial<VariantState> {
	try {
		const v: unknown = JSON.parse(String(raw ?? "null"));
		return typeof v === "object" && v !== null ? v : {};
	} catch {
		return {};
	}
}

export function productOptions(form: FormData) {
	const labels = form.getAll("offer_label");
	const quantities = form.getAll("offer_qty");
	const prices = form.getAll("offer_price");
	const offers = normalizeOffers(
		labels.map((label, i) => ({
			label: String(label),
			quantity: String(quantities[i] ?? "1"),
			price: String(prices[i] ?? "0"),
		})),
	);
	const state = parseState(formValue(form, "variants_json"));
	const on = state.enabled === true;
	return {
		offers,
		sizes: on ? normalizeVariants((state.values ?? []).map((v) => v.label)) : [],
		colors: on
			? normalizeColors(
					(state.colors ?? []).map((c) => ({
						label: c.name,
						data_label: c.data || c.name,
						hex: c.hex,
					})),
				)
			: [],
		free_delivery: formValue(form, "free_delivery") === "1" ? 1 : 0,
		template: "lf1" as const,
	};
}

/** Keeps what was saved before, whether it came from the old or the new columns. */
function initialState(p: Partial<Product>, raw: unknown): VariantState {
	const saved = parseState(raw);
	const values = saved.values?.length
		? saved.values
		: (p.sizes ?? []).map((label, i) => ({ id: `v${i}`, label }));
	const colors = saved.colors?.length
		? saved.colors.map((c) => ({
				...c,
				data: c.data || p.colors?.find((x) => x.label === c.name)?.data_label || "",
			}))
		: (p.colors ?? []).map((c, i) => ({
				id: `c${i}`,
				name: c.label,
				data: c.data_label,
				hex: c.hex,
			}));
	return {
		enabled: saved.enabled ?? (values.length > 0 || colors.length > 0),
		optionName: saved.optionName && saved.optionName !== "Size" ? saved.optionName : "",
		values,
		colors,
	};
}

function offerRow(label: string, quantity: number, price: number, T: typeof EN): string {
	return `<div class="pf-offer">
<label>${T.buyer}<input name="offer_label" value="${esc(label)}" placeholder="${T.offerEx}"></label>
<label>${T.pieces}<input name="offer_qty" type="number" min="1" max="50" value="${quantity}" required></label>
<label>${T.total}<input name="offer_price" type="number" min="0" value="${price}" required></label>
<button type="button" class="btn btn-sm btn-danger" data-offer-remove>${T.remove}</button></div>`;
}

function section(title: string, body: string, open = false, extra = ""): string {
	return `<details class="card pf-section" ${open ? "open" : ""}><summary><span>${title}</span>${extra}</summary><div class="pf-body">${body}</div></details>`;
}

const STYLE = `<style>
.pf-section{padding:0}.pf-section summary{display:flex;align-items:center;gap:14px;padding:18px 20px;cursor:pointer;font-weight:700;list-style:none}
.pf-section summary::before{content:"▸"}.pf-section[open] summary::before{content:"▾"}.pf-body{padding:0 20px 20px}
.pf-switch{margin-inline-start:auto;width:20px;height:20px}
.pf-option{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.8fr) minmax(0,2.2fr) auto;gap:12px;align-items:start;border:1px solid var(--line);border-radius:10px;padding:14px;margin-bottom:12px}
.pf-del{margin-top:24px}.pf-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.field .pf-check{display:flex;align-items:center;gap:8px;min-height:42px}.field .pf-check input{width:auto}
.pf-add #v-hex{flex:0 0 56px;width:56px;height:42px;padding:2px}
@media(max-width:900px){.pf-option{grid-template-columns:1fr}.pf-del{margin-top:0;justify-self:start}}
.pf-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.pf-chip{display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border:1px solid #f0a6c8;background:#fdf0f6;color:#141824;border-radius:6px}
.pf-chip button{border:0;background:none;cursor:pointer;font-size:18px}
.pf-add{display:flex;gap:8px}.pf-add input:not([type=color]){flex:1;min-width:0}
.pf-offer{display:grid;grid-template-columns:1fr 90px 130px auto;gap:8px;align-items:end;margin-bottom:8px}
.pf-offer input{width:100%;padding:9px;border:1px solid var(--line);border-radius:8px}
@media(max-width:640px){.pf-offer{grid-template-columns:1fr 1fr}}
.pf-section .image-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr))}
.pf-section .image-card,.pf-section .image-card img{width:100%;height:auto;aspect-ratio:1}
.pf-section .image-card:first-child{grid-column:span 2;grid-row:span 2}
</style>`;

const SCRIPT = `<script>
(function(){
var json=document.getElementById('v-json'), state=JSON.parse(json.value);
var $=function(id){return document.getElementById(id);};
function chip(text,hex,list,i){
var el=document.createElement('span');el.className='pf-chip';
if(hex){var s=document.createElement('span');s.style.cssText='width:18px;height:18px;border-radius:4px;border:1px solid #999;background:'+hex;el.appendChild(s);}
el.appendChild(document.createTextNode(text));
var x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label',text+' ×');
x.onclick=function(){list.splice(i,1);draw();};el.appendChild(x);return el;
}
function draw(){
$('v-values').replaceChildren.apply($('v-values'),state.values.map(function(v,i){return chip(v.label,'',state.values,i);}));
$('v-colors').replaceChildren.apply($('v-colors'),state.colors.map(function(c,i){return chip(c.name,c.hex,state.colors,i);}));
state.enabled=$('v-on').checked;state.optionName=$('v-name').value.trim();
$('v-fields').hidden=!state.enabled;
json.value=JSON.stringify(state);
}
function addSize(){var t=$('v-size').value.trim();if(t)state.values.push({id:'v'+Date.now(),label:t});$('v-size').value='';draw();}
function addColor(){var t=$('v-color').value.trim();if(t)state.colors.push({id:'c'+Date.now(),name:t,data:'',hex:$('v-square').checked?$('v-hex').value:''});$('v-color').value='';draw();}
$('v-size-add').onclick=addSize;$('v-color-add').onclick=addColor;
[['v-size',addSize],['v-color',addColor],['v-name',draw]].forEach(function(p){
$(p[0]).addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();p[1]();}});});
$('v-name').addEventListener('input',draw);
$('v-on').addEventListener('change',function(){$('v-section').open=true;draw();});
$('v-clear-sizes').onclick=function(){state.values=[];$('v-name').value='';draw();};
$('v-clear-colors').onclick=function(){state.colors=[];draw();};
json.form.addEventListener('submit',function(){addSize();addColor();});
$('offer-add').onclick=function(){$('offers').appendChild($('tpl-offer').content.cloneNode(true));};
$('offers').addEventListener('click',function(e){var b=e.target.closest('[data-offer-remove]');if(b)b.closest('.pf-offer').remove();});
draw();
})();
</script>`;

export function productForm(
	product: Partial<Product> | null,
	settings: Record<string, string>,
	url: string,
	uploadButton: string,
	rawVariants: unknown = null,
): string {
	const p = product ?? {};
	const T = TEXT[settings.admin_language] ?? EN;
	const upload = uploadButton
		.replaceAll("Upload images", T.upload)
		.replace("Select one or several photos from your PC or phone · JPG, PNG, WebP", T.hint);
	const state = initialState(p, rawVariants);
	state.values ??= [];
	const currency = esc(settings.currency || "DZD");
	// oxlint-disable-next-line unicorn/consistent-function-scoping
	const field = (label: string, control: string) =>
		`<div class="field"><label>${label}</label>${control}</div>`;
	// oxlint-disable-next-line unicorn/consistent-function-scoping
	const select = (name: string, on: boolean, yes: string, no: string) =>
		`<select name="${name}"><option value="1" ${on ? "selected" : ""}>${yes}</option><option value="0" ${on ? "" : "selected"}>${no}</option></select>`;

	const images = `<div class="field"><input type="hidden" name="images" data-url data-images-input value="${esc((p.images ?? []).join("\n"))}">
<div class="image-manager" data-image-manager><div class="image-grid" data-image-grid></div>${upload}</div></div>`;

	const variants = `<div id="v-fields">
<div class="pf-option">
${field(T.option, `<input id="v-name" value="${esc(state.optionName)}" placeholder="اختر المقاس الذي يناسبك">`)}
${field(T.type, `<select disabled><option>${T.radio}</option></select>`)}
<div class="field"><label>${T.value}</label><div class="pf-chips" id="v-values"></div>
<div class="pf-add"><input id="v-size" placeholder="${T.sizeEx}"><button type="button" class="btn" id="v-size-add">${T.add}</button></div></div>
<button type="button" class="btn btn-danger pf-del" id="v-clear-sizes" title="${T.del}" aria-label="${T.del}">🗑</button></div>
<div class="pf-option">
${field(T.option, `<input value="${T.colors}" disabled>`)}
${field(T.type, `<label class="pf-check"><input type="checkbox" id="v-square" checked> ${T.square}</label>`)}
<div class="field"><label>${T.value}</label><div class="pf-chips" id="v-colors"></div>
<div class="pf-add"><input id="v-color" placeholder="${T.colorEx}"><input id="v-hex" type="color" value="#000000" aria-label="${T.color}"><button type="button" class="btn" id="v-color-add">${T.add}</button></div></div>
<button type="button" class="btn btn-danger pf-del" id="v-clear-colors" title="${T.del}" aria-label="${T.del}">🗑</button></div>
${field(T.note, `<input name="variant_note" value="${esc(p.variant_note ?? "")}">`)}
</div>`;

	const offers = `<div id="offers">${(p.offers ?? []).map((o) => offerRow(o.label, o.quantity, o.price, T)).join("")}</div>
<button type="button" class="btn" id="offer-add">${T.addOffer}</button>`;

	const advanced = `${field(T.compare, `<input name="compare_price" type="number" min="0" value="${esc(p.compare_price ?? 0)}">`)}
${field(T.status, select("active", p.active !== 0, T.active, T.hidden))}
${field(T.free, select("free_delivery", Boolean(p.free_delivery), T.yes, T.no))}`;

	return `${STYLE}<div class="page-head"><h1>${p.id ? T.edit : T.new}</h1><a class="btn" href="/admin/products">${T.back}</a></div>
<form method="post" action="${esc(url)}">
<div class="card">
${field(T.title, `<input name="name" value="${esc(p.name ?? "")}" required maxlength="200">`)}
<div class="pf-row">
${field(T.url, `<input name="slug" value="${esc(p.slug ?? "")}" placeholder="${T.auto}">`)}
${field(`${T.price} (${currency})`, `<input name="price" type="number" min="0" value="${esc(p.price ?? 0)}" required>`)}
</div>
${field(T.desc, `<textarea name="description">${esc(p.description ?? "")}</textarea>`)}
</div>
${section(T.images, images, true)}
${section(T.variants, variants, false, `<input type="checkbox" id="v-on" class="pf-switch" aria-label="${T.enable}" ${state.enabled ? "checked" : ""}>`).replace("<details ", '<details id="v-section" ')}
${section(T.offers, offers)}
${section(T.advanced, `<div class="pf-row">${advanced}</div>`)}
<input type="hidden" name="variants_json" id="v-json" value="${esc(JSON.stringify(state))}">
<button class="btn btn-primary btn-block" type="submit">${T.save}</button>
</form>
<template id="tpl-offer">${offerRow("", 1, 0, T)}</template>
${SCRIPT}`;
}
