import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('GITHUB_TOKEN is not set; skipping GitHub data fetch.');
  process.exit(0);
}

const config = JSON.parse(await readFile(resolve(root, 'config.json'), 'utf8'));
const username = config.username;
const to = new Date();
const from = new Date(to);
from.setUTCDate(from.getUTCDate() - 365);
const iso = (date) => date.toISOString();
const query = `query Profile($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    followers { totalCount }
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount date weekday } } }
    }
    repositories(first: 100, ownerAffiliations: OWNER, orderBy: {field: UPDATED_AT, direction: DESC}) {
      totalCount
      nodes { name url description stargazerCount primaryLanguage { name color } languages(first: 20, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } } }
    }
  }
}`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query, variables: { login: username, from: iso(from), to: iso(to) } })
});
if (!response.ok) throw new Error(`GitHub GraphQL returned ${response.status}: ${await response.text()}`);
const payload = await response.json();
if (payload.errors?.length) throw new Error(payload.errors.map((e) => e.message).join('\n'));
const user = payload.data?.user;
if (!user) throw new Error(`GitHub user not found: ${username}`);

const contributions = user.contributionsCollection;
const days = contributions.contributionCalendar.weeks.flatMap((week) => week.contributionDays);
let longest = { days: 0, start: null, end: null };
let run = [];
for (const day of days) {
  if (day.contributionCount > 0) run.push(day);
  else { if (run.length > longest.days) longest = { days: run.length, start: run[0].date, end: run.at(-1).date }; run = []; }
}
if (run.length > longest.days) longest = { days: run.length, start: run[0].date, end: run.at(-1).date };
let current = 0;
for (let i = days.length - 1; i >= 0 && days[i].contributionCount > 0; i--) current++;
const repositories = user.repositories.nodes;
const languages = new Map();
for (const repo of repositories) for (const edge of repo.languages.edges) {
  const old = languages.get(edge.node.name) ?? { name: edge.node.name, color: edge.node.color, size: 0 };
  old.size += edge.size;
  languages.set(edge.node.name, old);
}
const sortedLanguages = [...languages.values()].sort((a, b) => b.size - a.size);
const data = {
  fetchedAt: new Date().toISOString(),
  range: { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) },
  followers: user.followers.totalCount,
  commits: contributions.totalCommitContributions,
  pullRequests: contributions.totalPullRequestContributions,
  issues: contributions.totalIssueContributions,
  stars: repositories.reduce((sum, repo) => sum + repo.stargazerCount, 0),
  repos: user.repositories.totalCount,
  contributions: contributions.contributionCalendar.totalContributions,
  calendar: days,
  streak: { current, longest },
  languages: sortedLanguages.map(({ name, color, size }) => ({ name, color, size, percent: sortedLanguages.reduce((sum, item) => sum + item.size, 0) ? size / sortedLanguages.reduce((sum, item) => sum + item.size, 0) : 0 })),
  repositories: repositories.map((repo) => ({ name: repo.name, url: repo.url, description: repo.description, stars: repo.stargazerCount, language: repo.primaryLanguage?.name ?? 'Other', color: repo.primaryLanguage?.color ?? '#888888' }))
};
const output = resolve(root, 'data/github.json');
await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Saved public GitHub data to ${output}`);
