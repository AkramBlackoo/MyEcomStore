export type SiteLang = "en" | "fr" | "ar";

export function siteLang(settings: Record<string, string>): SiteLang {
	return settings.store_language === "ar" ? "ar" : settings.store_language === "fr" ? "fr" : "en";
}

const FR: Record<string, string> = {
	// Public storefront
	Commune: "Commune",
	"Choose commune": "Choisir la commune",
	Website: "Site web",
	"Could not place order. Please try again.":
		"Impossible de passer la commande. Veuillez réessayer.",
	"Network error. Please try again.": "Erreur réseau. Veuillez réessayer.",
	Link: "Lien",
	Image: "Image",
	Video: "Vidéo",
	"Watch video ↗": "Voir la vidéo ↗",
	"View landing page →": "Voir la page →",
	"Order now →": "Commander →",
	"Landing pages": "Pages de vente",
	Products: "Produits",
	'Your store is online! Open the <a href="/admin">admin dashboard</a> to set your password, create a product and build your first landing page.':
		'Votre boutique est en ligne ! Ouvrez le <a href="/admin">tableau de bord</a> pour définir votre mot de passe, créer un produit et construire votre première page de vente.',
	"Page not found": "Page introuvable",
	"Product not found": "Produit introuvable",
	"Not found": "Introuvable",
	"Selected color is not available in this size":
		"La couleur sélectionnée n'est pas disponible dans cette taille",
	"Invalid size": "Taille invalide",

	// Admin sidebar & auth
	Overview: "Aperçu",
	Pages: "Pages",
	Orders: "Commandes",
	Settings: "Paramètres",
	"View store ↗": "Voir la boutique ↗",
	"Log out": "Déconnexion",
	"Private dashboard": "Tableau de bord privé",
	Language: "Langue",
	Password: "Mot de passe",
	"Set password": "Définir le mot de passe",
	"Sign in": "Se connecter",
	"First time here? Choose a password (at least 8 characters) to unlock your private dashboard. You will use it every time you open /admin.":
		"Première visite ? Choisissez un mot de passe (au moins 8 caractères) pour accéder à votre tableau de bord privé. Vous l'utiliserez à chaque ouverture de /admin.",
	"Private dashboard for managing your products, landing pages and orders.":
		"Tableau de bord privé pour gérer vos produits, pages de vente et commandes.",

	// Admin block editor
	Remove: "Supprimer",
	"Upload image": "Téléverser une image",
	"Upload images": "Téléverser des images",
	"Select one or several photos from your PC or phone · JPG, PNG, WebP":
		"Choisissez une ou plusieurs photos depuis votre PC ou téléphone · JPG, PNG, WebP",
	"Choose a photo from your PC or phone · JPG, PNG, WebP":
		"Choisissez une photo depuis votre PC ou téléphone · JPG, PNG, WebP",
	"Image (upload from your device or paste a URL)":
		"Image (téléverser depuis votre appareil ou coller une URL)",
	"https://... or /img/...": "https://... ou /img/...",
	"Caption or link (optional)": "Légende ou lien (facultatif)",
	"Text under image, or https:// link to make image clickable":
		"Texte sous l'image, ou lien https:// pour rendre l'image cliquable",
	"Caption text, or https:// link": "Texte de légende, ou lien https://",
	"Heading (optional)": "Titre (facultatif)",
	Text: "Texte",
	"YouTube link or direct MP4 URL": "Lien YouTube ou URL MP4 directe",
	"https://youtube.com/watch?v=...": "https://youtube.com/watch?v=...",
	"Button text": "Texte du bouton",
	"Order now": "Commander",
	"Button link": "Lien du bouton",
	"#order or https://...": "#order ou https://...",
	"Order form heading": "Titre du formulaire de commande",
	"Show product variants (size / color)": "Afficher les variantes du produit (taille / couleur)",
	"Show product variants": "Afficher les variantes",
	'This block shows the linked product and the cash-on-delivery order form. Seed "order" at the end of your landing page.':
		"Ce bloc affiche le produit lié et le formulaire de commande avec paiement à la livraison. Placez « order » à la fin de votre page.",
	"+ Image": "+ Image",
	"+ Text": "+ Texte",
	"+ Video": "+ Vidéo",
	"+ Button": "+ Bouton",
	"+ Order form": "+ Formulaire de commande",

	// Admin product form
	"Text buyer sees": "Texte vu par l'acheteur",
	"e.g. 1 قطعة / عرض 2 قطع": "ex. 1 pièce / offre 2 pièces",
	"e.g. عرض 2 قطع": "ex. offre 2 pièces",
	"Pieces (qty)": "Pièces (quantité)",
	"← Back to products": "← Retour aux produits",
	"Product title *": "Titre du produit *",
	"URL slug": "Slug d'URL",
	"Used in /product/your-slug": "Utilisé dans /product/votre-slug",
	"auto-from-title": "généré depuis le titre",
	"Compare-at price (optional)": "Prix barré (facultatif)",
	Status: "Statut",
	"Active (visible)": "Actif (visible)",
	Hidden: "Masqué",
	"Free delivery for this product?": "Livraison gratuite pour ce produit ?",
	"No — use wilaya delivery fees": "Non — utiliser les tarifs par wilaya",
	"Yes — free delivery (0 DZD)": "Oui — livraison gratuite (0 DZD)",
	"When enabled, shipping is free for every wilaya.":
		"Si activé, la livraison est gratuite pour toutes les wilayas.",
	"Page design template": "Modèle de page",
	"Premium Drop — sage green hero, slate features, coral CTA":
		"Premium Drop — en-tête vert sauge, fonctionnalités ardoise, bouton corail",
	"Choose the look for this product page. Content stays the same.":
		"Choisissez l'apparence de cette page produit. Le contenu reste identique.",
	"Description / offer explanation": "Description / explication des offres",
	"Write anything in Arabic or French, e.g. what is included in each offer.":
		"Écrivez ce que vous voulez en arabe ou en français, par exemple le contenu de chaque offre.",
	"Product images (upload from your device)":
		"Images du produit (téléverser depuis votre appareil)",
	"Pick several photos. You can delete any image before or after saving.":
		"Choisissez plusieurs photos. Vous pouvez supprimer une image avant ou après l'enregistrement.",
	"1. Offers / packages (quantity + price)": "1. Offres / lots (quantité + prix)",
	"Each row is one choice the buyer sees. Put the":
		"Chaque ligne est un choix visible par l'acheteur. Indiquez la",
	"pieces quantity": "quantité de pièces",
	"and the": "et le",
	"total price": "prix total",
	"for that offer — for example: 1 piece / 4000, 2 pieces / 5000. When the buyer picks an offer, the order is saved with that exact quantity and price. Write the buyer-facing text in Arabic if you want.":
		"pour cette offre — par exemple : 1 pièce / 4000, 2 pièces / 5000. Lorsque l'acheteur choisit une offre, la commande est enregistrée avec cette quantité et ce prix exacts. Rédigez le texte destiné à l'acheteur en arabe si vous le souhaitez.",
	"+ Add another offer": "+ Ajouter une offre",
	'Define one main option (e.g. "Size", "Look", "Cut") with values (S, M, L, 42). Add shared colors once — they appear on every value. Toggle "Color availability depends on [option]" to cross out unavailable color/value pairs.':
		"Définissez une option principale (ex. « Taille », « Look », « Coupe ») avec des valeurs (S, M, L, 42). Ajoutez les couleurs partagées une seule fois — elles apparaissent pour chaque valeur. Activez « La disponibilité des couleurs dépend de cette option » pour barrer les combinaisons indisponibles.",
	"Option name": "Nom de l'option",
	Size: "Taille",
	"Color availability depends on this option":
		"La disponibilité des couleurs dépend de cette option",
	"When off, every color is available in every value. When on, deselect colors per value.":
		"Désactivé : toutes les couleurs sont disponibles pour chaque valeur. Activé : décochez les couleurs par valeur.",
	"Shared colors (added once, appear on every value)":
		"Couleurs partagées (ajoutées une fois, visibles sur chaque valeur)",
	"Color name (e.g. Black)": "Nom de la couleur (ex. Noir)",
	"+ Add color": "+ Ajouter une couleur",
	Values: "Valeurs",
	"New value, e.g. M": "Nouvelle valeur, ex. M",
	"+ Add value": "+ Ajouter une valeur",
	"Legacy size/color fields are kept in sync automatically.":
		"Les anciens champs taille/couleur sont synchronisés automatiquement.",
	"Size guide / variant note (optional)": "Guide des tailles / note (facultatif)",
	"e.g. S: 50-60 kg, M: 60-70 kg, L: 70-80 kg": "ex. S : 50-60 kg, M : 60-70 kg, L : 70-80 kg",
	"Shown under the selectors in the order form.":
		"Affiché sous les sélecteurs du formulaire de commande.",
	"Save product": "Enregistrer le produit",
	"Your data name": "Nom dans les données",
	red: "rouge",
	"Buyer sees": "Vu par l'acheteur",
	أحمر: "rouge",
	"Show a square?": "Afficher un carré ?",
	"No colors yet.": "Aucune couleur pour le moment.",

	// Admin pages
	"← Back to pages": "← Retour aux pages",
	"Page details": "Détails de la page",
	"Page title *": "Titre de la page *",
	"Live at /p/your-slug": "Accessible sur /p/votre-slug",
	"Linked product": "Produit lié",
	"— No product —": "— Aucun produit —",
	'Shown in any "Order form" block at the end of the page.':
		"Affiché dans tout bloc « Formulaire de commande » à la fin de la page.",
	Published: "Publiée",
	"Yes (public)": "Oui (publique)",
	"No (hidden)": "Non (masquée)",
	"SEO description (optional)": "Description SEO (facultative)",
	"Page builder": "Constructeur de page",
	'Add blocks in the order you want them to appear. Use ↑ and ↓ to reorder. For the classic "image after image" landing page: add several Image blocks, then one Order form block at the end.':
		"Ajoutez les blocs dans l'ordre souhaité. Utilisez ↑ et ↓ pour réorganiser. Pour une page classique « image après image » : ajoutez plusieurs blocs Image, puis un bloc Formulaire de commande à la fin.",
	"Save page": "Enregistrer la page",

	// Admin overview / lists
	"+ New product": "+ Nouveau produit",
	"+ New landing page": "+ Nouvelle page",
	"New orders": "Nouvelles commandes",
	Revenue: "Chiffre d'affaires",
	"Recent orders": "Commandes récentes",
	"All orders →": "Toutes les commandes →",
	Code: "Code",
	Customer: "Client",
	Phone: "Téléphone",
	Wilaya: "Wilaya",
	Product: "Produit",
	Total: "Total",
	"No orders yet. Create a product and a landing page to start selling.":
		"Aucune commande pour le moment. Créez un produit et une page pour commencer à vendre.",
	Name: "Nom",
	Price: "Prix",
	Slug: "Slug",
	Actions: "Actions",
	Edit: "Modifier",
	View: "Voir",
	Delete: "Supprimer",
	'No products yet. Click "+ New product" to create your first one.':
		"Aucun produit pour le moment. Cliquez sur « + Nouveau produit » pour créer le premier.",
	Title: "Titre",
	URL: "URL",
	Blocks: "Blocs",
	"No landing pages yet. Create one with stacked images and an order form at the end.":
		"Aucune page pour le moment. Créez-en une avec des images empilées et un formulaire de commande à la fin.",
	"Code / Date": "Code / Date",
	Save: "Enregistrer",
	"Retry sync": "Réessayer la synchro",
	"Resend to Meta CAPI and Google Sheets": "Renvoyer vers Meta CAPI et Google Sheets",
	"No orders yet.": "Aucune commande pour le moment.",

	// Admin settings
	Store: "Boutique",
	"Store name": "Nom de la boutique",
	Currency: "Devise",
	DZD: "DZD",
	"Default delivery fee (DZD)": "Frais de livraison par défaut (DZD)",
	"Text direction": "Sens du texte",
	"Left to right": "De gauche à droite",
	"Right to left (Arabic)": "De droite à gauche (arabe)",
	"Language (form labels)": "Langue (libellés du formulaire)",
	English: "Anglais",
	Français: "Français",
	العربية: "Arabe",
	Theme: "Thème",
	Light: "Clair",
	Dark: "Sombre",
	"Accent color (optional)": "Couleur d'accent (facultative)",
	"#dc2626": "#dc2626",
	"Logo image URL (optional)": "URL du logo (facultative)",
	"https://...": "https://...",
	"Wilaya-specific delivery fees (optional)": "Frais de livraison par wilaya (facultatifs)",
	"Alger=400\nOran=500\nConstantine=600": "Alger=400\nOran=500\nConstantine=600",
	"One per line: Wilaya name = fee in DZD. Any wilaya not listed uses the default delivery fee. The order form total updates automatically.":
		"Un par ligne : Nom de la wilaya = frais en DZD. Toute wilaya non listée utilise les frais par défaut. Le total du formulaire se met à jour automatiquement.",
	"WhatsApp / contact URL (optional)": "URL WhatsApp / contact (facultative)",
	"https://wa.me/213...": "https://wa.me/213...",
	"Contact button label": "Libellé du bouton de contact",
	"Chat with us": "Discuter avec nous",
	"Social links (optional, one per line)": "Liens sociaux (facultatifs, un par ligne)",
	"Facebook=https://facebook.com/...\nInstagram=https://instagram.com/...":
		"Facebook=https://facebook.com/...\nInstagram=https://instagram.com/...",
	"Footer text (optional)": "Texte du pied de page (facultatif)",
	"Your store name": "Nom de votre boutique",
	"Images — Cloudinary": "Images — Cloudinary",
	"Create an": "Créez un",
	"Unsigned upload preset": "préréglage de téléversement non signé",
	'in Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode: Unsigned. Then fill these two fields to enable the "Upload image" buttons.':
		"dans Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode : Unsigned. Puis remplissez ces deux champs pour activer les boutons « Téléverser une image ».",
	"Cloud name": "Nom du cloud",
	"e.g. my-cloud": "ex. mon-cloud",
	"e.g. ml_default": "ex. ml_default",
	"Facebook Pixel + Conversions API": "Facebook Pixel + Conversions API",
	"Pixel ID goes in the browser, Conversions API token sends purchases from the server with the same event ID so purchases aren't double-counted. Create a System User token in Meta Business Suite with":
		"L'ID du pixel est chargé dans le navigateur, le jeton Conversions API envoie les achats depuis le serveur avec le même ID d'événement afin d'éviter les doublons. Créez un jeton System User dans Meta Business Suite avec la permission",
	ads_management: "ads_management",
	"permission.": ".",
	"Facebook Pixel ID": "ID du Facebook Pixel",
	"Numeric ID": "ID numérique",
	"Conversions API access token": "Jeton d'accès Conversions API",
	"EAA...": "EAA...",
	"Extra Facebook Pixel IDs (optional, comma-separated)":
		"IDs Facebook Pixel supplémentaires (facultatifs, séparés par des virgules)",
	"123456789, 987654321": "123456789, 987654321",
	"TikTok Pixel ID (optional)": "ID du TikTok Pixel (facultatif)",
	"e.g. CXXXXXXXXXXXXXXXXXXX": "ex. CXXXXXXXXXXXXXXXXXXX",
	"TikTok Events API access token (optional)": "Jeton d'accès TikTok Events API (facultatif)",
	"Access token": "Jeton d'accès",
	"Google Sheets": "Google Sheets",
	"Paste a Google Apps Script Web App URL here. Each new order is added as a row. Setup instructions are below the form.":
		"Collez ici l'URL d'une application Web Google Apps Script. Chaque nouvelle commande est ajoutée comme ligne. Les instructions se trouvent sous le formulaire.",
	"Google Sheets Web App URL": "URL de l'application Web Google Sheets",
	"https://script.google.com/macros/s/.../exec": "https://script.google.com/macros/s/.../exec",
	"Dashboard password": "Mot de passe du tableau de bord",
	"New password (leave blank to keep current)":
		"Nouveau mot de passe (laisser vide pour conserver l'actuel)",
	"Save settings": "Enregistrer les paramètres",
	"How to connect Google Sheets": "Comment connecter Google Sheets",
	"Open a blank Google Sheet (sheets.google.com).":
		"Ouvrez une feuille Google vide (sheets.google.com).",
	Click: "Cliquez sur",
	"Extensions → Apps Script": "Extensions → Apps Script",
	"Delete everything in the editor and paste this code:":
		"Supprimez tout dans l'éditeur et collez ce code :",
	"Deploy → New deployment": "Déployer → Nouveau déploiement",
	'→ click the gear next to "Select type" → choose':
		"→ cliquez sur l'engrenage à côté de « Sélectionner le type » → choisissez",
	"Web app": "Application Web",
	'Set "Execute as" to': "Définissez « Exécuter en tant que » sur",
	Me: "Moi",
	'and "Who has access" to': "et « Qui a accès » sur",
	Anyone: "Tout le monde",
	", then click": ", puis cliquez sur",
	Deploy: "Déployer",
	"and authorize.": "et autorisez.",
	"Copy the": "Copiez l'",
	"Web app URL": "URL de l'application Web",
	"and paste it into the field above, then click Save settings.":
		"et collez-la dans le champ ci-dessus, puis cliquez sur Enregistrer les paramètres.",

	// Status badges
	new: "nouvelle",
	confirmed: "confirmée",
	shipped: "expédiée",
	delivered: "livrée",
	canceled: "annulée",
	"Each row is one choice the buyer sees. Put the <strong>pieces quantity</strong> and the <strong>total price</strong> for that offer — for example: 1 piece / 4000, 2 pieces / 5000. When the buyer picks an offer, the order is saved with that exact quantity and price. Write the buyer-facing text in Arabic if you want.":
		"Chaque ligne est un choix visible par l'acheteur. Indiquez la <strong>quantité de pièces</strong> et le <strong>prix total</strong> pour cette offre — par exemple : 1 pièce / 4000, 2 pièces / 5000. Lorsque l'acheteur choisit une offre, la commande est enregistrée avec cette quantité et ce prix exacts. Rédigez le texte destiné à l'acheteur en arabe si vous le souhaitez.",
	'Create an <strong>Unsigned upload preset</strong> in Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode: Unsigned. Then fill these two fields to enable the "Upload image" buttons.':
		"Créez un <strong>préréglage de téléversement non signé</strong> dans Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode : Unsigned. Puis remplissez ces deux champs pour activer les boutons « Téléverser une image ».",
	"Pixel ID goes in the browser, Conversions API token sends purchases from the server with the same event ID so purchases aren't double-counted. Create a System User token in Meta Business Suite with <code>ads_management</code> permission.":
		"L'ID du pixel est chargé dans le navigateur, le jeton Conversions API envoie les achats depuis le serveur avec le même ID d'événement afin d'éviter les doublons. Créez un jeton System User dans Meta Business Suite avec la permission <code>ads_management</code>.",
	"Click <strong>Extensions → Apps Script</strong>.":
		"Cliquez sur <strong>Extensions → Apps Script</strong>.",
	'Click <strong>Deploy → New deployment</strong> → click the gear next to "Select type" → choose <strong>Web app</strong>.':
		"Cliquez sur <strong>Déployer → Nouveau déploiement</strong> → cliquez sur l'engrenage à côté de « Sélectionner le type » → choisissez <strong>Application Web</strong>.",
	'Set "Execute as" to <strong>Me</strong> and "Who has access" to <strong>Anyone</strong>, then click <strong>Deploy</strong> and authorize.':
		"Définissez « Exécuter en tant que » sur <strong>Moi</strong> et « Qui a accès » sur <strong>Tout le monde</strong>, puis cliquez sur <strong>Déployer</strong> et autorisez.",
	"Copy the <strong>Web app URL</strong> and paste it into the field above, then click Save settings.":
		"Copiez l'<strong>URL de l'application Web</strong> et collez-la dans le champ ci-dessus, puis cliquez sur Enregistrer les paramètres.",
	"My Store": "Ma Boutique",
	Admin: "Administration",
	"Set up your dashboard": "Configurer votre tableau de bord",
	"Password must be at least 8 characters.": "Le mot de passe doit contenir au moins 8 caractères.",
	"Create password": "Créer le mot de passe",
	"Admin login": "Connexion administrateur",
	"Wrong password. Try again.": "Mot de passe incorrect. Réessayez.",
	"Log in": "Se connecter",
	"Go to dashboard": "Aller au tableau de bord",
	Forbidden: "Accès refusé",
	"This request could not be verified. Please reload the page and try again.":
		"Cette requête n'a pas pu être vérifiée. Rechargez la page et réessayez.",
	"Image not found": "Image introuvable",
	"This image does not exist.": "Cette image n'existe pas.",
	"Something went wrong": "Une erreur est survenue",
	"Please reload the page and try again.": "Veuillez recharger la page et réessayer.",
	"Welcome to your dashboard": "Bienvenue dans votre tableau de bord",
	"No password yet. Create one below to continue.":
		"Aucun mot de passe pour l'instant. Créez-en un ci-dessous pour continuer.",
	"Product saved": "Produit enregistré",
	"Product updated": "Produit mis à jour",
	"Product deleted": "Produit supprimé",
	"Page saved": "Page enregistrée",
	"Page updated": "Page mise à jour",
	"Page deleted": "Page supprimée",
	"Order updated": "Commande mise à jour",
	"Sync retried": "Synchronisation relancée",
	"Settings saved": "Paramètres enregistrés",
};

