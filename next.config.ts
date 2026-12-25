// Next.js configuration for the museum web application.
import type { NextConfig } from "next";

// GitHub Pages serves the project below its repository path. Local and future
// server deployments keep the default root path.
const isGitHubPagesBuild = process.env.GITHUB_PAGES === "true";
const repositoryPath = "/museumofimpossibleobjects";

const nextConfig: NextConfig = {
  // Keep production output predictable for hosted judging and local review.
  reactStrictMode: true,
  ...(isGitHubPagesBuild
    ? {
        output: "export" as const,
        basePath: repositoryPath,
        assetPrefix: repositoryPath,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
