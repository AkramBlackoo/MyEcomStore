import { esc, formValue, normalizeColors, normalizeOffers, normalizeVariants } from "./lib";
import type { Product } from "./lib";

type ColorValue = { id: string; name: string; data: string; hex: string };
type VariantState = {
	enabled: boolean;
	optionName: string;
	values: Array<{ id: string; label: string }>;
	colors: Array<ColorValue>;
	colorName?: string;
	extra?: Array<{ name: string; values: Array<{ id: string; label: string }> }>;
	unavailable?: Record<string, Array<string>>;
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

const TEXT_AVAIL: Record<string, [string, string]> = {
	fr: ["+ Ajouter une variante", "Couleurs disponibles par valeur"],
	ar: ["+ إضافة متغير", "الألوان المتوفرة لكل قيمة"],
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
		colorName: saved.colorName,
		extra: saved.extra,
		unavailable: saved.unavailable,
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
.pf-in{width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;font:inherit}
.pf-swatch{display:inline-block;width:18px;height:18px;border-radius:4px;border:1px solid #999}
.pf-add input[type=color]{width:56px;height:42px}.pf-add{flex-wrap:wrap}.pf-add .pf-in{width:auto}
.pf-avail{grid-column:1/-1}.pf-availrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px}
.pf-toggle{display:inline-flex;gap:6px;align-items:center;padding:5px 10px;border:2px solid var(--brand);border-radius:8px;background:none;color:inherit;cursor:pointer}
.pf-toggle.pf-off{border-color:var(--line);opacity:.45;text-decoration:line-through}
.pf-add .pf-check input{flex:0;width:auto}
</style>`;

const SCRIPT = `<script>
(function(){
var json=document.getElementById('v-json'),data=JSON.parse(json.value),box=document.getElementById('v-options'),on=document.getElementById('v-on'),T=JSON.parse(box.dataset.t),n=0;
function uid(p){n++;return p+Date.now()+'_'+n;}
var opts=[];
function sizeOpt(name,values){opts.push({name:name,type:'radio',values:values.map(function(v){return {id:v.id,label:v.label,off:(data.unavailable||{})[v.id]||[]};})});}
if((data.values||[]).length)sizeOpt(data.optionName||'',data.values);
(data.extra||[]).forEach(function(o){sizeOpt(o.name,o.values);});
if((data.colors||[]).length)opts.push({name:data.colorName||'',type:'color',values:data.colors.slice()});
function colorOpt(){return opts.filter(function(o){return o.type==='color';})[0];}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function button(cls,text,fn){var b=el('button',cls,text);b.type='button';b.onclick=fn;return b;}
function swatch(hex){var s=el('span','pf-swatch');if(hex)s.style.background=hex;else s.hidden=true;return s;}
function save(){
var radios=opts.filter(function(o){return o.type==='radio'&&o.values.length;}),c=colorOpt(),off={};
radios.forEach(function(o){o.values.forEach(function(v){if(v.off.length)off[v.id]=v.off;});});
var clean=function(o){return o.values.map(function(v){return {id:v.id,label:v.label};});};
json.value=JSON.stringify({enabled:on.checked,optionName:radios[0]?radios[0].name:'',values:radios[0]?clean(radios[0]):[],
extra:radios.slice(1).map(function(o){return {name:o.name,values:clean(o)};}),
colorName:c?c.name:'',colors:c?c.values:[],colorDependsOnValue:Object.keys(off).length>0,unavailable:off});
}
function draw(){
document.getElementById('v-fields').hidden=!on.checked;
box.replaceChildren();
var colors=colorOpt()?colorOpt().values:[];
opts.forEach(function(o,i){
var card=el('div','pf-option'),name=el('input','pf-in'),type=el('select','pf-in'),mid=el('div'),chips=el('div','pf-chips'),add=el('div','pf-add');
name.value=o.name;name.placeholder=T.option;name.oninput=function(){o.name=name.value;save();};
[['radio',T.radio],['color',T.color]].forEach(function(t){var x=new Option(t[1],t[0]);x.disabled=t[0]==='color'&&!!colorOpt()&&o.type!=='color';type.add(x);});
type.value=o.type;type.onchange=function(){o.type=type.value;o.values=[];draw();};
o.values.forEach(function(v,j){
var chip=el('span','pf-chip');chip.append(swatch(v.hex),v.label||v.name,button('', '×',function(){o.values.splice(j,1);draw();}));chips.append(chip);});
var text=el('input','pf-in pf-new'),hex=el('input'),sq=el('input'),sqLabel=el('label','pf-check');
text.placeholder=T.value;add.append(text);
hex.type='color';sq.type='checkbox';sq.checked=true;sqLabel.append(sq,T.square);
function commit(){var t=text.value.trim();if(!t)return;text.value='';
o.values.push(o.type==='color'?{id:uid('c'),name:t,data:'',hex:sq.checked?hex.value:''}:{id:uid('v'),label:t,off:[]});}
text.commit=commit;
text.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();commit();draw();box.querySelectorAll('.pf-new')[i].focus();}};
if(o.type==='color')add.append(hex,sqLabel);
add.append(button('btn',T.add,function(){commit();draw();}));
mid.append(chips,add);
card.append(name,type,mid,button('btn btn-danger','🗑',function(){opts.splice(i,1);draw();}));
if(o.type==='radio'&&colors.length&&o.values.length){
var det=el('details','pf-avail');det.open=!!o.open;det.ontoggle=function(){o.open=det.open;};
det.append(el('summary','',T.avail));
o.values.forEach(function(v){
var row=el('div','pf-availrow');row.append(el('strong','',v.label));
colors.forEach(function(c){
var yes=v.off.indexOf(c.id)<0,b=button('pf-toggle'+(yes?'':' pf-off'),'',function(){
if(yes)v.off.push(c.id);else v.off.splice(v.off.indexOf(c.id),1);draw();});
b.setAttribute('aria-pressed',String(yes));b.append(swatch(c.hex),c.name);row.append(b);});
det.append(row);});
card.append(det);}
box.append(card);
});
save();
}
on.onchange=function(){document.getElementById('v-section').open=true;draw();};
document.getElementById('v-add').onclick=function(){opts.push({name:'',type:'radio',values:[]});draw();};
json.form.addEventListener('submit',function(){box.querySelectorAll('.pf-new').forEach(function(i){i.commit();});save();});
document.getElementById('offer-add').onclick=function(){document.getElementById('offers').appendChild(document.getElementById('tpl-offer').content.cloneNode(true));};
document.getElementById('offers').addEventListener('click',function(e){var b=e.target.closest('[data-offer-remove]');if(b)b.closest('.pf-offer').remove();});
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
	const currency = esc(settings.currency || "DZD");
	// oxlint-disable-next-line unicorn/consistent-function-scoping
	const field = (label: string, control: string) =>
		`<div class="field"><label>${label}</label>${control}</div>`;
	// oxlint-disable-next-line unicorn/consistent-function-scoping
	const select = (name: string, on: boolean, yes: string, no: string) =>
		`<select name="${name}"><option value="1" ${on ? "selected" : ""}>${yes}</option><option value="0" ${on ? "" : "selected"}>${no}</option></select>`;

	const images = `<div class="field"><input type="hidden" name="images" data-url data-images-input value="${esc((p.images ?? []).join("\n"))}">
<div class="image-manager" data-image-manager><div class="image-grid" data-image-grid></div>${upload}</div></div>`;

	const variantText = esc(
		JSON.stringify({
			option: T.option,
			radio: T.radio,
			color: T.color,
			value: T.value,
			add: T.add,
			square: T.square,
			avail: TEXT_AVAIL[settings.admin_language]?.[1] ?? "Available colors per value",
		}),
	);
	const variants = `<div id="v-fields"><div id="v-options" data-t="${variantText}"></div>
<button type="button" class="btn" id="v-add">${TEXT_AVAIL[settings.admin_language]?.[0] ?? "+ Add variant"}</button>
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
