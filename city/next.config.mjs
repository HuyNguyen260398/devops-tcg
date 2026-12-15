/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // Every building gets its own folder (/b/dns/index.html), which S3 serves
  // for /b/dns/ without a rewrite.
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  // The concept data is shared as TypeScript source from the workspace.
  transpilePackages: ["@devops/concepts"],
};

export default nextConfig;
