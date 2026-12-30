import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "mystore",
		compatibilityDate: "2026-12-17",
		entrypoint,
		observability: {
			enabled: true,
			logs: { enabled: true },
			traces: { enabled: true, headSamplingRate: 0.05 },
			issues: { enabled: true },
		},
		env: {
			DB: bindings.d1({
				id: "6e539866-0503-4475-bd25-8bd66926e65f",
				name: "mystore-db",
			}),
			IMAGES: bindings.kv({
				id: "91fc96ac15744d42bd7e6deb2d7edd4d",
			}),
		},
	},
});
