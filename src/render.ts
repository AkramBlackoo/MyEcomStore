import {
	defaultDeliveryFee,
	esc,
	isImageUrl,
	money,
	parseDeliveryFees,
	pixelIds,
	safeUrl,
	t,
	WILAYAS,
} from "./lib";
import type { Block, Product } from "./lib";
import { COMMUNES } from "./communes";
import { tr } from "./i18n";

export const CSS = `
:root{--bg:#f6f7fb;--card:#fff;--ink:#141824;--muted:#667085;--line:#e4e7ec;--brand:#2257e8;--brand2:#1740b8;--ok:#0e9f6e;--warn:#d97706;--danger:#dc2626;--radius:12px;--shadow:0 1px 3px rgba(16,24,40,.08),0 1px 2px rgba(16,24,40,.04)}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:15px;line-height:1.5}
a{color:var(--brand);text-decoration:none}a:hover{text-decoration:underline}
img{max-width:100%;height:auto;display:block}
h1,h2,h3,h4{margin:0 0 12px;line-height:1.25}
h1{font-size:26px}h2{font-size:20px}h3{font-size:16px}
p{margin:0 0 12px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--line);background:#fff;color:var(--ink);padding:9px 15px;border-radius:9px;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap}
.btn:hover{background:#f9fafb;text-decoration:none}
.btn-primary{background:var(--brand);border-color:var(--brand);color:#fff}
.btn-primary:hover{background:var(--brand2)}
.btn-danger{color:var(--danger);border-color:#fecaca}
.btn-sm{padding:5px 10px;font-size:13px}
.btn-block{width:100%;padding:13px 16px;font-size:16px}
.field{display:block;margin-bottom:14px}
.field label{display:block;font-weight:600;font-size:13px;margin-bottom:5px;color:#344054}
.field input,.field select,.field textarea{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:9px;background:#fff;color:var(--ink);font:inherit}
.field input:focus,.field select:focus,.field textarea:focus{outline:2px solid #c7d7fe;border-color:var(--brand)}
.field textarea{min-height:100px;resize:vertical}
.field .hint{font-size:12px;color:var(--muted);margin-top:4px}
.field-inline{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media (max-width:640px){.field-inline{grid-template-columns:1fr}}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:20px;margin-bottom:18px}
.card-tight{padding:14px}
.badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:700;background:#eef2ff;color:#3730a3}
.badge-new{background:#fef3c7;color:#92400e}.badge-confirmed{background:#d1fae5;color:#065f46}.badge-shipped{background:#dbeafe;color:#1e40af}.badge-delivered{background:#dcfce7;color:#166534}.badge-canceled{background:#fee2e2;color:#991b1b}
.muted{color:var(--muted)}
.small{font-size:13px}
.table-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{text-align:left;padding:11px 12px;border-bottom:1px solid var(--line);vertical-align:middle}
th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);font-weight:700;background:#fafbfc}
tr:last-child td{border-bottom:none}
.thumb{width:52px;height:52px;object-fit:cover;border-radius:8px;border:1px solid var(--line);background:#f2f4f7}
.actions{display:flex;gap:6px;flex-wrap:wrap}
.alert{padding:12px 14px;border-radius:9px;margin-bottom:16px;font-weight:500}
.alert-error{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}
.alert-ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
.alert-info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
/* Admin shell */
.admin-shell{display:flex;min-height:100vh}
.sidebar{width:230px;flex:0 0 230px;background:#111827;color:#e5e7eb;padding:20px 14px;display:flex;flex-direction:column;gap:4px}
.sidebar .brand{font-size:18px;font-weight:800;color:#fff;padding:6px 10px 18px;border-bottom:1px solid #1f2937;margin-bottom:10px}
.sidebar a{color:#d1d5db;padding:10px 12px;border-radius:8px;font-weight:600;display:block}
.sidebar a:hover{background:#1f2937;color:#fff;text-decoration:none}
.sidebar a.active{background:var(--brand);color:#fff}
.sidebar .spacer{flex:1}
.sidebar .side-foot{padding:12px 10px;border-top:1px solid #1f2937;font-size:12px;color:#9ca3af}
.admin-main{flex:1;min-width:0;padding:26px 30px;max-width:1200px}
.page-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:20px;flex-wrap:wrap}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-bottom:20px}
.stat{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:16px;box-shadow:var(--shadow)}
.stat .num{font-size:28px;font-weight:800}
.stat .lbl{font-size:12px;color:var(--muted);font-weight:600;text-transform:uppercase}
/* Builder */
.block-card{border:1px solid var(--line);border-radius:10px;background:#fafbfc;padding:14px;margin-bottom:12px}
.block-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.block-type{font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--brand)}
.add-bar{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}
.image-grid{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.image-grid img{width:90px;height:90px;object-fit:cover;border-radius:8px;border:1px solid var(--line)}
.image-manager .image-grid{min-height:8px}
.image-card{position:relative;width:96px;height:96px}
.image-card img{width:96px;height:96px;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:#f2f4f7}
.image-del{position:absolute;top:4px;right:4px;width:24px;height:24px;border:none;border-radius:999px;background:rgba(17,24,39,.78);color:#fff;font-size:16px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}
.image-del:hover{background:#dc2626}
/* Upload control */
.upload-ctrl{display:flex;flex-direction:column;gap:7px;width:100%;max-width:460px}
.upload-zone{border:2px dashed var(--line);border-radius:10px;background:#fafbfc;padding:18px 14px;text-align:center;cursor:pointer;transition:border-color .15s,background .15s;position:relative}
.upload-zone.drag,.upload-zone.dragover{border-color:var(--brand);background:#eef4ff}
.upload-icon{font-size:20px;opacity:.65;display:block;margin-bottom:6px}
.btn-upload{background:#fff;border:1px solid var(--line);color:var(--ink);border-radius:8px;padding:10px 16px;font:inherit;font-weight:600;cursor:pointer;width:100%;max-width:300px;transition:box-shadow .15s,border-color .15s}
.btn-upload:hover{box-shadow:0 1px 4px rgba(16,24,40,.08)}
.upload-ctrl .small{display:block;margin-top:5px;text-align:center}
/* Public */
.pub-wrap{width:100%;max-width:480px;margin-inline:auto;box-sizing:border-box;background:#fff;min-height:100vh;display:flex;flex-direction:column}
@media (max-width:640px){
 .pub-wrap{max-width:none;width:100%;margin-inline:0;box-shadow:none;border-radius:0}
 html,body{overflow-x:hidden}
}
.pub-header{padding:14px 18px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);background:#fff;position:sticky;top:0;z-index:10}
.pub-header .store-title{font-weight:800;font-size:17px}
.pub-block{padding:0;margin:0}
.pub-img{width:100%;display:block}
.pub-caption{padding:8px 14px;font-size:13px;color:var(--muted);text-align:center;background:#fafbfc}
.pub-text{padding:22px 20px}
.pub-text h2{font-size:22px;margin-bottom:8px}
.pub-text p{white-space:pre-wrap;margin:0}
.pub-video{padding:18px 14px}
.pub-video video,.pub-video iframe{width:100%;border-radius:10px;aspect-ratio:16/9}
.pub-button{padding:14px 20px;text-align:center}
.pub-button a{display:block;background:var(--brand);color:#fff;padding:14px;border-radius:10px;font-weight:700;font-size:16px}
.pub-order{padding:20px 16px 34px;background:#f8fafc;border-top:1px solid var(--line);flex:1}
.product-hero{padding:18px 16px;background:#fff;border:1px solid var(--line);border-radius:12px;margin-bottom:16px}
.product-hero .price{font-size:24px;font-weight:800;color:var(--brand)}
.product-hero .old{text-decoration:line-through;color:var(--muted);font-size:14px;margin-left:6px}
.product-slides img{width:100%;border-radius:10px;margin-bottom:8px}
.pub-footer{padding:20px;text-align:center;font-size:12px;color:var(--muted)}
.total-box{display:flex;justify-content:space-between;align-items:center;background:#eef2ff;padding:12px 14px;border-radius:10px;font-weight:800;margin:12px 0}
@media (max-width:640px){
 .pub-order{padding:16px 12px 24px;background:#f8fafc}
 .product-hero{padding:16px 14px;border-radius:10px;margin-bottom:14px}
 .product-hero .price{font-size:22px}
 .offer-card{padding:14px 16px;border-radius:10px}
 .color-chip-square,.color-chip{padding:8px 12px;border-radius:10px;font-size:13px}
 .size-chip{padding:8px 12px;border-radius:10px;font-size:13px}
 .field input,.field select,.field textarea{padding:12px 14px;font-size:16px}
 .btn-block{padding:14px 16px;font-size:17px}
 }
.login-wrap{max-width:420px;margin:8vh auto;padding:0 16px}
.code-box{background:#0f172a;color:#e2e8f0;padding:14px;border-radius:9px;font-family:ui-monospace,monospace;font-size:12px;white-space:pre-wrap;overflow-x:auto}
/* Public extras */
.pub-logo{max-height:38px;width:auto;max-width:150px;object-fit:contain}
.variant-note{font-size:12px;color:var(--muted);margin:6px 0 0}
.product-slides .main-img{width:100%;border-radius:10px;margin-bottom:8px}
.pub-wrap>.product-slides{padding:12px 12px 0;background:var(--card)}
.product-slides .thumbs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:8px}
.product-slides .thumbs img{width:54px;height:54px;object-fit:cover;border-radius:7px;border:2px solid transparent;cursor:pointer;flex:0 0 auto}
.product-slides .thumbs img.sel{border-color:var(--brand)}
.contact-fab{position:fixed;bottom:74px;right:16px;z-index:18;background:#25D366;color:#fff!important;border-radius:999px;padding:11px 16px;font-weight:700;font-size:14px;box-shadow:0 6px 20px rgba(16,24,40,.22);text-decoration:none}
html[dir=rtl] .contact-fab{right:auto;left:16px}
.social-links{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin-top:8px}
.theme-dark{--bg:#0b0f17;--card:#141c2b;--ink:#f3f4f6;--muted:#9ca3af;--line:#273244;background:var(--bg);color:var(--ink)}
.theme-dark .pub-header,.theme-dark .product-hero{background:var(--card)}
.theme-dark .pub-order{background:#0e1522}
.theme-dark .pub-caption{background:#0e1522;color:var(--muted)}
.theme-dark .total-box{background:#1e2a44}
.theme-dark .field input,.theme-dark .field select,.theme-dark .field textarea{background:var(--card);color:var(--ink)}
.theme-dark .pub-button a{color:#fff}
/* Options */
.opt-title{font-weight:700;font-size:13px;margin:0 0 10px;color:var(--ink)}
.offer-list{display:grid;gap:8px;margin:8px 0 14px}
.offer-card{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border:2px solid var(--line);border-radius:10px;background:var(--card);cursor:pointer;transition:border-color .15s,background .15s}
.offer-card:has(input:checked){border-color:var(--brand);background:rgba(34,87,232,.06)}
.offer-card input{position:absolute;opacity:0;pointer-events:none}
.offer-card .offer-name{font-weight:700}
.offer-card .offer-price{font-weight:800;color:var(--brand);white-space:nowrap}
.color-list{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 6px}
.color-chip{position:relative;display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border:2px solid var(--line);border-radius:999px;background:var(--card);cursor:pointer;font-weight:600;font-size:14px}
.color-chip:has(input:checked){border-color:var(--brand);background:rgba(34,87,232,.08)}
.color-chip input{position:absolute;opacity:0;pointer-events:none}
.color-swatch{width:20px;height:20px;border-radius:50%;border:1px solid rgba(16,24,40,.2);flex:0 0 auto}
.color-chip .color-swatch{border-radius:5px;width:18px;height:18px}
.color-chip .color-square{display:inline-block;width:44px;height:44px;border-radius:8px;border:2px solid rgba(0,0,0,.12);box-shadow:0 2px 4px rgba(0,0,0,.1);vertical-align:middle}
.color-chip-square{padding:0;border-radius:10px;min-width:56px;min-height:56px;justify-content:center;align-items:center;background:transparent}
.color-chip-square:has(input:checked){border-color:var(--brand);box-shadow:0 0 0 3px var(--brand);background:transparent}
.color-chip-square:has(input:checked)::after{content:"✓";position:absolute;bottom:6px;right:6px;font-size:12px;font-weight:900;color:var(--brand);text-shadow:0 1px 2px rgba(0,0,0,.35)}
.tpl-lf1 .color-chip-square{border-color:#e5e7eb;background:transparent}
.color-hint{font-size:12px;color:var(--muted);margin:4px 0 12px}
.size-list{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px}
.size-chip{position:relative;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border:2px solid var(--line);border-radius:9px;background:var(--card);cursor:pointer;font-weight:600;font-size:14px}
.size-chip:has(input:checked){border-color:var(--brand);background:rgba(34,87,232,.08);color:var(--brand)}
.size-chip input{position:absolute;opacity:0;pointer-events:none}
.free-delivery-badge{display:inline-block;margin-left:8px;padding:4px 10px;border-radius:999px;background:#dcfce7;color:#166534;font-size:13px;font-weight:700;vertical-align:middle}
html[dir=rtl] .free-delivery-badge{margin-left:0;margin-right:8px}
/* Admin option previews */
.color-row{grid-template-columns:1fr 1fr 160px auto}
.color-preview{grid-column:1/-1;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 8px;background:#fafbfc;border-radius:8px;font-size:12px}
.size-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.size-chips .size-chip{padding:5px 10px;font-size:13px;border-radius:999px;cursor:default}
.size-chips .size-chip button{border:none;background:transparent;cursor:pointer;font-size:16px;line-height:1;color:var(--muted);padding:0 0 0 2px}
.size-chips .size-chip button:hover{color:var(--danger)}
/* Templates */
.tpl-lf1{--bg:#f8fafc;--card:#fff;--ink:#1f2937;--muted:#6b7280;--line:#e5e7eb;--brand:#059669;--brand2:#047857;background:#f8fafc;color:#1f2937;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.tpl-lf1 .pub-wrap{background:#fff;max-width:480px;margin-inline:auto;box-shadow:0 4px 24px rgba(0,0,0,.06)}
@media (max-width:640px){.tpl-lf1 .pub-wrap{max-width:none;width:100%;margin-inline:0;box-shadow:none;border-radius:0}}
.tpl-lf1 .pub-header{background:#fff;border-color:#e5e7eb}
.tpl-lf1 .pub-header .store-title{font-weight:700;font-size:18px;color:#1f2937}
.tpl-lf1 .pub-text{background:#e8f0e8;padding:24px 20px;color:#1f2937}
.tpl-lf1 .pub-text h1{font-size:26px;font-weight:800;color:#1f2937;margin-bottom:6px}
.tpl-lf1 .pub-text .price{font-size:24px;font-weight:800;color:#059669}
.tpl-lf1 .pub-text p{color:#4b5563;white-space:pre-wrap;margin-top:12px}
.tpl-lf1 .product-hero{background:#e8f0e8;border:0;border-radius:0;padding:20px}
.tpl-lf1 .product-hero .price{font-size:24px;font-weight:800;color:#059669}
.tpl-lf1 .product-hero .main-img,.tpl-lf1 .product-slides .main-img{border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.08)}
.tpl-lf1 .pub-order{background:#fff;border-top:1px solid #e5e7eb;padding:24px 20px 40px}
.tpl-lf1 .pub-order h2{text-align:center;font-size:22px;font-weight:800;color:#1f2937;margin-bottom:16px}
.tpl-lf1 .opt-title{font-weight:700;font-size:14px;color:#1f2937;margin:0 0 10px;text-transform:uppercase;letter-spacing:.04em}
.tpl-lf1 .offer-card{background:#fff;border:2px solid #e5e7eb;border-radius:12px;padding:14px 16px;transition:border-color .15s,background .15s}
.tpl-lf1 .offer-card:has(input:checked){border-color:#059669;background:#f0fdf4}
.tpl-lf1 .offer-card .offer-name{font-weight:700;font-size:15px;color:#1f2937}
.tpl-lf1 .offer-card .offer-price{font-weight:800;color:#059669;font-size:16px}
.tpl-lf1 .color-chip{border:2px solid #e5e7eb;border-radius:8px;background:#fff;padding:6px 10px;font-size:13px}
.tpl-lf1 .color-chip:has(input:checked){border-color:#059669;background:#f0fdf4}
.tpl-lf1 .color-chip-square{background:#fff;border:2px solid #e5e7eb;min-width:52px;min-height:52px;padding:0;border-radius:8px}
.tpl-lf1 .color-chip-square:has(input:checked){border-color:#059669;box-shadow:0 0 0 3px rgba(5,150,105,.2);background:#fff}
.tpl-lf1 .color-chip-square:has(input:checked)::after{color:#059669}
.tpl-lf1 .color-chip .color-square{display:inline-block;width:40px;height:40px;border-radius:6px;border:2px solid rgba(0,0,0,.1);box-shadow:0 1px 3px rgba(0,0,0,.08);vertical-align:middle}
.tpl-lf1 .size-chip{border:2px solid #e5e7eb;border-radius:8px;background:#fff;padding:8px 14px;font-weight:600;font-size:14px}
.tpl-lf1 .size-chip:has(input:checked){border-color:#059669;background:#059669;color:#fff}
.tpl-lf1 .total-box{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:14px 16px;color:#1f2937}
.tpl-lf1 .btn-primary,.tpl-lf1 .pub-button a{background:#059669;border-color:#059669;color:#fff;border-radius:8px;font-weight:700;padding:12px 20px}
.tpl-lf1 .btn-primary:hover{background:#047857}
.tpl-lf1 .pub-footer{background:#f8fafc;color:#6b7280;padding:20px;text-align:center;font-size:12px}
.tpl-lf1 .pub-caption{background:#f8fafc;color:#6b7280}
.tpl-lf1 .free-delivery-badge{background:#d1fae5;color:#065f46}
.tpl-lf1 .feature-section{background:#1e293b;color:#fff;padding:32px 20px;margin:0}
.tpl-lf1 .feature-section h3{color:#fff;font-size:18px;font-weight:700;margin-bottom:16px;text-align:center}
.tpl-lf1 .feature-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.tpl-lf1 .feature-card{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:16px;text-align:center}
.tpl-lf1 .feature-card .icon{font-size:28px;margin-bottom:8px}
.tpl-lf1 .feature-card .title{font-weight:700;font-size:14px;color:#fff;margin-bottom:4px}
.tpl-lf1 .feature-card .desc{font-size:12px;color:#cbd5e1}
.tpl-lf1 .offer-highlight{background:#fde68a;border:1px solid #fbbf24;border-radius:8px;padding:8px 12px;margin-bottom:8px}
.tpl-lf1 .cta-coral{background:#fca5a5;border-color:#f87171;color:#7f1d1d}
.tpl-lf1 .cta-coral:hover{background:#f87171}
.tpl-lf1 .offer-list{display:grid;gap:8px;margin:8px 0 14px}

.pub-popup{position:fixed;inset:0;z-index:50;background:rgba(16,24,40,.55);display:flex;align-items:center;justify-content:center;padding:20px}
.pub-popup-box{background:var(--card);color:var(--ink);border-radius:14px;padding:22px;max-width:360px;width:100%;box-shadow:0 20px 50px rgba(16,24,40,.25);text-align:center}
.pub-popup-box p{margin:0 0 16px;font-weight:600;line-height:1.6}
.opt-row{display:grid;grid-template-columns:1fr 90px 120px auto;gap:8px;align-items:end}
.color-row{display:grid;grid-template-columns:1fr 60px 110px auto;gap:8px;align-items:end}
.opt-row .field,.color-row .field{margin:0}
@media(max-width:760px){.opt-row,.color-row{grid-template-columns:1fr 1fr}}
@media(max-width:760px){.admin-shell{display:block}.sidebar{width:100%;flex:none;display:flex;flex-direction:row;flex-wrap:wrap;padding:10px;gap:4px}.sidebar .brand{width:100%;padding:4px 6px 10px;margin-bottom:4px}.sidebar a{padding:8px 10px;font-size:13px}.sidebar .spacer,.sidebar .side-foot{display:none}.admin-main{padding:16px}.field-inline{grid-template-columns:1fr}}
`;

