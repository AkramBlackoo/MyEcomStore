import { esc, formValue, normalizeColors, normalizeOffers, normalizeVariants } from "./lib";
import type { Product } from "./lib";

type ColorValue = { id: string; name: string; data: string; hex: string };
type VariantState = {
	enabled: boolean;
	optionName: string;
	values: Array<{ id: string; label: string }>;
	colors: Array<ColorValue>;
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

function offerRow(label: string, quantity: number, price: number): string {
	return `<div class="pf-offer">
<label>Text the buyer sees<input name="offer_label" value="${esc(label)}" placeholder="عرض 2 قطع"></label>
<label>Pieces<input name="offer_qty" type="number" min="1" max="50" value="${quantity}" required></label>
<label>Total price<input name="offer_price" type="number" min="0" value="${price}" required></label>
<button type="button" class="btn btn-sm btn-danger" data-offer-remove>Remove</button></div>`;
}

function section(title: string, body: string, open = false, extra = ""): string {
	return `<details class="card pf-section" ${open ? "open" : ""}><summary><span>${title}</span>${extra}</summary><div class="pf-body">${body}</div></details>`;
}

const STYLE = `<style>
.pf-section{padding:0}.pf-section summary{display:flex;align-items:center;gap:14px;padding:18px 20px;cursor:pointer;font-weight:700;list-style:none}
.pf-section summary::before{content:"▸"}.pf-section[open] summary::before{content:"▾"}.pf-body{padding:0 20px 20px}
.pf-switch{margin-inline-start:auto;width:20px;height:20px}
.pf-option{border:1px solid var(--line);border-radius:10px;padding:14px;margin-bottom:12px}
.pf-chips{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin-bottom:8px}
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
var $=function(id){return document.getElementById(id);}
function chip(text,hex,list,i){
var el=document.createElement('span');el.className='pf-chip';
if(hex){var s=document.createElement('span');s.style.cssText='width:18px;height:18px;border-radius:4px;border:1px solid #999;background:'+hex;el.appendChild(s);}
el.appendChild(document.createTextNode(text));
var x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label','Remove '+text);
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
<div class="image-manager" data-image-manager><div class="image-grid" data-image-grid></div>${uploadButton}</div></div>`;

	const variants = `<div id="v-fields">
<div class="pf-option">${field("Option", `<input id="v-name" value="${esc(state.optionName)}" placeholder="اختر المقاس الذي يناسبك">`)}
${field("Type", `<select disabled><option>Radio buttons</option></select>`)}
<div class="field"><label>Value</label><div class="pf-chips" id="v-values"></div>
<div class="pf-add"><input id="v-size" placeholder="L ( 60 - 70 kg ), then press Enter"><button type="button" class="btn" id="v-size-add">Add</button></div></div>
<button type="button" class="btn btn-sm btn-danger" id="v-clear-sizes">🗑 Delete option</button></div>
<div class="pf-option">${field("Option", `<input value="Colors" disabled>`)}
<div class="field"><label>Value</label><div class="pf-chips" id="v-colors"></div>
<div class="pf-add"><input id="v-color" placeholder="Color name, then press Enter"><input id="v-hex" type="color" value="#000000" aria-label="Color" style="width:56px;height:42px;padding:2px"><button type="button" class="btn" id="v-color-add">Add</button></div>
<label><input type="checkbox" id="v-square" checked style="width:auto"> Show as a color square</label></div>
<button type="button" class="btn btn-sm btn-danger" id="v-clear-colors">🗑 Delete option</button></div>
${field("Note under the options", `<input name="variant_note" value="${esc(p.variant_note ?? "")}">`)}
</div>`;

	const offers = `<div id="offers">${(p.offers ?? []).map((o) => offerRow(o.label, o.quantity, o.price)).join("")}</div>
<button type="button" class="btn" id="offer-add">+ Add offer</button>`;

	const advanced = `${field("Compare-at price", `<input name="compare_price" type="number" min="0" value="${esc(p.compare_price ?? 0)}">`)}
${field("Status", select("active", p.active !== 0, "Active", "Hidden"))}
${field("Free delivery", select("free_delivery", Boolean(p.free_delivery), "Yes", "No"))}`;

	return `${STYLE}<div class="page-head"><h1>${p.id ? "Edit product" : "New product"}</h1><a class="btn" href="/admin/products">Back to products</a></div>
<form method="post" action="${esc(url)}">
<div class="card">
${field("Title", `<input name="name" value="${esc(p.name ?? "")}" required maxlength="200">`)}
${field("URL: /product/", `<input name="slug" value="${esc(p.slug ?? "")}" placeholder="auto from title">`)}
${field(`Base price (${currency})`, `<input name="price" type="number" min="0" value="${esc(p.price ?? 0)}" required>`)}
${field("Description", `<textarea name="description">${esc(p.description ?? "")}</textarea>`)}
</div>
${section("Images", images, true)}
${section("Variants", variants, false, `<input type="checkbox" id="v-on" class="pf-switch" aria-label="Enable variants" ${state.enabled ? "checked" : ""}>`).replace("<details ", '<details id="v-section" ')}
${section("Offers", offers)}
${section("Advanced options", advanced)}
<input type="hidden" name="variants_json" id="v-json" value="${esc(JSON.stringify(state))}">
<button class="btn btn-primary btn-block" type="submit">Save product</button>
</form>
<template id="tpl-offer">${offerRow("", 1, 0)}</template>
${SCRIPT}`;
}
