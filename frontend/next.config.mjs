/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  poweredByHeader: false,
  // The concept data is shared as TypeScript source from the workspace.
  transpilePackages: ["@devops/concepts"],
};

export default nextConfig;
