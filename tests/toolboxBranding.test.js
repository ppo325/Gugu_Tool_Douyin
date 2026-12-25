import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {appVersion,appTitle} from "../src/appInfo.js";
import {appCredit,appGroup} from "../src/modules/danmaku/legacy/dist/shared/appInfo.js";

test("desktop and embedded danmaku agree on author and active group", () => {
  const read = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
  const pkg = JSON.parse(read("package.json"));
  const html = read("src/renderer/index.html");
  assert.equal(pkg.author,"Oni_Soup");
  assert.equal(appVersion,pkg.version);
  assert.equal(pkg.productName,appTitle);
  assert.ok(html.includes("<title>"+appTitle+"</title>"));
  assert.ok(html.includes('document.title="'+appTitle+'"'));
  assert.ok(html.includes('version.textContent="v'+appVersion+'"'));
  assert.ok(html.includes('<meta name="author" content="'+pkg.author+'">'));
  assert.equal(appCredit,"作者 "+pkg.author);
  assert.equal(appGroup,"QQ群 766873009");
  assert.ok(html.includes(pkg.author+" · "+appGroup));
  const embedded = read("src/modules/danmaku/legacy/dist/renderer/assets/index-MJn53pHc.js");
  assert.ok(embedded.includes(appCredit) && embedded.includes(appGroup));
  assert.match(html,/id="openDonate"[^>]*title="投喂留言"/);
});
