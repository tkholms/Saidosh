import { soundVersion } from "./scripts/sound-version.mjs";

/** Static export: the whole app is files, so it can be cached and played offline. */
const relative = process.env.SAIDOSH_RELATIVE === "1";
export default {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  env: { NEXT_PUBLIC_SOUND_VERSION: relative ? "" : soundVersion() },
  // Only for hosting under an unknown path; Vercel does not need it.
  ...(relative ? { assetPrefix: "." } : {}),
};
