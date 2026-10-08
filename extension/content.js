console.log("🔥 메일 보안 검열기 활성화됨");

document.addEventListener("click", async function (event) {
  const target = event.target.closest('div[role="button"][aria-label*="보내기"], div[role="button"][aria-label*="Send"]');
  
  if (target) {
    console.log("🛑 [보내기] 버튼 클릭 감지! 메일 전송을 잠시 멈추고 검열을 시작합니다.");
    
    const mailData = extractMailContent();
    
    if (mailData) {
      console.log("📧 추출된 메일 제목:", mailData.subject);
      console.log("📝 추출된 메일 본문:", mailData.body);

      try {
        alert("🔒 사내 보안 정책에 따라 메일을 검열 중입니다 (최대 3분 소요)...");

        // 백그라운드 스크립트를 통해 백엔드 서버로 데이터 전송 요청
        const response = await chrome.runtime.sendMessage({
          action: "CHECK_MAIL",
          subject: mailData.subject,
          body: mailData.body
        });

        if (!response.success) {
          throw new Error(response.error);
        }

        const result = response.data;
        console.log("📥 백엔드 검열 결과:", result);

        // 검열 결과에 따른 처리
        if (!result.safe) {
          alert(`❌ [발송 차단]\n${result.message}`);
          event.stopPropagation();
          event.preventDefault();
        } else {
          console.log("✅ 검열 통과! 메일이 정상 발송됩니다.");
        }

      } catch (error) {
        console.error("🚨 백엔드 서버 통신 실패:", error);
        alert("⚠️ 보안 검열 서버와 통신할 수 없습니다. 관리자에 문의하세요.");
        event.stopPropagation();
        event.preventDefault();
      }

    } else {
      console.log("⚠️ 메일 내용을 찾지 못했습니다.");
    }
  }
}, true);

function extractMailContent() {
  const composeBox = document.querySelector('div[role="dialog"]');
  if (!composeBox) return null;

  const subjectInput = composeBox.querySelector('input[name="subjectbox"]');
  const subject = subjectInput ? subjectInput.value : "";

  const bodyDiv = composeBox.querySelector('div[aria-label="메일 본문"], div[aria-label="Message Body"]');
  const body = bodyDiv ? bodyDiv.innerText : "";

  return { subject, body };
}
