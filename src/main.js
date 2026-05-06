const { app, BrowserWindow, ipcMain, session } = require("electron");
const path = require("path");
const { canonicalizePolicy, createPolicy, evaluateRequest } = require("./policy");

const state = {
  policy: {
    targetHost: "",
    rootDomain: "",
    allowSubdomains: false,
    blockedSubdomains: []
  },
  mainWindow: null
};

function sendToRenderer(channel, payload) {
  if (state.mainWindow && !state.mainWindow.isDestroyed()) {
    state.mainWindow.webContents.send(channel, payload);
  }
}

function installRequestFilter() {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const evaluation = evaluateRequest(state.policy, details.url, details.resourceType);

    if (evaluation.canonicalHost) {
      state.policy = canonicalizePolicy(state.policy, evaluation.canonicalHost);
      sendToRenderer("policy-updated", state.policy);
    }

    if (!evaluation.allowed) {
      sendToRenderer("request-blocked", {
        url: details.url,
        resourceType: details.resourceType,
        host: safeHostname(details.url)
      });
    }

    callback({ cancel: !evaluation.allowed });
  });
}

function safeHostname(requestUrl) {
  try {
    return new URL(requestUrl).hostname;
  } catch {
    return requestUrl;
  }
}

async function createWindow() {
  state.mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: "Antiwerbung Browser",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true
    }
  });

  state.mainWindow.webContents.on("will-navigate", (event, url) => {
    if (url !== state.mainWindow.webContents.getURL()) {
      event.preventDefault();
    }
  });

  await state.mainWindow.loadFile(path.join(__dirname, "index.html"));
}

ipcMain.handle("navigate", async (_event, payload) => {
  state.policy = createPolicy(payload);
  return state.policy;
});

ipcMain.handle("policy", async () => state.policy);

app.whenReady().then(async () => {
  installRequestFilter();
  await createWindow();

  app.on("activate", async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