export function pixelScript(settings: Record<string, string>): string {
	const ids = pixelIds(settings);
	const fb = ids.length
		? `<script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
${ids.map((id) => `fbq('init','${esc(id)}');`).join("")}fbq('track','PageView');
</script><noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${esc(ids[0])}&ev=PageView&noscript=1" alt=""></noscript>`
		: "";
	const ttId = (settings.tiktok_pixel_id ?? "").trim();
	const tiktok = /^[A-Za-z0-9]{6,40}$/.test(ttId)
		? `<script>
!function(w,d,t){w.TiktokAnalyticsObject=t;var q=w[t]=w[t]||[];q.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],q.setAndDefer=function(t,e){t[e]=function(){q.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<q.methods.length;i++)q.setAndDefer(q,q.methods[i]);q.instance=function(t){for(var e=q._i[t]||[],n=0;n<q.methods.length;n++)q.setAndDefer(e,q.methods[n]);return e},q.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";q._i=q._i||{},q._i[e]=[],q._i[e]._u=r,q._t=q._t||{},q._t[e]=+new Date,q._o=q._o||{},q._o[e]=n||{};var s=document.createElement("script");s.type="text/javascript",s.async=!0,s.src=r+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(s,a)};q.load('${esc(ttId)}');q.page();}(window,document,'ttq');
</script>`
		: "";
	return fb + tiktok;
}

