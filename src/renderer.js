const form = document.querySelector("#navigation-form");
const addressInput = document.querySelector("#address-input");
const subdomainToggle = document.querySelector("#subdomain-toggle");
const blockedSubdomainsInput = document.querySelector("#blocked-subdomains");
const browserView = document.querySelector("#browser-view");
const policyHost = document.querySelector("#policy-host");
const policyMode = document.querySelector("#policy-mode");
const blockedCount = document.querySelector("#blocked-count");
const blockedLog = document.querySelector("#blocked-log");
const clearLogButton = document.querySelector("#clear-log-button");
const backButton = document.querySelector("#back-button");
const forwardButton = document.querySelector("#forward-button");
const reloadButton = document.querySelector("#reload-button");

let blockedRequests = [];

function parseBlockedSubdomains() {
  return blockedSubdomainsInput.value
    .split(/\r?\n/)
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

function renderPolicy(policy) {
  policyHost.textContent = policy.targetHost || "Kein Ziel";
  policyMode.textContent = policy.allowSubdomains
    ? `Subdomains von ${policy.rootDomain} erlaubt`
    : "Nur exakt dieser Host";
}

function renderBlockedLog() {
  blockedCount.textContent = String(blockedRequests.length);
  blockedLog.replaceChildren(
    ...blockedRequests.slice(0, 200).map((request) => {
      const item = document.createElement("li");
      const host = document.createElement("strong");
      const meta = document.createElement("span");

      host.textContent = request.host;
      meta.textContent = `${request.resourceType} · ${request.url}`;
      item.append(host, meta);

      return item;
    })
  );
}

async function navigate() {
  const policy = await window.antiwerbung.navigate({
    url: addressInput.value,
    allowSubdomains: subdomainToggle.checked,
    blockedSubdomains: parseBlockedSubdomains()
  });

  blockedRequests = [];
  renderBlockedLog();
  renderPolicy(policy);
  browserView.src = policy.url;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    await navigate();
  } catch (error) {
    policyHost.textContent = "Adresse ungueltig";
    policyMode.textContent = error.message;
  }
});

clearLogButton.addEventListener("click", () => {
  blockedRequests = [];
  renderBlockedLog();
});

backButton.addEventListener("click", () => {
  if (browserView.canGoBack()) {
    browserView.goBack();
  }
});

forwardButton.addEventListener("click", () => {
  if (browserView.canGoForward()) {
    browserView.goForward();
  }
});

reloadButton.addEventListener("click", () => {
  browserView.reload();
});

browserView.addEventListener("did-navigate", (event) => {
  addressInput.value = event.url;
});

browserView.addEventListener("did-navigate-in-page", (event) => {
  addressInput.value = event.url;
});

window.antiwerbung.onBlockedRequest((request) => {
  blockedRequests.unshift(request);
  renderBlockedLog();
});

window.antiwerbung.onPolicyUpdated((policy) => {
  renderPolicy(policy);
});

window.addEventListener("DOMContentLoaded", async () => {
  renderPolicy(await window.antiwerbung.policy());
  renderBlockedLog();
});
