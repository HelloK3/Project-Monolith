import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	// lib/og.tsx reads social-preview art from public/ with a path built at
	// runtime, so Next's file tracer can't tell which files it needs and copies
	// all of public/ (about 470 MB, mostly video) into every server function.
	// The preview images are rendered at build time and public/ is served by
	// the CDN, so no function needs those files.
	outputFileTracingExcludes: {
		"/*": ["./public/**/*"],
	},
};

export default nextConfig;
