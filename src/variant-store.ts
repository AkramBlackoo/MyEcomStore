import { esc } from "./lib";
import type { Product } from "./lib";

/** Storefront option groups. Colors blocked for a chosen value are crossed out. */
export function optionsHtml(product: Product, labels: { size: string; sizeOther: string }): string {
	const v = product.variants_json;
	const sizes = v.values.length ? v.values : product.sizes.map((label) => ({ id: "", label }));
	const groups = [
		{ title: v.optionName === "Size" ? labels.size : v.optionName, field: "size", values: sizes },
		...v.extra.map((o, i) => ({ title: o.name, field: `opt_${i}`, values: o.values })),
	].filter((g) => g.values.length);
	const blocked = (id: string) =>
		(v.unavailable[id] ?? []).map((c) => v.colors.findIndex((x) => x.id === c)).join(",");
	const html = groups
		.map(
			(g) =>
				`<div class="field"><div class="opt-title">${esc(g.title)}</div><div class="size-list">${g.values
					.map(
						(x, i) =>
							`<label class="size-chip"><input type="radio" name="${g.field}" value="${esc(x.label)}" data-off="${blocked(x.id)}" ${i === 0 ? "checked" : ""}><span>${esc(x.label)}</span></label>`,
					)
					.join("")}</div></div>`,
		)
		.join("");
	const other = sizes.length
		? `<div class="field"><label for="f-size-other">${esc(labels.sizeOther)}</label><input id="f-size-other" name="size_custom" maxlength="120"></div>`
		: "";
	return `${html}${other}<script>
document.addEventListener('DOMContentLoaded',function(){
var form=document.getElementById('order-form');
function refresh(){
var off=[];form.querySelectorAll('input[data-off]:checked').forEach(function(r){off=off.concat(r.dataset.off.split(','));});
form.querySelectorAll('input[name="colors"]').forEach(function(c){
var no=off.indexOf(c.value)>=0;c.disabled=no;
c.parentElement.style.opacity=no?'.3':'';c.parentElement.style.textDecoration=no?'line-through':'';c.parentElement.style.filter=no?'grayscale(1)':'';
if(no&&c.checked){c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));}});
}
form.addEventListener('change',function(e){if(e.target.name!=='colors')refresh();});
form.addEventListener('input',function(e){if(e.target.name==='size_custom')refresh();});
form.addEventListener('reset',function(){setTimeout(refresh);});
refresh();
});
</script>`;
}
