const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("antiwerbung", {
  navigate: (payload) => ipcRenderer.invoke("navigate", payload),
  policy: () => ipcRenderer.invoke("policy"),
  onBlockedRequest: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("request-blocked", listener);

    return () => ipcRenderer.removeListener("request-blocked", listener);
  }
});
