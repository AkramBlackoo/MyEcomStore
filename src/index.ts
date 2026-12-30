import { htmlError } from "./auth";
import { getSettings } from "./lib";
import { handleAdmin } from "./admin";
import { createOrder } from "./integrations";
import { handlePublic } from "./public";

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);
		const path = url.pathname;
		const db = env.DB;

		const settings = await getSettings(db).catch((): Record<string, string> => ({}));
		try {
			if (path === "/api/order" && request.method === "POST") {
				return await createOrder(db, request, ctx);
			}
			if (path.startsWith("/img/") && request.method === "GET") {
				const key = path.slice(1);
				if (!/^img\/[a-f0-9-]{36}\.(jpg|png|webp|gif|avif|bmp|heic|heif)$/i.test(key)) {
					return htmlError("Image not found", "This image does not exist.", 404, settings);
				}
				const obj = await env.IMAGES.getWithMetadata<{ type?: string }>(key, "arrayBuffer");
				if (!obj.value) {
					return htmlError("Image not found", "This image does not exist.", 404, settings);
				}
				const mime = obj.metadata?.type ?? `image/${key.split(".").pop()}`;
				return new Response(obj.value, {
					headers: {
						"content-type": mime,
						"cache-control": "public, max-age=31536000, immutable",
					},
				});
			}
			if (path === "/admin" || path.startsWith("/admin/")) {
				return await handleAdmin(request, db, url, env.IMAGES);
			}
			return await handlePublic(request, db, path);
		} catch (error) {
			console.error("Worker error:", error);
			return htmlError(
				"Something went wrong",
				"Please reload the page and try again.",
				500,
				settings,
			);
		}
	},
} satisfies ExportedHandler<Env>;
