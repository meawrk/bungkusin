chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "OPEN_APP") {
    const { url, cookies } = message;

    // Jika nanti backend mengirim cookie sesi, inject di sini:
    if (Array.isArray(cookies) && cookies.length > 0) {
      Promise.all(
        cookies.map((c) =>
          chrome.cookies.set({
            url,
            name: c.name,
            value: c.value,
            domain: c.domain,
            path: c.path || "/",
            secure: true,
          })
        )
      ).finally(() => {
        chrome.tabs.create({ url });
        sendResponse({ ok: true });
      });
      return true;
    }

    chrome.tabs.create({ url });
    sendResponse({ ok: true });
  }
});
