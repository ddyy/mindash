import test from "node:test";
import assert from "node:assert/strict";
import { appleTouchIcon } from "../src/touchicon";
import { loginPage } from "../src/auth/loginpage";



test("iPhone icon is a public 180px PNG without database or bucket access", async () => {
  const response = appleTouchIcon(new Request("https://dash.example/apple-touch-icon.png"));
  assert.ok(response);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/png");
  const bytes = new Uint8Array(await response.arrayBuffer());
  assert.deepEqual([...bytes.subarray(0, 8)], [137,80,78,71,13,10,26,10]);
  const header = new DataView(bytes.buffer, bytes.byteOffset);
  assert.equal(header.getUint32(16), 180);
  assert.equal(header.getUint32(20), 180);
  const head = appleTouchIcon(new Request("https://dash.example/apple-touch-icon.png", {method:"HEAD"}));
  assert.ok(head);
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("content-length"), String(bytes.length));
  assert.equal((await head.arrayBuffer()).byteLength, 0);
});

test("sign-in declares a same-origin iPhone icon", async () => {
  const html = await loginPage(false).text();
  assert.match(html, /<link rel="apple-touch-icon" sizes="180x180" href="\/apple-touch-icon.png">/);
});

test("the icon handler leaves non-icon routes and mutations to normal routing", () => {
  assert.equal(appleTouchIcon(new Request("https://dash.example/settings")), null);
  assert.equal(appleTouchIcon(new Request("https://dash.example/apple-touch-icon.png", {method:"POST"})), null);
});
