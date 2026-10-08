// extension/background.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "CHECK_MAIL") {
    // 💡 localhost 대신 127.0.0.1을 사용합니다!
    fetch("http://127.0.0.1:5000/api/check-mail", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        subject: request.subject,
        body: request.body
      }),
    })
      .then(response => response.json())
      .then(result => {
        sendResponse({ success: true, data: result });
      })
      .catch(error => {
        console.error("백엔드 통신 에러:", error);
        sendResponse({ success: false, error: error.message });
      });

    return true; 
  }
});