const AR: Record<string, string> = {
	// Public storefront
	Commune: "البلدية",
	"Choose commune": "اختر البلدية",
	Website: "الموقع",
	"Could not place order. Please try again.": "تعذّر إتمام الطلب، يرجى المحاولة مجدداً.",
	"Network error. Please try again.": "خطأ في الاتصال، يرجى المحاولة مجدداً.",
	Link: "رابط",
	Image: "صورة",
	Video: "فيديو",
	"Watch video ↗": "شاهد الفيديو ↗",
	"View landing page →": "عرض الصفحة →",
	"Order now →": "اطلب الآن →",
	"Landing pages": "صفحات الهبوط",
	Products: "المنتجات",
	'Your store is online! Open the <a href="/admin">admin dashboard</a> to set your password, create a product and build your first landing page.':
		'متجرك متصل الآن! افتح <a href="/admin">لوحة التحكم</a> لتعيين كلمة المرور وإنشاء منتج وبناء أول صفحة هبوط لك.',
	"Page not found": "الصفحة غير موجودة",
	"Product not found": "المنتج غير موجود",
	"Not found": "غير موجود",
	"Selected color is not available in this size": "اللون المختار غير متوفر في هذا المقاس",
	"Invalid size": "مقاس غير صالح",

	// Admin sidebar & auth
	Overview: "نظرة عامة",
	Pages: "الصفحات",
	Orders: "الطلبات",
	Settings: "الإعدادات",
	"View store ↗": "عرض المتجر ↗",
	"Log out": "تسجيل الخروج",
	"Private dashboard": "لوحة تحكم خاصة",
	Language: "اللغة",
	Password: "كلمة المرور",
	"Set password": "تعيين كلمة المرور",
	"Sign in": "تسجيل الدخول",
	"First time here? Choose a password (at least 8 characters) to unlock your private dashboard. You will use it every time you open /admin.":
		"أول مرة هنا؟ اختر كلمة مرور (8 أحرف على الأقل) لفتح لوحة التحكم الخاصة بك. ستستخدمها في كل مرة تفتح فيها /admin.",
	"Private dashboard for managing your products, landing pages and orders.":
		"لوحة تحكم خاصة لإدارة منتجاتك وصفحاتك وطلباتك.",

	// Admin block editor
	Remove: "حذف",
	"Upload image": "رفع صورة",
	"Upload images": "رفع صور",
	"Select one or several photos from your PC or phone · JPG, PNG, WebP":
		"اختر صورة أو عدة صور من جهاز الكمبيوتر أو الهاتف · JPG, PNG, WebP",
	"Choose a photo from your PC or phone · JPG, PNG, WebP":
		"اختر صورة من جهاز الكمبيوتر أو الهاتف · JPG, PNG, WebP",
	"Image (upload from your device or paste a URL)": "صورة (ارفع من جهازك أو الصق رابطاً)",
	"https://... or /img/...": "https://... أو /img/...",
	"Caption or link (optional)": "النص أسفل الصورة أو رابط (اختياري)",
	"Text under image, or https:// link to make image clickable":
		"نص أسفل الصورة، أو رابط https:// لجعل الصورة قابلة للنقر",
	"Caption text, or https:// link": "نص التعليق، أو رابط https://",
	"Heading (optional)": "عنوان (اختياري)",
	Text: "النص",
	"YouTube link or direct MP4 URL": "رابط YouTube أو رابط MP4 مباشر",
	"https://youtube.com/watch?v=...": "https://youtube.com/watch?v=...",
	"Button text": "نص الزر",
	"Order now": "اطلب الآن",
	"Button link": "رابط الزر",
	"#order or https://...": "#order أو https://...",
	"Order form heading": "عنوان نموذج الطلب",
	"Show product variants (size / color)": "إظهار خيارات المنتج (المقاس / اللون)",
	"Show product variants": "إظهار الخيارات",
	'This block shows the linked product and the cash-on-delivery order form. Seed "order" at the end of your landing page.':
		"يعرض هذا البلوك المنتج المرتبط ونموذج الطلب عند الاستلام. أضف « order » في نهاية صفحة الهبوط.",
	"+ Image": "+ صورة",
	"+ Text": "+ نص",
	"+ Video": "+ فيديو",
	"+ Button": "+ زر",
	"+ Order form": "+ نموذج الطلب",

	// Admin product form
	"Text buyer sees": "النص الذي يراه المشتري",
	"e.g. 1 قطعة / عرض 2 قطع": "مثال: 1 قطعة / عرض 2 قطع",
	"e.g. عرض 2 قطع": "مثال: عرض 2 قطع",
	"Pieces (qty)": "عدد القطع",
	"← Back to products": "← العودة إلى المنتجات",
	"Product title *": "عنوان المنتج *",
	"URL slug": "الرابط المختصر",
	"Used in /product/your-slug": "يُستخدم في /product/your-slug",
	"auto-from-title": "تلقائي من العنوان",
	"Compare-at price (optional)": "السعر قبل الخصم (اختياري)",
	Status: "الحالة",
	"Active (visible)": "نشط (ظاهر)",
	Hidden: "مخفي",
	"Free delivery for this product?": "توصيل مجاني لهذا المنتج؟",
	"No — use wilaya delivery fees": "لا — استخدم رسوم التوصيل حسب الولاية",
	"Yes — free delivery (0 DZD)": "نعم — توصيل مجاني (0 دج)",
	"When enabled, shipping is free for every wilaya.":
		"عند التفعيل يكون التوصيل مجانياً لكل الولايات.",
	"Page design template": "قالب تصميم الصفحة",
	"Premium Drop — sage green hero, slate features, coral CTA":
		"Premium Drop — واجهة خضراء، مميزات رمادية، زر مرجاني",
	"Choose the look for this product page. Content stays the same.":
		"اختر مظهر صفحة المنتج. المحتوى يبقى كما هو.",
	"Description / offer explanation": "الوصف / شرح العروض",
	"Write anything in Arabic or French, e.g. what is included in each offer.":
		"اكتب ما تريد بالعربية أو الفرنسية، مثل ما تتضمنه كل عرض.",
	"Product images (upload from your device)": "صور المنتج (ارفع من جهازك)",
	"Pick several photos. You can delete any image before or after saving.":
		"اختر عدة صور. يمكنك حذف أي صورة قبل أو بعد الحفظ.",
	"1. Offers / packages (quantity + price)": "1. العروض / الباقات (الكمية + السعر)",
	"Each row is one choice the buyer sees. Put the": "كل صف هو خيار يراه المشتري. ضع",
	"pieces quantity": "عدد القطع",
	"and the": "و",
	"total price": "السعر الإجمالي",
	"for that offer — for example: 1 piece / 4000, 2 pieces / 5000. When the buyer picks an offer, the order is saved with that exact quantity and price. Write the buyer-facing text in Arabic if you want.":
		"لهذا العرض — مثلاً: 1 قطعة / 4000، 2 قطع / 5000. عند اختيار المشتري لأي عرض يُحفظ الطلب بهذه الكمية وهذا السعر بالضبط. اكتب النص الموجّه للمشتري بالعربية إن أردت.",
	"+ Add another offer": "+ إضافة عرض آخر",
	'Define one main option (e.g. "Size", "Look", "Cut") with values (S, M, L, 42). Add shared colors once — they appear on every value. Toggle "Color availability depends on [option]" to cross out unavailable color/value pairs.':
		"حدّد خياراً رئيسياً واحداً (مثل « المقاس » أو « الشكل » أو « القصة ») مع قيم (S، M، L، 42). أضف الألوان المشتركة مرة واحدة — تظهر على كل قيمة. فعّل « توفر الألوان يعتمد على هذا الخيار » لشطب التوليفات غير المتوفرة.",
	"Option name": "اسم الخيار",
	Size: "المقاس",
	"Color availability depends on this option": "توفر الألوان يعتمد على هذا الخيار",
	"When off, every color is available in every value. When on, deselect colors per value.":
		"عند الإيقاف، كل الألوان متوفرة في كل قيمة. عند التفعيل، ألغِ تحديد الألوان لكل قيمة.",
	"Shared colors (added once, appear on every value)":
		"الألوان المشتركة (تُضاف مرة واحدة وتظهر على كل قيمة)",
	"Color name (e.g. Black)": "اسم اللون (مثل أسود)",
	"+ Add color": "+ إضافة لون",
	Values: "القيم",
	"New value, e.g. M": "قيمة جديدة، مثل M",
	"+ Add value": "+ إضافة قيمة",
	"Legacy size/color fields are kept in sync automatically.":
		"حقول المقاس/اللون القديمة تُزامَن تلقائياً.",
	"Size guide / variant note (optional)": "دليل المقاسات / ملاحظة (اختياري)",
	"e.g. S: 50-60 kg, M: 60-70 kg, L: 70-80 kg": "مثال: S: 50-60 كغ، M: 60-70 كغ، L: 70-80 كغ",
	"Shown under the selectors in the order form.": "تظهر أسفل خيارات الاختيار في نموذج الطلب.",
	"Save product": "حفظ المنتج",
	"Your data name": "الاسم في البيانات",
	red: "أحمر",
	"Buyer sees": "يراه المشتري",
	أحمر: "أحمر",
	"Show a square?": "إظهار مربع اللون؟",
	"No colors yet.": "لا توجد ألوان بعد.",

	// Admin pages
	"← Back to pages": "← العودة إلى الصفحات",
	"Page details": "تفاصيل الصفحة",
	"Page title *": "عنوان الصفحة *",
	"Live at /p/your-slug": "متاحة على /p/your-slug",
	"Linked product": "المنتج المرتبط",
	"— No product —": "— لا يوجد منتج —",
	'Shown in any "Order form" block at the end of the page.':
		"يظهر في أي بلوك « نموذج الطلب » في نهاية الصفحة.",
	Published: "منشورة",
	"Yes (public)": "نعم (عامة)",
	"No (hidden)": "لا (مخفية)",
	"SEO description (optional)": "وصف SEO (اختياري)",
	"Page builder": "بناء الصفحة",
	'Add blocks in the order you want them to appear. Use ↑ and ↓ to reorder. For the classic "image after image" landing page: add several Image blocks, then one Order form block at the end.':
		"أضف البلوكات بالترتيب الذي تريده. استخدم ↑ و↓ لإعادة الترتيب. لصفحة الهبوط الكلاسيكية « صورة تلو الأخرى »: أضف عدة بلوكات صورة، ثم بلوك نموذج الطلب في النهاية.",
	"Save page": "حفظ الصفحة",

	// Admin overview / lists
	"+ New product": "+ منتج جديد",
	"+ New landing page": "+ صفحة جديدة",
	"New orders": "طلبات جديدة",
	Revenue: "الإيرادات",
	"Recent orders": "أحدث الطلبات",
	"All orders →": "كل الطلبات →",
	Code: "الرمز",
	Customer: "العميل",
	Phone: "الهاتف",
	Wilaya: "الولاية",
	Product: "المنتج",
	Total: "المجموع",
	"No orders yet. Create a product and a landing page to start selling.":
		"لا توجد طلبات بعد. أنشئ منتجاً وصفحة هبوط لتبدأ البيع.",
	Name: "الاسم",
	Price: "السعر",
	Slug: "الرابط",
	Actions: "الإجراءات",
	Edit: "تعديل",
	View: "عرض",
	Delete: "حذف",
	'No products yet. Click "+ New product" to create your first one.':
		"لا توجد منتجات بعد. اضغط على « + منتج جديد » لإنشاء أول منتج.",
	Title: "العنوان",
	URL: "الرابط",
	Blocks: "البلوكات",
	"No landing pages yet. Create one with stacked images and an order form at the end.":
		"لا توجد صفحات بعد. أنشئ صفحة بصور متتابعة ونموذج طلب في النهاية.",
	"Code / Date": "الرمز / التاريخ",
	Save: "حفظ",
	"Retry sync": "إعادة المزامنة",
	"Resend to Meta CAPI and Google Sheets": "إعادة الإرسال إلى Meta CAPI وGoogle Sheets",
	"No orders yet.": "لا توجد طلبات بعد.",

	// Admin settings
	Store: "المتجر",
	"Store name": "اسم المتجر",
	Currency: "العملة",
	DZD: "دج",
	"Default delivery fee (DZD)": "رسوم التوصيل الافتراضية (دج)",
	"Text direction": "اتجاه النص",
	"Left to right": "من اليسار إلى اليمين",
	"Right to left (Arabic)": "من اليمين إلى اليسار (العربية)",
	"Language (form labels)": "اللغة (نصوص النموذج)",
	English: "الإنجليزية",
	Français: "الفرنسية",
	العربية: "العربية",
	Theme: "المظهر",
	Light: "فاتح",
	Dark: "داكن",
	"Accent color (optional)": "لون التمييز (اختياري)",
	"#dc2626": "#dc2626",
	"Logo image URL (optional)": "رابط صورة الشعار (اختياري)",
	"https://...": "https://...",
	"Wilaya-specific delivery fees (optional)": "رسوم التوصيل حسب الولاية (اختياري)",
	"Alger=400\nOran=500\nConstantine=600": "الجزائر=400\nوهران=500\nقسنطينة=600",
	"One per line: Wilaya name = fee in DZD. Any wilaya not listed uses the default delivery fee. The order form total updates automatically.":
		"واحدة في كل سطر: اسم الولاية = الرسوم بالدج. أي ولاية غير مذكورة تستخدم الرسوم الافتراضية. يتحدّث المجموع في نموذج الطلب تلقائياً.",
	"WhatsApp / contact URL (optional)": "رابط واتساب / التواصل (اختياري)",
	"https://wa.me/213...": "https://wa.me/213...",
	"Contact button label": "نص زر التواصل",
	"Chat with us": "تواصل معنا",
	"Social links (optional, one per line)": "روابط التواصل الاجتماعي (اختياري، واحدة في كل سطر)",
	"Facebook=https://facebook.com/...\nInstagram=https://instagram.com/...":
		"Facebook=https://facebook.com/...\nInstagram=https://instagram.com/...",
	"Footer text (optional)": "نص التذييل (اختياري)",
	"Your store name": "اسم متجرك",
	"Images — Cloudinary": "الصور — Cloudinary",
	"Create an": "أنشئ",
	"Unsigned upload preset": "إعداد رفع غير موقّع",
	'in Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode: Unsigned. Then fill these two fields to enable the "Upload image" buttons.':
		"في Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode: Unsigned. ثم املأ الحقلين لتفعيل أزرار « رفع صورة ».",
	"Cloud name": "اسم السحابة",
	"e.g. my-cloud": "مثال: my-cloud",
	"e.g. ml_default": "مثال: ml_default",
	"Facebook Pixel + Conversions API": "Facebook Pixel + Conversions API",
	"Pixel ID goes in the browser, Conversions API token sends purchases from the server with the same event ID so purchases aren't double-counted. Create a System User token in Meta Business Suite with":
		"يُحمّل معرّف البكسل في المتصفح، ويرسل رمز Conversions API المشتريات من الخادم بنفس معرّف الحدث لتجنب التكرار. أنشئ رمز System User في Meta Business Suite بصلاحية",
	ads_management: "ads_management",
	"permission.": ".",
	"Facebook Pixel ID": "معرّف Facebook Pixel",
	"Numeric ID": "معرّف رقمي",
	"Conversions API access token": "رمز الوصول إلى Conversions API",
	"EAA...": "EAA...",
	"Extra Facebook Pixel IDs (optional, comma-separated)":
		"معرّفات Facebook Pixel إضافية (اختياري، مفصولة بفواصل)",
	"123456789, 987654321": "123456789, 987654321",
	"TikTok Pixel ID (optional)": "معرّف TikTok Pixel (اختياري)",
	"e.g. CXXXXXXXXXXXXXXXXXXX": "مثال: CXXXXXXXXXXXXXXXXXXX",
	"TikTok Events API access token (optional)": "رمز الوصول إلى TikTok Events API (اختياري)",
	"Access token": "رمز الوصول",
	"Google Sheets": "Google Sheets",
	"Paste a Google Apps Script Web App URL here. Each new order is added as a row. Setup instructions are below the form.":
		"الصق هنا رابط تطبيق Google Apps Script Web App. يُضاف كل طلب جديد كصف. تجد تعليمات الإعداد أسفل النموذج.",
	"Google Sheets Web App URL": "رابط تطبيق Google Sheets Web App",
	"https://script.google.com/macros/s/.../exec": "https://script.google.com/macros/s/.../exec",
	"Dashboard password": "كلمة مرور لوحة التحكم",
	"New password (leave blank to keep current)": "كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)",
	"Save settings": "حفظ الإعدادات",
	"How to connect Google Sheets": "كيفية ربط Google Sheets",
	"Open a blank Google Sheet (sheets.google.com).": "افتح جدول Google فارغاً (sheets.google.com).",
	Click: "اضغط على",
	"Extensions → Apps Script": "الإضافات ← Apps Script",
	"Delete everything in the editor and paste this code:": "احذف كل شيء في المحرر والصق هذا الكود:",
	"Deploy → New deployment": "نشر ← عملية نشر جديدة",
	'→ click the gear next to "Select type" → choose':
		"← اضغط على الترس بجانب « تحديد النوع » ← اختر",
	"Web app": "تطبيق ويب",
	'Set "Execute as" to': "اضبط « التنفيذ بصفة » على",
	Me: "أنا",
	'and "Who has access" to': "و« من لديه الوصول » على",
	Anyone: "أي شخص",
	", then click": "، ثم اضغط على",
	Deploy: "نشر",
	"and authorize.": "وافتح الصلاحيات.",
	"Copy the": "انسخ",
	"Web app URL": "رابط تطبيق الويب",
	"and paste it into the field above, then click Save settings.":
		"والصقه في الحقل أعلاه، ثم اضغط على حفظ الإعدادات.",

	// Status badges
	new: "جديد",
	confirmed: "مؤكد",
	shipped: "تم الشحن",
	delivered: "تم التسليم",
	canceled: "ملغي",
	"Each row is one choice the buyer sees. Put the <strong>pieces quantity</strong> and the <strong>total price</strong> for that offer — for example: 1 piece / 4000, 2 pieces / 5000. When the buyer picks an offer, the order is saved with that exact quantity and price. Write the buyer-facing text in Arabic if you want.":
		"كل صف هو خيار يراه المشتري. ضع <strong>عدد القطع</strong> و<strong>السعر الإجمالي</strong> لهذا العرض — مثلاً: 1 قطعة / 4000، 2 قطع / 5000. عند اختيار المشتري لأي عرض يُحفظ الطلب بهذه الكمية وهذا السعر بالضبط. اكتب النص الموجّه للمشتري بالعربية إن أردت.",
	'Create an <strong>Unsigned upload preset</strong> in Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode: Unsigned. Then fill these two fields to enable the "Upload image" buttons.':
		"أنشئ <strong>إعداد رفع غير موقّع</strong> في Cloudinary → Settings → Upload → Upload presets → Add upload preset → Signing Mode: Unsigned. ثم املأ الحقلين لتفعيل أزرار « رفع صورة ».",
	"Pixel ID goes in the browser, Conversions API token sends purchases from the server with the same event ID so purchases aren't double-counted. Create a System User token in Meta Business Suite with <code>ads_management</code> permission.":
		"يُحمّل معرّف البكسل في المتصفح، ويرسل رمز Conversions API المشتريات من الخادم بنفس معرّف الحدث لتجنب التكرار. أنشئ رمز System User في Meta Business Suite بصلاحية <code>ads_management</code>.",
	"Click <strong>Extensions → Apps Script</strong>.":
		"اضغط على <strong>الإضافات ← Apps Script</strong>.",
	'Click <strong>Deploy → New deployment</strong> → click the gear next to "Select type" → choose <strong>Web app</strong>.':
		"اضغط على <strong>نشر ← عملية نشر جديدة</strong> ← اضغط على الترس بجانب « تحديد النوع » ← اختر <strong>تطبيق ويب</strong>.",
	'Set "Execute as" to <strong>Me</strong> and "Who has access" to <strong>Anyone</strong>, then click <strong>Deploy</strong> and authorize.':
		"اضبط « التنفيذ بصفة » على <strong>أنا</strong> و« من لديه الوصول » على <strong>أي شخص</strong>، ثم اضغط على <strong>نشر</strong> وافتح الصلاحيات.",
	"Copy the <strong>Web app URL</strong> and paste it into the field above, then click Save settings.":
		"انسخ <strong>رابط تطبيق الويب</strong> والصقه في الحقل أعلاه، ثم اضغط على حفظ الإعدادات.",
	"My Store": "متجري",
	Admin: "لوحة التحكم",
	"Set up your dashboard": "إعداد لوحة التحكم",
	"Password must be at least 8 characters.": "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
	"Create password": "إنشاء كلمة المرور",
	"Admin login": "دخول لوحة التحكم",
	"Wrong password. Try again.": "كلمة المرور غير صحيحة. حاول مجدداً.",
	"Log in": "تسجيل الدخول",
	"Go to dashboard": "الذهاب إلى لوحة التحكم",
	Forbidden: "ممنوع",
	"This request could not be verified. Please reload the page and try again.":
		"تعذّر التحقق من هذا الطلب. أعد تحميل الصفحة وحاول مجدداً.",
	"Image not found": "الصورة غير موجودة",
	"This image does not exist.": "هذه الصورة غير موجودة.",
	"Something went wrong": "حدث خطأ ما",
	"Please reload the page and try again.": "يرجى إعادة تحميل الصفحة والمحاولة مجدداً.",
	"Welcome to your dashboard": "مرحباً بك في لوحة التحكم",
	"No password yet. Create one below to continue.":
		"لا توجد كلمة مرور بعد. أنشئ واحدة أدناه للمتابعة.",
	"Product saved": "تم حفظ المنتج",
	"Product updated": "تم تحديث المنتج",
	"Product deleted": "تم حذف المنتج",
	"Page saved": "تم حفظ الصفحة",
	"Page updated": "تم تحديث الصفحة",
	"Page deleted": "تم حذف الصفحة",
	"Order updated": "تم تحديث الطلب",
	"Sync retried": "تمت إعادة المزامنة",
	"Settings saved": "تم حفظ الإعدادات",
};

export function tr(settings: Record<string, string>, text: string): string {
	const lang = siteLang(settings);
	if (lang === "en") {
		return text;
	}
	const table = lang === "fr" ? FR : AR;
	return table[text] ?? text;
}
