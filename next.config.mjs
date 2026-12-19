/** Static export: the whole app is files, so it can be cached and played offline. */
const relative = process.env.SAIDOSH_RELATIVE === "1";
export default {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  // Only for hosting under an unknown path; Vercel does not need it.
  ...(relative ? { assetPrefix: "." } : {}),
};