export function publicLayout(
	title: string,
	body: string,
	settings: Record<string, string>,
	seoDescription = "",
	viewContent?: { id: string | number; name: string; price: number },
	template: "lf1" | "" = "",
): string {
	const dir = settings.store_dir === "rtl" ? "rtl" : "ltr";
	const lang = settings.store_language || (dir === "rtl" ? "ar" : "en");
	const name = settings.store_name || "My Store";
	const description = seoDescription || name;
	const themeClass = template ? ` tpl-${template}` : settings.theme === "dark" ? " theme-dark" : "";
	const accent =
		!template && /^#[0-9a-fA-F]{6}$/.test((settings.accent_color ?? "").trim())
			? ` style="--brand:${esc(settings.accent_color.trim())}"`
			: "";
	const logo = safeUrl(settings.logo_url ?? "")
		? `<img class="pub-logo" src="${esc(settings.logo_url.trim())}" alt="${esc(name)}">`
		: `<span class="store-title">${esc(name)}</span>`;
	const contactUrl = safeUrl(settings.contact_url ?? "");
	const contact = contactUrl
		? `<a class="contact-fab" href="${esc(contactUrl)}" target="_blank" rel="noopener">${esc(settings.contact_label || t(settings, "contact"))}</a>`
		: "";
	const social = (settings.social_links ?? "")
		.split(/\n+/)
		.map((line) => {
			const [label, url] = line.split("=");
			const safe = safeUrl(url ?? "");
			return safe
				? `<a href="${esc(safe)}" target="_blank" rel="noopener">${esc(label || tr(settings, "Link"))}</a>`
				: "";
		})
		.filter(Boolean)
		.join("");
	const currency = settings.currency || "DZD";
	const viewScript = viewContent
		? `<script>
(function(){var d={content_ids:['${esc(String(viewContent.id))}'],content_name:${JSON.stringify(viewContent.name).replaceAll("<", String.raw`\u003c`)},content_type:'product',value:${Number(viewContent.price)},currency:${JSON.stringify(currency)}};
if(typeof fbq==='function'){fbq('track','ViewContent',d);}
if(typeof ttq==='object'){ttq.track('ViewContent',{content_id:'${esc(String(viewContent.id))}',content_type:'product',value:${Number(viewContent.price)},currency:${JSON.stringify(currency)}});}})();
</script>`
		: "";
	return `<!doctype html><html lang="${esc(lang)}" dir="${dir}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — ${esc(name)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<style>${CSS}</style>${pixelScript(settings)}${viewScript}
</head><body class="${themeClass}"><div class="pub-wrap"${accent}>
<header class="pub-header"><a href="/" style="color:inherit;display:flex;align-items:center">${logo}</a><a href="/admin" class="small muted">${esc(t(settings, "admin"))}</a></header>
${body}
<footer class="pub-footer">${esc(settings.footer_text || name)}${social ? `<div class="social-links">${social}</div>` : ""}</footer>
</div>${contact}</body></html>`;
}

