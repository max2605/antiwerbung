const { getDomain } = require("tldts");

function normalizeUrl(input) {
  const trimmed = String(input || "").trim();
  if (!trimmed) {
    throw new Error("Bitte eine Adresse eingeben.");
  }

  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(candidate);

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Nur HTTP- und HTTPS-Adressen werden unterstuetzt.");
  }

  return parsed;
}

function normalizeHost(hostname) {
  return String(hostname || "").trim().toLowerCase().replace(/\.$/, "");
}

function getRootDomain(hostname) {
  return getDomain(hostname) || normalizeHost(hostname);
}

function createPolicy(payload = {}) {
  const parsed = normalizeUrl(payload.url);
  const targetHost = normalizeHost(parsed.hostname);
  const blockedSubdomains = Array.isArray(payload.blockedSubdomains)
    ? payload.blockedSubdomains.map(normalizeHost).filter(Boolean)
    : [];

  return {
    url: parsed.toString(),
    targetHost,
    rootDomain: getRootDomain(targetHost),
    allowSubdomains: Boolean(payload.allowSubdomains),
    blockedSubdomains: [...new Set(blockedSubdomains)]
  };
}

function isSameOrSubdomain(host, parent) {
  return host === parent || host.endsWith(`.${parent}`);
}

function isBlockedSubdomain(policy, host) {
  return policy.blockedSubdomains.some((blockedHost) => (
    host === blockedHost || host.endsWith(`.${blockedHost}`)
  ));
}

function shouldAllowRequest(policy, requestUrl, resourceType = "") {
  const evaluation = evaluateRequest(policy, requestUrl, resourceType);
  return evaluation.allowed;
}

function evaluateRequest(policy, requestUrl, resourceType = "") {
  if (!policy.targetHost) {
    return {
      allowed: true,
      canonicalHost: ""
    };
  }

  let parsed;
  try {
    parsed = new URL(requestUrl);
  } catch {
    return {
      allowed: false,
      canonicalHost: ""
    };
  }

  if (["about:", "data:", "blob:"].includes(parsed.protocol)) {
    return {
      allowed: true,
      canonicalHost: ""
    };
  }

  if (!["http:", "https:", "ws:", "wss:"].includes(parsed.protocol)) {
    return {
      allowed: resourceType === "mainFrame",
      canonicalHost: ""
    };
  }

  const host = normalizeHost(parsed.hostname);

  if (isBlockedSubdomain(policy, host)) {
    return {
      allowed: false,
      canonicalHost: ""
    };
  }

  if (host === policy.targetHost) {
    return {
      allowed: true,
      canonicalHost: ""
    };
  }

  if (policy.allowSubdomains && isSameOrSubdomain(host, policy.rootDomain)) {
    return {
      allowed: true,
      canonicalHost: ""
    };
  }

  if (resourceType === "mainFrame" && isSameOrSubdomain(host, policy.rootDomain)) {
    return {
      allowed: true,
      canonicalHost: host
    };
  }

  return {
    allowed: false,
    canonicalHost: ""
  };
}

function canonicalizePolicy(policy, host) {
  const targetHost = normalizeHost(host);

  if (!targetHost || targetHost === policy.targetHost) {
    return policy;
  }

  return {
    ...policy,
    targetHost,
    rootDomain: getRootDomain(targetHost)
  };
}

module.exports = {
  canonicalizePolicy,
  createPolicy,
  evaluateRequest,
  getRootDomain,
  normalizeHost,
  normalizeUrl,
  shouldAllowRequest
};
