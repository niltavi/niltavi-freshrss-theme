// Run with: ego-browser nodejs < tools/shots.mjs  (reads the page list from /private/tmp/.../shots.json)
const fs = await import("node:fs/promises");
const dir = "/private/tmp/claude-501/s/689244581921/scratchpad/shots/";
await fs.mkdir(dir, { recursive: true });
const jobs = JSON.parse(await fs.readFile(dir + "jobs.json", "utf8"));
const NAME = "freshrss niltavi theme";
const entry = (await listTaskSpaces()).find((s) => s.name === NAME);
const task = !entry ? await createTaskSpace(NAME) : entry.ownership === "user" ? await claimTaskSpace(NAME) : entry.ownership === "agentDelegatedToUser" ? await takeOverTaskSpace(NAME) : await useTaskSpace(NAME);
const page = task.page("p1");
if (jobs.width) {
	await page.cdp("Emulation.setDeviceMetricsOverride", { width: jobs.width, height: jobs.height || 900, deviceScaleFactor: 2, mobile: jobs.width < 700 });
}
await page.cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: jobs.scheme || "dark" }] });
let refreshed = false;
for (const job of jobs.list) {
	await page.goto(job.url);
	if (true) {
		await page.evaluate(async () => { const l = [...document.querySelectorAll('link[rel=stylesheet],script[src]')].map(e => e.href || e.src).filter(u => u.includes('NiltaviTheme')); await Promise.all(l.map(u => fetch(u, { cache: 'reload' }))); });
		await page.reload();
		refreshed = true;
	}
	if (job.js) { try { await page.evaluate(job.js); } catch (e) { console.log(job.name, "js failed", String(e).slice(0, 120)); } }
	await new Promise(r => setTimeout(r, job.wait || 400));
	const s = await page.cdp("Page.captureScreenshot", { format: "jpeg", quality: 72 });
	await fs.writeFile(dir + job.name + ".jpg", Buffer.from(s.data, "base64"));
	console.log(job.name, "ok");
}
if (jobs.width) { await page.cdp("Emulation.clearDeviceMetricsOverride"); }
await page.cdp("Emulation.setEmulatedMedia", { features: [] });