export function adminLayout(
	title: string,
	body: string,
	active: string,
	settings: Record<string, string>,
): string {
	const lang =
		settings.admin_language === "ar" ? "ar" : settings.admin_language === "fr" ? "fr" : "en";
	const dir = lang === "ar" ? "rtl" : "ltr";
	const labels = {
		overview: tr(settings, "Overview"),
		products: tr(settings, "Products"),
		pages: tr(settings, "Pages"),
		orders: tr(settings, "Orders"),
		settings: tr(settings, "Settings"),
		viewStore: tr(settings, "View store ↗"),
		logout: tr(settings, "Log out"),
		private: tr(settings, "Private dashboard"),
		language: tr(settings, "Language"),
	};
	const nav = [
		["/admin", labels.overview, "overview"],
		["/admin/products", labels.products, "products"],
		["/admin/pages", labels.pages, "pages"],
		["/admin/orders", labels.orders, "orders"],
		["/admin/settings", labels.settings, "settings"],
	];
	return `<!doctype html><html lang="${esc(lang)}" dir="${dir}" translate="no"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — ${esc(settings.store_name || tr(settings, "My Store"))} ${esc(tr(settings, "Admin"))}</title>
<style>${CSS}</style>
</head><body><div class="admin-shell">
<aside class="sidebar"><div class="brand">${esc(settings.store_name || "My Store")}</div>
<div class="side-lang" style="padding:8px 14px;border-bottom:1px solid var(--line);margin-bottom:10px">
<div style="font-size:12px;color:#94a3b8;margin-bottom:6px;font-weight:600">${esc(labels.language)}</div>
<form id="lang-form" method="post" action="/admin/lang" style="margin:0;display:flex;align-items:center;gap:6px">
<input type="hidden" name="return" value="">
<select name="lang" style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:#fff;color:var(--ink);font:inherit" onchange="var f=document.getElementById('lang-form');if(f){var r=f.querySelector('[name=return]');if(r)r.value=location.pathname+location.search;f.submit();}">
<option value="en" ${lang === "en" ? "selected" : ""}>${esc(tr(settings, "English"))}</option>
<option value="fr" ${lang === "fr" ? "selected" : ""}>${esc(tr(settings, "Français"))}</option>
<option value="ar" ${lang === "ar" ? "selected" : ""}>${esc(tr(settings, "العربية"))}</option>
</select>
</form>
</div>
${nav.map(([href, label, key]) => `<a href="${href}" class="${active === key ? "active" : ""}">${label}</a>`).join("")}
<div class="spacer"></div>
<a href="/" target="_blank">${esc(labels.viewStore)}</a>
<form method="post" action="/admin/logout" style="margin:0"><button class="btn btn-sm" style="width:100%;margin-top:6px;background:#1f2937;color:#e5e7eb;border-color:#374151">${esc(labels.logout)}</button></form>
<div class="side-foot">${esc(labels.private)}</div></aside>
<main class="admin-main">${body}</main>
</div></body></html>`;
}

