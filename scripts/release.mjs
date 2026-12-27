// npm pack で作った .tgz を、package.json の版の Release に付ける。
// 同じタグの Release がもうあれば、何もしないで終わる（版を上げずに package.json を変えたとき）。
import { readFile } from "node:fs/promises";

const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo, GITHUB_SHA: sha } = process.env;
if (!token || !repo || !sha) throw new Error("GITHUB_TOKEN・GITHUB_REPOSITORY・GITHUB_SHA が要る");

const { version } = JSON.parse(await readFile("package.json", "utf8"));
const tag = `v${version}`;
const file = `imohiyoko-ui-${version}.tgz`;
const headers = {
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
};

const found = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, { headers });
if (found.ok) {
  console.log(`${tag} の Release はもうある`);
  process.exit(0);
}
if (found.status !== 404) throw new Error(`Release を調べられない：${found.status}`);

const install = `npm install https://github.com/${repo}/releases/download/${tag}/${file} react react-dom`;
const created = await fetch(`https://api.github.com/repos/${repo}/releases`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    tag_name: tag,
    target_commitish: sha,
    name: tag,
    body: `\`\`\`sh\n${install}\n\`\`\``,
    generate_release_notes: true,
  }),
});
if (!created.ok) throw new Error(`Release を作れない：${created.status} ${await created.text()}`);
const release = await created.json();

const uploaded = await fetch(
  `https://uploads.github.com/repos/${repo}/releases/${release.id}/assets?name=${encodeURIComponent(file)}`,
  { method: "POST", headers: { ...headers, "Content-Type": "application/gzip" }, body: await readFile(file) },
);
if (!uploaded.ok) throw new Error(`${file} を付けられない：${uploaded.status} ${await uploaded.text()}`);
console.log(`${tag} を出した：${release.html_url}`);
