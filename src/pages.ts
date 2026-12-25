/** Set this to the site's address once it has one, for canonical links and the sitemap. */
export const SITE = "";

export const PAGES: Record<string, { title: string; description: string; hidden?: boolean }> = {
  "/": { title: "TeamFlow: a task board made of paper", description: "A task board for small teams. Drag cards across, give people roles, and watch finished work fold up and fly off. No account needed." },
  "/app": { title: "Your desk, TeamFlow", description: "What is late, what is yours and how every project is doing.", hidden: true },
  "/app/projects": { title: "Projects, TeamFlow", description: "Every project you are part of.", hidden: true },
  "/login": { title: "Log in, TeamFlow", description: "Log in to your team's boards.", hidden: true },
  "/signup": { title: "Create an account, TeamFlow", description: "Create an account on your team's server.", hidden: true },
};