function safeJson(obj: unknown): string {
	return JSON.stringify(obj).replaceAll("<", String.raw`\u003c`);
}

function galleryHtml(product: Product, idPrefix = "p"): string {
	if (!product.images.length) {
		return "";
	}
	return `<div class="product-slides" id="${idPrefix}-slides">
${
	product.images.length > 1
		? `<img class="main-img" id="${idPrefix}-main" src="${esc(product.images[0])}" alt="${esc(product.name)}" loading="lazy"><div class="thumbs">${product.images
				.map(
					(u, i) =>
						`<img src="${esc(u)}" data-src="${esc(u)}" alt="${esc(product.name)}" class="${i === 0 ? "sel" : ""}" loading="lazy">`,
				)
				.join("")}</div>`
		: `<img class="main-img" src="${esc(product.images[0])}" alt="${esc(product.name)}" loading="lazy">`
}
</div>`;
}

export function orderSectionHtml(
	product: Product,
	settings: Record<string, string>,
	pageId: number | null,
	heading = t(settings, "orderNow"),
	showVariants = true,
	showHero = true,
): string {
	const freeDelivery = product.free_delivery === 1;
	const delivery = freeDelivery ? 0 : defaultDeliveryFee(settings);
	const fees = freeDelivery ? {} : parseDeliveryFees(settings);
	const currency = settings.currency || "DZD";
	const L = {
		variant: t(settings, "variant"),
		quantity: t(settings, "quantity"),
		wilaya: t(settings, "wilaya"),
		chooseWilaya: t(settings, "chooseWilaya"),
		fullName: t(settings, "fullName"),
		fullNamePlaceholder: t(settings, "fullNamePlaceholder"),
		phone: t(settings, "phone"),
		phonePlaceholder: t(settings, "phonePlaceholder"),
		address: t(settings, "address"),
		addressPlaceholder: t(settings, "addressPlaceholder"),
		notes: t(settings, "notes"),
		notesPlaceholder: t(settings, "notesPlaceholder"),
		total: t(settings, "total"),
		cod: t(settings, "cod"),
		sending: t(settings, "sending"),
		confirmOrder: t(settings, "confirmOrder"),
		offer: t(settings, "offer"),
		colors: t(settings, "colors"),
		size: t(settings, "size"),
		sizeOther: t(settings, "sizeOther"),
		colorLimit: t(settings, "colorLimit"),
		ok: t(settings, "ok"),
		orderReceived: t(settings, "orderReceived"),
		contactSoon: t(settings, "contactSoon"),
		commune: settings.store_language === "ar" ? "البلدية" : "Commune",
		chooseCommune:
			settings.store_language === "ar"
				? "اختر البلدية"
				: settings.store_language === "fr"
					? "Choisir la commune"
					: "Choose commune",
		website: tr(settings, "Website"),
		couldNotOrder: tr(settings, "Could not place order. Please try again."),
		networkError: tr(settings, "Network error. Please try again."),
	};
	const hasOffers = product.offers.length > 0;
	const offers = hasOffers ? product.offers : [{ label: "", quantity: 1, price: product.price }];
	const minPrice = Math.min(...offers.map((o) => o.price));
	const legacyVariants =
		showVariants && !hasOffers && product.variants.length
			? product.variants
			: showVariants && !hasOffers
				? product.sizes
				: [];
	const variantNote = product.variant_note
		? `<div class="variant-note">${esc(product.variant_note)}</div>`
		: "";
	const offerHtml = hasOffers
		? `<div class="field"><div class="opt-title">${esc(L.offer)}</div><div class="offer-list">${offers
				.map(
					(
						o,
						i,
					) => `<label class="offer-card"><input type="radio" name="offer_index" value="${i}" ${i === 0 ? "checked" : ""}>
<span class="offer-name">${esc(o.label || `${o.quantity} × ${money(o.price, currency)}`)}</span></label>`,
				)
				.join("")}</div></div>`
		: `<input type="hidden" name="offer_index" value="">`;
	const legacyVariantHtml = legacyVariants.length
		? `<div class="field"><label for="f-variant">${esc(L.variant)}</label><select id="f-variant" name="variant">${legacyVariants.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("")}</select></div>`
		: `<input type="hidden" name="variant" value="">`;
	const colorsHtml =
		showVariants && product.colors.length
			? `<div class="field"><div class="opt-title">${esc(L.colors)}</div><div class="color-list">${product.colors
					.map((c, i) => {
						const isSquare = Boolean(c.hex);
						const label = c.label || c.data_label || c.hex;
						const content = isSquare
							? `<span style="display:inline-block;width:46px;height:46px;border-radius:8px;border:2px solid rgba(255,255,255,.9);box-shadow:0 3px 8px rgba(0,0,0,.2),inset 0 1px 2px rgba(255,255,255,.4);background:${esc(c.hex)};vertical-align:middle" title="${esc(label)}" aria-label="${esc(label)}"></span>`
							: `${c.hex ? `<span class="color-swatch" style="background:${esc(c.hex)}"></span>` : ""}<span>${esc(label)}</span>`;
						return `<label class="color-chip${isSquare ? " color-chip-square" : ""}"><input type="checkbox" name="colors" value="${i}">${content}</label>`;
					})
					.join("")}</div><div class="color-hint" id="f-color-hint"></div></div>`
			: "";
	const sizesHtml =
		showVariants && product.sizes.length
			? `${
					product.sizes.length
						? `<div class="field"><div class="opt-title">${esc(product.variants_json.optionName !== "Size" ? product.variants_json.optionName : L.size)}</div><div class="size-list">${product.sizes
								.map(
									(s, i) =>
										`<label class="size-chip"><input type="radio" name="size" value="${esc(s)}" ${i === 0 ? "checked" : ""}><span>${esc(s)}</span></label>`,
								)
								.join("")}</div></div>`
						: ""
				}
<div class="field"><label for="f-size-other">${esc(L.sizeOther)}</label><input id="f-size-other" name="size_custom" maxlength="120" placeholder="${esc(L.sizeOther)}"></div>`
			: "";
	const qtyHtml = hasOffers
		? `<input type="hidden" id="f-qty" name="quantity" value="${offers[0].quantity}">`
		: `<div class="field"><label for="f-qty">${esc(L.quantity)}</label><input id="f-qty" type="number" name="quantity" value="1" min="1" max="20" required></div>`;
	const popupHtml = colorsHtml
		? `<div id="color-popup" class="pub-popup" style="display:none"><div class="pub-popup-box"><p id="color-popup-text"></p><button type="button" class="btn btn-primary" id="color-popup-ok">${esc(L.ok)}</button></div></div>`
		: "";
	const images = galleryHtml(product);
	const compare =
		product.compare_price > minPrice
			? `<span class="old">${esc(money(product.compare_price, currency))}</span>`
			: "";
	const freeBadge = freeDelivery
		? `<span class="free-delivery-badge">${esc(t(settings, "freeDelivery"))}</span>`
		: "";
	const heroHtml = showHero
		? `<div class="product-hero">
<h3 style="margin-top:0">${esc(product.name)}</h3>
${images}
<div class="price"><span data-price-main>${esc(money(minPrice, currency))}</span>${compare}${freeBadge}</div>
</div>`
		: "";
	return `<section class="pub-order" id="order" data-product-id="${product.id}">
<h2 style="text-align:center;margin-bottom:14px">${esc(heading)}</h2>
${heroHtml}
<div id="order-error" class="alert alert-error" style="display:none"></div>
<div id="order-success" class="alert alert-ok" style="display:none"></div>
<form id="order-form" method="post" action="/api/order">
<input type="hidden" name="product_id" value="${product.id}">
<input type="hidden" name="page_id" value="${pageId ?? ""}">
<input type="hidden" name="started_at" value="${Date.now()}">
<div style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)" aria-hidden="true"><label>${esc(L.website)}<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
${offerHtml}${legacyVariantHtml}${sizesHtml}${colorsHtml}${variantNote}
<div class="field"><label for="f-name">${esc(L.fullName)}</label><input id="f-name" type="text" name="customer_name" required maxlength="120" placeholder="${esc(L.fullNamePlaceholder)}"></div>
<div class="field"><label for="f-phone">${esc(L.phone)}</label><input id="f-phone" type="tel" name="phone" required maxlength="30" placeholder="${esc(L.phonePlaceholder)}"></div>
<div class="field-inline">
<div class="field"><label for="f-wilaya">${esc(L.wilaya)}</label><select id="f-wilaya" name="wilaya" required><option value="">${esc(L.chooseWilaya)}</option>${WILAYAS.map((w) => `<option value="${esc(w)}">${esc(w)}</option>`).join("")}</select></div>
<div class="field"><label for="f-commune">${esc(L.commune)}</label><select id="f-commune" name="commune" required><option value="">${esc(L.chooseCommune)}</option></select></div>
</div>
${qtyHtml}
<div class="field"><label for="f-notes">${esc(L.notes)}</label><textarea id="f-notes" name="notes" maxlength="500" style="min-height:70px" placeholder="${esc(L.notesPlaceholder)}"></textarea></div>
<div class="total-box"><span>${esc(L.total)}</span><span id="f-total">${esc(money(minPrice + delivery, currency))}</span></div>
<button class="btn btn-primary btn-block" id="order-submit" type="submit">${esc(L.confirmOrder)}</button>
<p class="small muted" style="text-align:center;margin:10px 0 0">${esc(L.cod)}</p>
</form>${popupHtml}
<script>
(function(){
const form=document.getElementById('order-form');
const offers=${safeJson(offers)};const hasOffers=${hasOffers ? "true" : "false"};
const unit=${Number(product.price)};const def=${Number(delivery)};const fees=${safeJson(fees)};
const currency=${safeJson(currency)};const L=${safeJson(L)};
const qty=document.getElementById('f-qty');const wilaya=document.getElementById('f-wilaya');const commune=document.getElementById('f-commune');const total=document.getElementById('f-total');
const communes=${safeJson(COMMUNES)};
const wilayas=${safeJson(WILAYAS)};
const priceMains=Array.prototype.slice.call(document.querySelectorAll('[data-price-main]'));
const colorBoxes=Array.prototype.slice.call(form.querySelectorAll('input[name="colors"]'));
const colorHint=document.getElementById('f-color-hint');
const popup=document.getElementById('color-popup');
function currentOffer(){if(!hasOffers)return null;var r=form.querySelector('input[name="offer_index"]:checked');return offers[Number(r?r.value:0)]||offers[0];}
function maxColors(){var o=currentOffer();return o?o.quantity:Math.max(1,Number(qty.value||1));}
function showPopup(n){if(!popup)return;document.getElementById('color-popup-text').textContent=L.colorLimit.replaceAll('{n}',String(n));popup.style.display='flex';}
if(popup){document.getElementById('color-popup-ok').addEventListener('click',function(){popup.style.display='none';});}
function enforceColors(){var limit=maxColors();var checked=colorBoxes.filter(function(c){return c.checked;});
if(checked.length>limit){checked.slice(limit).forEach(function(c){c.checked=false;});showPopup(limit);}}
function upd(){
var o=currentOffer();var pieces=hasOffers?(o?o.quantity:1):Number(qty.value||1);
var base=hasOffers?(o?o.price:0):pieces*unit;
if(hasOffers&&qty)qty.value=pieces;
var k=(wilaya.value||'').trim().toLowerCase();var fee=(k in fees)?fees[k]:def;
var productPrice=hasOffers?base:(pieces*unit);
priceMains.forEach(function(el){el.textContent=productPrice.toLocaleString('fr-DZ')+' '+currency;});
total.textContent=(base+fee).toLocaleString('fr-DZ')+' '+currency;
enforceColors();
if(colorHint)colorHint.textContent=colorBoxes.filter(function(c){return c.checked;}).length+' / '+maxColors();
}
if(qty)qty.addEventListener('input',upd);
var sizeOther=document.getElementById('f-size-other');
var sizeRadios=Array.prototype.slice.call(form.querySelectorAll('input[name="size"]'));
if(sizeOther){sizeOther.addEventListener('input',function(){if(sizeOther.value.trim())sizeRadios.forEach(function(r){r.checked=false;});});}
sizeRadios.forEach(function(r){r.addEventListener('change',function(){if(sizeOther)sizeOther.value='';});});
wilaya.addEventListener('change',upd);

function fillCommunes2(){
 if(!commune||!wilaya)return;
 var idx=wilayas.indexOf(wilaya.value);
 var code=idx+1;
 commune.innerHTML='';commune.add(new Option(L.chooseCommune,''));
 (communes[code]||[]).forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=c;commune.appendChild(o);});
}
wilaya.addEventListener('change',fillCommunes2);
fillCommunes2();
form.querySelectorAll('input[name="offer_index"]').forEach(function(r){r.addEventListener('change',function(){
var limit=maxColors();var checked=colorBoxes.filter(function(c){return c.checked;});
if(checked.length>limit){checked.slice(limit).forEach(function(c){c.checked=false;});showPopup(limit);}
upd();});});
colorBoxes.forEach(function(cb){cb.addEventListener('change',function(){
var limit=maxColors();if(colorBoxes.filter(function(c){return c.checked;}).length>limit){cb.checked=false;showPopup(limit);}
upd();});});
document.querySelectorAll('.product-slides .thumbs img').forEach(function(im){im.addEventListener('click',function(){var box=im.closest('.product-slides');var main=box&&box.querySelector('.main-img');if(main)main.src=im.dataset.src;if(box)box.querySelectorAll('.thumbs img').forEach(function(x){x.classList.remove('sel')});im.classList.add('sel');});});
upd();
form.addEventListener('submit',async function(e){
e.preventDefault();
const err=document.getElementById('order-error');const ok=document.getElementById('order-success');const btn=document.getElementById('order-submit');
err.style.display='none';ok.style.display='none';btn.disabled=true;btn.textContent=L.sending;
const eventID=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('ev_'+Date.now()+'_'+Math.random().toString(16).slice(2));
const fd=new FormData(form);fd.set('event_id',eventID);
try{
const r=await fetch('/api/order',{method:'POST',body:fd});
const d=await r.json();
if(!r.ok||!d.ok){err.textContent=d.error||L.couldNotOrder;err.style.display='block';}
else{
ok.textContent='';const strong=document.createElement('strong');strong.textContent=d.order_code+' — '+L.orderReceived;ok.appendChild(strong);ok.appendChild(document.createElement('br'));ok.appendChild(document.createTextNode(L.contactSoon));ok.style.display='block';form.reset();upd();
if(typeof fbq==='function'){fbq('track','Purchase',{value:Number(d.value||0),currency:currency,content_ids:[String(d.product_id)],content_name:d.product_name},{eventID:eventID});}
if(typeof ttq==='object'){ttq.track('Purchase',{content_id:String(d.product_id),content_type:'product',value:Number(d.value||0),currency:currency,order_id:d.order_code},{event_id:eventID});}
}
}catch(x){err.textContent=L.networkError;err.style.display='block';}
finally{btn.disabled=false;btn.textContent=L.confirmOrder;}
});
})();
</script>`;
}

