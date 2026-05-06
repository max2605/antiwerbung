const assert = require("node:assert/strict");
const test = require("node:test");
const {
  canonicalizePolicy,
  createPolicy,
  evaluateRequest,
  shouldAllowRequest
} = require("../src/policy");

test("allows only the exact target host by default", () => {
  const policy = createPolicy({ url: "https://golem.de" });

  assert.equal(shouldAllowRequest(policy, "https://golem.de/news"), true);
  assert.equal(shouldAllowRequest(policy, "https://static.golem.de/app.js"), false);
  assert.equal(shouldAllowRequest(policy, "https://tracker.example/pixel"), false);
});

test("allows sibling subdomains only when subdomain mode is enabled", () => {
  const policy = createPolicy({
    url: "https://www.golem.de",
    allowSubdomains: true
  });

  assert.equal(shouldAllowRequest(policy, "https://static.golem.de/app.js"), true);
  assert.equal(shouldAllowRequest(policy, "https://img.golem.de/logo.png"), true);
  assert.equal(shouldAllowRequest(policy, "https://example.com/ad.js"), false);
});

test("keeps blocked subdomains blocked in subdomain mode", () => {
  const policy = createPolicy({
    url: "https://golem.de",
    allowSubdomains: true,
    blockedSubdomains: ["werbung.golem.de"]
  });

  assert.equal(shouldAllowRequest(policy, "https://static.golem.de/app.js"), true);
  assert.equal(shouldAllowRequest(policy, "https://werbung.golem.de/banner.js"), false);
  assert.equal(shouldAllowRequest(policy, "https://cdn.werbung.golem.de/banner.js"), false);
});

test("uses public suffix rules for root domains", () => {
  const policy = createPolicy({
    url: "https://news.example.co.uk",
    allowSubdomains: true
  });

  assert.equal(policy.rootDomain, "example.co.uk");
  assert.equal(shouldAllowRequest(policy, "https://assets.example.co.uk/app.js"), true);
  assert.equal(shouldAllowRequest(policy, "https://other.co.uk/app.js"), false);
});

test("allows canonical main-frame redirects inside the root domain", () => {
  const policy = createPolicy({ url: "https://golem.de" });
  const evaluation = evaluateRequest(policy, "https://www.golem.de/", "mainFrame");
  const canonicalPolicy = canonicalizePolicy(policy, evaluation.canonicalHost);

  assert.equal(evaluation.allowed, true);
  assert.equal(evaluation.canonicalHost, "www.golem.de");
  assert.equal(canonicalPolicy.targetHost, "www.golem.de");
  assert.equal(shouldAllowRequest(canonicalPolicy, "https://www.golem.de/app.js"), true);
  assert.equal(shouldAllowRequest(canonicalPolicy, "https://static.golem.de/app.js"), false);
});

test("does not canonicalize blocked subdomains", () => {
  const policy = createPolicy({
    url: "https://golem.de",
    blockedSubdomains: ["www.golem.de"]
  });
  const evaluation = evaluateRequest(policy, "https://www.golem.de/", "mainFrame");

  assert.equal(evaluation.allowed, false);
  assert.equal(evaluation.canonicalHost, "");
});
