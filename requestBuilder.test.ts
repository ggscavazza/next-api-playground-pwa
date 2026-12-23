import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCurlSnippet, validateEndpointUrl } from "./src/lib/requestBuilder.ts";

test("rejects unsafe URL schemes", () => {
  assert.throws(() => validateEndpointUrl("javascript:alert(1)"), /Unsupported protocol/);
  assert.throws(() => validateEndpointUrl("file:///etc/passwd"), /Unsupported protocol/);
});

test("builds sanitized curl snippet for POST JSON request", () => {
  const curl = buildCurlSnippet({
    method: "POST",
    url: "https://api.example.com/v1/items",
    headers: { "Content-Type": "application/json\r\nX-Injected: true" },
    body: '{"name":"sensor"}',
  });

  assert.match(curl, /^curl -X POST 'https:\/\/api\.example\.com\/v1\/items'/);
  assert.ok(!curl.includes("\r"));
  assert.ok(!curl.includes("\n"));
  assert.ok(curl.includes(`-d '{"name":"sensor"}'`));
});