export function renderBlocks(
	blocks: Array<Block>,
	product: Product | null,
	settings: Record<string, string>,
	pageId: number,
): string {
	return blocks
		.map((b) => {
			if (b.type === "image") {
				const url = isImageUrl(b.url) ? b.url : "";
				if (!url) {
					return "";
				}
				const link = /^https?:\/\//i.test(b.caption || "") ? b.caption : "";
				const img = `<img class="pub-img" src="${esc(url)}" alt="${esc(tr(settings, "Image"))}" loading="lazy">`;
				return `<div class="pub-block">${link ? `<a href="${esc(link)}">${img}</a>` : img}${!link && b.caption ? `<div class="pub-caption">${esc(b.caption)}</div>` : ""}</div>`;
			}
			if (b.type === "text") {
				return `<div class="pub-block pub-text">${b.heading ? `<h2>${esc(b.heading)}</h2>` : ""}${b.body ? `<p>${esc(b.body)}</p>` : ""}</div>`;
			}
			if (b.type === "video") {
				const url = /^https?:\/\//i.test(b.url || "") ? b.url : "";
				if (!url) {
					return "";
				}
				const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
				const media = yt
					? `<iframe src="https://www.youtube.com/embed/${esc(yt[1])}" title="${esc(tr(settings, "Video"))}" allowfullscreen loading="lazy"></iframe>`
					: /\.(mp4|webm|ogg)$/i.test(url)
						? `<video src="${esc(url)}" controls playsinline preload="metadata"></video>`
						: `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(tr(settings, "Watch video ↗"))}</a>`;
				return `<div class="pub-block pub-video">${media}</div>`;
			}
			if (b.type === "button") {
				const url = /^https?:\/\//i.test(b.url || "")
					? b.url
					: b.url?.startsWith("/")
						? b.url
						: "#order";
				return `<div class="pub-block pub-button"><a href="${esc(url)}">${esc(b.label || t(settings, "orderNow"))}</a></div>`;
			}
			if (b.type === "order" && product) {
				return orderSectionHtml(
					product,
					settings,
					pageId,
					b.heading || t(settings, "orderNow"),
					b.showVariants !== false,
				);
			}
			return "";
		})
		.join("");
}

export function productPageHtml(
	product: Product,
	settings: Record<string, string>,
	pageId: number | null,
): string {
	const currency = settings.currency || "DZD";
	const offers = product.offers.length
		? product.offers
		: [{ label: "", quantity: 1, price: product.price }];
	const minPrice = Math.min(...offers.map((o) => o.price));
	const compare =
		product.compare_price > minPrice
			? `<span class="old">${esc(money(product.compare_price, currency))}</span>`
			: "";
	const freeBadge =
		product.free_delivery === 1
			? `<span class="free-delivery-badge">${esc(t(settings, "freeDelivery"))}</span>`
			: "";
	return `${galleryHtml(product, "pg")}
<div class="pub-text" style="padding-top:16px">
<h1>${esc(product.name)}</h1>
<div class="price" style="font-size:24px;font-weight:800;color:var(--brand)"><span data-price-main>${esc(money(minPrice, currency))}</span>${compare}${freeBadge}</div>
${product.description ? `<p style="margin-top:14px;white-space:pre-wrap">${esc(product.description)}</p>` : ""}
</div>${orderSectionHtml(product, settings, pageId, t(settings, "orderNow"), true, false)}`;
}
