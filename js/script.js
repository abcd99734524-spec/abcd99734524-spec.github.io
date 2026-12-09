(() => {
  const scene = document.querySelector("#scene-01");
  if (!scene) return;

  // 기존 화면의 요소를 사용합니다.
  const ageSelector = scene.querySelector(".age-selector");
  const usageTime = scene.querySelector("#usage-time");

  const feedbackValue = scene.querySelector("#feedback-value");
  const feedbackTitle = scene.querySelector("#feedback-title");
  const feedbackDescription = scene.querySelector(
    "#feedback-description"
  );
  const feedbackStatus = scene.querySelector("#feedback-status");

  const resultButton = scene.querySelector("#result-button");
  const buttonText = resultButton?.querySelector("span");

  const resultCard = scene.querySelector("#result-card");
  const resultCardTitle = scene.querySelector("#result-card-title");
  const resultStatLabel = scene.querySelector(
    "#result-card .result-stat-label"
  );
  const resultRate = scene.querySelector("#result-rate");
  const resultBar = scene.querySelector("#result-bar");
  const resultBarFill = scene.querySelector("#result-bar-fill");
  const resultAverage = scene.querySelector("#result-average");

  const requiredElements = [
    ageSelector,
    usageTime,
    feedbackValue,
    feedbackTitle,
    feedbackDescription,
    feedbackStatus,
    resultButton,
    buttonText,
    resultCard,
    resultCardTitle,
    resultStatLabel,
    resultRate,
    resultBar,
    resultBarFill,
    resultAverage,
  ];

  if (requiredElements.some((element) => !element)) {
    console.warn(
      "STATE 04의 결과 카드 HTML과 각 요소의 ID를 확인해주세요."
    );
    return;
  }

  /*
   * 실제 통계 자료
   * 방송통신위원회 「2024 방송매체 이용행태조사」
   *
   * p.51: 스마트폰을 일상생활 필수 매체로 선택한 비율
   *       해당 연령대 전체 응답자 기준
   *
   * p.142: 하루 평균 스마트폰 이용 시간
   *        스마트폰 이용자 기준, 음성통화 제외
   *
   * 평균 시간은 계산 오류를 피하기 위해 '분'으로 저장합니다.
   */
  const ageData = new Map([
    ["10", {
      label: "10대",
      scope: "13~19세 기준",
      averageMinutes: 181,
      essentialRate: 95.0,
    }],

    ["20", {
      label: "20대",
      scope: "",
      averageMinutes: 198,
      essentialRate: 93.0,
    }],

    ["30", {
      label: "30대",
      scope: "",
      averageMinutes: 163,
      essentialRate: 91.1,
    }],

    ["40", {
      label: "40대",
      scope: "",
      averageMinutes: 141,
      essentialRate: 88.0,
    }],

    // 기존 '50대+' 버튼을 유지합니다.
    // 50대·60대·70세 이상의 수치를 임의로 합치지 않습니다.
    ["50-plus", {
      label: "50대+",
      scope: "",
      averageMinutes: null,
      essentialRate: null,
    }],
  ]);

  // 사용자 선택 구간의 비교용 대표값입니다.
  // 실제 측정 시간이 아니라 추정값입니다.
  const timeData = new Map([
    ["under-1", {
      label: "1시간 미만",
      display: "<1H",
      minutes: 30,
    }],
    ["1-2", {
      label: "1~2시간",
      display: "1~2H",
      minutes: 90,
    }],
    ["2-3", {
      label: "2~3시간",
      display: "2~3H",
      minutes: 150,
    }],
    ["3-4", {
      label: "3~4시간",
      display: "3~4H",
      minutes: 210,
    }],
    ["4-5", {
      label: "4~5시간",
      display: "4~5H",
      minutes: 270,
    }],
    ["5-plus", {
      label: "5시간 이상",
      display: "5H+",
      minutes: 330,
    }],
  ]);

  const sourceText =
    "방통위, 2024 방송매체 이용행태조사 p.51·142";

  function formatMinutes(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) return `${minutes}분`;
    if (minutes === 0) return `${hours}시간`;

    return `${hours}시간 ${minutes}분`;
  }

  function getSelection() {
    const checkedAge = ageSelector.querySelector(
      'input[name="age"]:checked'
    );

    const timeKey = usageTime.value.toLowerCase();

    return {
      age: ageData.get(checkedAge?.value),
      time: timeData.get(timeKey),
      timeKey,
    };
  }

  // STATE 01~03
  function updateScene() {
    const { age, time } = getSelection();

    resultCard.hidden = true;
    feedbackValue.hidden = false;

    buttonText.textContent = "결과 확인하기";
    resultButton.disabled = !(age && time);

    if (age && time) {
      scene.dataset.state = "time-selected";

      feedbackValue.textContent = time.display;
      feedbackTitle.textContent = "선택이 완료되었습니다.";
      feedbackDescription.textContent =
        "아래 버튼을 눌러 결과를 확인해보세요.";
      feedbackStatus.textContent = "READY TO VIEW RESULTS";

    } else if (age) {
      scene.dataset.state = "age-selected";

      feedbackValue.textContent = age.label;
      feedbackTitle.textContent = "연령대가 선택되었습니다.";
      feedbackDescription.textContent =
        "이제 하루 스마트폰 사용시간을 선택해주세요.";
      feedbackStatus.textContent =
        "AGE SELECTED / WAITING FOR TIME...";

    } else {
      scene.dataset.state = "initial";

      feedbackValue.textContent = "?";
      feedbackTitle.textContent = "당신의 하루는?";
      feedbackDescription.textContent =
        "연령대와 사용시간을 선택하면 관련 통계를 확인할 수 있어요.";
      feedbackStatus.textContent = "WAITING FOR INPUT...";
    }
  }

  // STATE 04
  function showResult() {
    const { age, time, timeKey } = getSelection();

    if (!age || !time) {
      updateScene();
      return;
    }

    resultCardTitle.textContent =
      `${age.label}의 스마트폰 이용 현황`;

    resultStatLabel.textContent =
      "스마트폰을 일상생활 필수 매체로 선택한 비율";

    const hasStatistics =
      Number.isFinite(age.averageMinutes) &&
      Number.isFinite(age.essentialRate);

    if (hasStatistics) {
      const rate = age.essentialRate;
      const difference = time.minutes - age.averageMinutes;

      // 기존 숫자와 막대에 실제 수치를 적용합니다.
      resultRate.textContent = `${rate.toFixed(1)}%`;
      resultBarFill.style.width = `${rate}%`;

      resultBar.setAttribute("role", "meter");
      resultBar.setAttribute(
        "aria-label",
        "스마트폰을 일상생활 필수 매체로 선택한 비율"
      );
      resultBar.setAttribute("aria-valuemin", "0");
      resultBar.setAttribute("aria-valuemax", "100");
      resultBar.setAttribute("aria-valuenow", String(rate));
      resultBar.removeAttribute("aria-hidden");

      resultAverage.textContent =
        `하루 평균 ${formatMinutes(age.averageMinutes)} · 음성통화 제외`;

      let comparison;

      if (difference > 0) {
        comparison =
          `평균보다 약 ${formatMinutes(difference)} 길어요.`;
      } else if (difference < 0) {
        comparison =
          `평균보다 약 ${formatMinutes(Math.abs(difference))} 짧아요.`;
      } else {
        comparison = "평균과 같아요.";
      }

      feedbackTitle.textContent = "나의 하루와 비교해보세요.";

      feedbackDescription.textContent =
        `구간 대표값 ${formatMinutes(time.minutes)} 기준, ` +
        comparison;

      const scopeNote = age.scope ? ` · ${age.scope}` : "";

      const estimateNote =
        timeKey === "5-plus"
          ? "5시간 이상은 5시간 30분으로 추정"
          : "구간 대표값으로 추정 비교";

      feedbackStatus.textContent =
        `${estimateNote}${scopeNote} · ${sourceText}`;

    } else {
      // '50대+' 전체를 대표하는 검증된 통합 수치가 없습니다.
      // 0%로 오해하지 않도록 숫자는 '—'로 표시합니다.
      resultRate.textContent = "—";
      resultBarFill.style.width = "0%";

      resultBar.removeAttribute("role");
      resultBar.removeAttribute("aria-valuenow");
      resultBar.setAttribute("aria-hidden", "true");

      resultAverage.textContent = "50대 이상 통합 통계 없음";

      feedbackTitle.textContent = "선택한 시간을 확인해보세요.";
      feedbackDescription.textContent =
        `선택 시간은 ${time.label}입니다. 통합 평균 비교는 제공하지 않아요.`;

      feedbackStatus.textContent =
        `원문은 50대·60대·70세 이상으로 구분 · ${sourceText}`;
    }

    feedbackValue.hidden = true;
    resultCard.hidden = false;

    scene.dataset.state = "result";
    buttonText.textContent = "다음으로 넘어가기";
    resultButton.disabled = false;
  }

  ageSelector.addEventListener("change", (event) => {
    if (event.target.matches('input[name="age"]')) {
      updateScene();
    }
  });

  usageTime.addEventListener("change", updateScene);

  resultButton.addEventListener("click", () => {
 if (scene.dataset.state === "result") {
  const scene02 = document.querySelector("#scene-02");
  const sceneNumber = document.querySelector("#scene-number");

  if (!scene02) {
    console.warn("HTML에 #scene-02가 있는지 확인해주세요.");
    return;
  }

  scene.hidden = true;
  scene02.hidden = false;

  if (sceneNumber) {
    sceneNumber.textContent = "SCENE 02 / 05";
  }

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant",
  });

  scene02.querySelector("#scene-02-title")?.focus({
    preventScroll: true,
  });

  return;
}

    showResult();
  });

  // SCENE 2 → SCENE 1 돌아가기
  const scene02 = document.querySelector("#scene-02");
  const backButton = document.querySelector(
    "#scene02-back-button"
  );

  if (scene02 && backButton) {
    backButton.addEventListener("click", () => {
      // SCENE 2를 숨기고 SCENE 1을 다시 표시합니다.
      scene02.hidden = true;
      scene.hidden = false;

      // 공통 헤더를 SCENE 1로 되돌립니다.
      const sceneNumber = document.querySelector("#scene-number");

      if (sceneNumber) {
        sceneNumber.textContent = "SCENE 01 / 05";
      }

      // SCENE 1 진행 표시를 20%로 맞춥니다.
      const progress = scene.querySelector(".scene-progress");
      const progressFill = progress?.querySelector("span");

      if (progress) {
        progress.setAttribute("aria-valuenow", "1");
      }

      if (progressFill) {
        progressFill.style.width = "20%";
      }

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });

      // 돌아왔을 때 '다음으로 넘어가기' 버튼에 초점을 둡니다.
      resultButton.focus({
        preventScroll: true,
      });

      // updateScene()은 호출하지 않습니다.
      // 기존 선택값과 결과 화면을 그대로 유지하기 위해서입니다.
    });
  }

  updateScene();
  window.addEventListener("pageshow", updateScene);
})();
// SCENE 02 / STATE 01~04
(() => {
  const scene02 = document.querySelector("#scene-02");
  if (!scene02) return;

  const notification = scene02.querySelector(
    "#scene02-notification"
  );
  const messageButton = scene02.querySelector(
    "#scene02-message-button"
  );
  const messagePanel = scene02.querySelector(
    "#scene02-message"
  );
  const messageHeading = scene02.querySelector(
    "#scene02-message-heading"
  );
  const returnButton = scene02.querySelector(
    "#scene02-message-return"
  );
  const readingTitle = scene02.querySelector(
    "#scene02-reading-title"
  );

  const trackerLabel = scene02.querySelector(
    ".scene02-tracker-label"
  );
  const trackerTitle = scene02.querySelector(
    "#scene02-tracker-title"
  );
  const trackerDescription = scene02.querySelector(
    ".scene02-tracker-description"
  );
  const currentFocus = scene02.querySelector(
    "#scene02-current-focus"
  );
  const attentionHistory = scene02.querySelector(
    "#scene02-attention-history"
  );
  const status = scene02.querySelector("#scene02-status");

  const requiredElements = [
    notification,
    messageButton,
    messagePanel,
    messageHeading,
    returnButton,
    readingTitle,
    trackerLabel,
    trackerTitle,
    trackerDescription,
    currentFocus,
    attentionHistory,
    status,
  ];

  if (requiredElements.some((element) => !element)) {
    console.warn(
      "SCENE 2: メッセージ・履歴・タイトルのHTMLとIDを確認してください。"
    );
    return;
  }

  let notificationTimer = null;
  let sceneIsActive = false;

  function cancelNotificationTimer() {
    if (notificationTimer !== null) {
      window.clearTimeout(notificationTimer);
      notificationTimer = null;
    }
  }

  // SCENE 2を離れるとき、初期状態に戻します。
  function resetScene02() {
    cancelNotificationTimer();

    notification.hidden = true;
    messagePanel.hidden = true;
    currentFocus.hidden = true;
    attentionHistory.hidden = true;

    trackerLabel.textContent = "ATTENTION TRACKER / 01";
    trackerTitle.textContent = "읽는 동안 무엇이 일어날까요?";
    trackerDescription.textContent =
      "잠시 글에 집중해보세요. 화면에 변화가 나타날 수 있습니다.";
    status.textContent = "WAITING...";

    scene02.dataset.state = "initial";
  }

  function startNotificationTimer() {
    resetScene02();

    notificationTimer = window.setTimeout(() => {
      notificationTimer = null;

      if (
        scene02.hidden ||
        !sceneIsActive ||
        scene02.dataset.state !== "initial"
      ) {
        return;
      }

      notification.hidden = false;
      scene02.dataset.state = "notification";
    }, 5000);
  }

function syncSceneVisibility() {
  const isVisible = !scene02.hidden;

  if (isVisible && !sceneIsActive) {
    sceneIsActive = true;

    // SCENE 3-A에서 돌아왔다면 STATE 04 유지
    if (scene02.dataset.preserveState === "true") {
      delete scene02.dataset.preserveState;
      cancelNotificationTimer();
      return;
    }

    // SCENE 1에서 새로 들어오면 초기 상태부터 시작
    startNotificationTimer();
    return;
  }

  if (!isVisible) {
    sceneIsActive = false;
    cancelNotificationTimer();

    // SCENE 3-A로 이동할 때는 상태를 지우지 않음
    if (scene02.dataset.preserveState === "true") {
      return;
    }

    // SCENE 1로 나가면 기존처럼 초기화
    resetScene02();
  }
}

  // STATE 02 → STATE 03: 메시지 열기
  messageButton.addEventListener("click", () => {
    if (
      scene02.hidden ||
      notification.hidden ||
      scene02.dataset.state !== "notification"
    ) {
      return;
    }

    cancelNotificationTimer();

    notification.hidden = true;
    messagePanel.hidden = false;
    currentFocus.hidden = false;
    attentionHistory.hidden = true;

    trackerLabel.textContent = "ATTENTION TRACKER / 01";
    status.textContent = "ATTENTION DIVERTED!";

    scene02.dataset.state = "message";

    messageHeading.focus({
      preventScroll: true,
    });
  });

  // STATE 03 → STATE 04: 읽던 글로 돌아가기
  returnButton.addEventListener("click", () => {
    if (
      scene02.hidden ||
      scene02.dataset.state !== "message"
    ) {
      return;
    }

    cancelNotificationTimer();

    notification.hidden = true;
    messagePanel.hidden = true;
    currentFocus.hidden = true;
    attentionHistory.hidden = false;

    trackerLabel.textContent = "ATTENTION TRACKER / 03";
    trackerTitle.textContent = "주의는 어디로 이동했을까요?";
    trackerDescription.textContent =
      "잠시 메시지를 확인한 뒤, 다시 읽던 글로 돌아왔습니다.";
    status.textContent = "BACK TO READING";

    // message 상태를 벗어나면서 기존 흐림 효과도 해제됩니다.
    scene02.dataset.state = "back-to-reading";

    readingTitle.focus({
      preventScroll: true,
    });

    // 타이머를 다시 시작하지 않습니다.
  });
// SCENE 2 ↔ SCENE 3-A 전환
const scene03a = document.querySelector("#scene-03-a");
const nextSceneButton = scene02.querySelector(
  "#scene02-next-button"
);
const scene03aBackButton = scene03a?.querySelector(
  "#scene03a-back"
);
const sceneNumber = document.querySelector("#scene-number");

// 이후 콘텐츠 전환에 사용할 순서입니다.
// 이번 단계에서는 초기 화면만 표시합니다.
const scene03aContents = [
  { key: "cat", label: "고양이" },
  { key: "food", label: "음식" },
  { key: "travel", label: "여행" },
  { key: "exercise", label: "운동" },
  { key: "music", label: "음악" },
];

function updateSceneHeader(text) {
  if (sceneNumber) {
    sceneNumber.textContent = text;
  }
}

function moveFocusTo(element) {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant",
  });

  element?.focus({
    preventScroll: true,
  });
}

if (scene03a && nextSceneButton && scene03aBackButton) {
  nextSceneButton.addEventListener("click", () => {
    if (
      scene02.hidden ||
      scene02.dataset.state !== "back-to-reading"
    ) {
      return;
    }

    cancelNotificationTimer();

    // hiddenを変更する前に、STATE 04を保つ印を付けます。
    scene02.dataset.preserveState = "true";
    scene02.hidden = true;

    scene03a.dataset.state = "initial";
    scene03a.dataset.contentIndex = "0";
    scene03a.dataset.contentKey = scene03aContents[0].key;
    scene03a.hidden = false;

    updateSceneHeader("SCENE 03 / 05");

    moveFocusTo(
      scene03a.querySelector("#scene03a-title")
    );
  });

  scene03aBackButton.addEventListener("click", () => {
    if (scene03a.hidden) return;

    scene03a.hidden = true;

    // 再表示時に初期化せず、STATE 04へ戻します。
    scene02.dataset.preserveState = "true";
    scene02.hidden = false;

    updateSceneHeader("SCENE 02 / 05");

    // 本文の見出しへフォーカスを戻します。
    moveFocusTo(readingTitle);
  });
}
  // 기존 장면 전환 코드의 hidden 변경만 감지합니다.
  // data-state 변경에는 반응하지 않아 타이머가 재시작되지 않습니다.
  const visibilityObserver = new MutationObserver(
    syncSceneVisibility
  );

  visibilityObserver.observe(scene02, {
    attributes: true,
    attributeFilter: ["hidden"],
  });

  syncSceneVisibility();

  window.addEventListener("pagehide", () => {
    sceneIsActive = false;
    resetScene02();
  });

  window.addEventListener("pageshow", syncSceneVisibility);
})();
// SCENE 3-A / STATE 01~03
(() => {
  const scene = document.querySelector("#scene-03-a");
  if (!scene) return;

  const phone = scene.querySelector("#scene03a-phone");
  const screen = scene.querySelector("#scene03a-screen");
  const number = scene.querySelector("#scene03a-content-number");
  const title = scene.querySelector("#scene03a-content-title");
  const nextButton = scene.querySelector("#scene03a-content-hint");
  const historyCount = scene.querySelector("#scene03a-history-count");
  const historyItems = scene.querySelectorAll(
    ".scene03a-history-list li"
  );
  const currentNumber = scene.querySelector(
    "#scene03a-current-number"
  );

  const host = scene.querySelector("#scene03a-video-host");
  const note = scene.querySelector("#scene03a-video-note");
  const videoLink = scene.querySelector("#scene03a-video-link");
  const playButton = scene.querySelector("#scene03a-play-button");
  const summary = scene.querySelector(".scene03a-summary");
const memoryPanel = scene.querySelector("#scene03a-memory");
const memoryTitle = scene.querySelector("#scene03a-memory-title");
const memoryInputs = scene.querySelectorAll(
  'input[name="scene03a-memory-answer"]'
);

if (
  !summary ||
  !memoryPanel ||
  !memoryTitle ||
  memoryInputs.length !== 4
) {
  console.warn("SCENE 3-A: 기억 질문 HTML의 위치와 ID를 확인해주세요.");
  return;
}

// 선택한 답변을 저장합니다. 이번 단계에서는 정답을 판정하지 않습니다.
let selectedMemoryAnswer = null;
const memorySubmit = scene.querySelector("#scene03a-memory-submit");
const resultArea = scene.querySelector("#scene03a-result-area");
const resultTitle = scene.querySelector("#scene03a-result-title");
const resultIcon = scene.querySelector("#scene03a-result-icon");
const resultContentLabel = scene.querySelector(
  "#scene03a-result-content-label"
);
const resultContentTitle = scene.querySelector(
  "#scene03a-result-content-title"
);

if (
  !memorySubmit ||
  !resultArea ||
  !resultTitle ||
  !resultIcon ||
  !resultContentLabel ||
  !resultContentTitle
) {
  console.warn("SCENE 3-A: 결과 화면 HTML의 ID를 확인해주세요.");
  return;
}

if (!playButton) {
  console.warn("SCENE 3-A: 카드 내부 재생 버튼을 확인해주세요.");
  return;
}

  if (
    !phone || !screen || !number || !title || !nextButton ||
    !historyCount || historyItems.length !== 5 ||
    !currentNumber || !host || !note || !videoLink
  ) {
    console.warn("SCENE 3-A: 추가한 HTML의 ID를 확인해주세요.");
    return;
  }

 const contents = [
  {
    key: "cat",
    label: "고양이",
    icon: "🐈",
    title: "첫 번째 영상",
    videoId: "6qeQNYLBIWU",
  },
  {
    key: "food",
    label: "음식",
    icon: "🍔",
    title: "두 번째 영상",
    videoId: "xJ-RCYIYxSc",
  },
  {
    key: "travel",
    label: "여행",
    icon: "✈️",
    title: "세 번째 영상",
    videoId: "kVysECLzF4I",
  },
  {
    key: "exercise",
    label: "운동",
    icon: "🏃",
    title: "네 번째 영상",
    videoId: "MjSYlUEhDK0",
  },
  {
    key: "music",
    label: "음악",
    icon: "🎧",
    title: "다섯 번째 영상",
    videoId: "2H9H21iVHrI",
  },
];

  let index = 0;
  let active = false;
  let locked = false;
  let lockTimer = null;
  let wheelTotal = 0;
  let lastWheelTime = 0;
  let wheelGestureUsed = false;
  let touchStart = null;
  let player = null;
  let renderVersion = 0;
  let lastCanEmbed = null;

  // 공식 API는 한 번만 불러옵니다.
  let apiPromise = null;

  function loadYouTubeAPI() {
    if (window.YT?.Player) {
      return Promise.resolve();
    }

    if (apiPromise) return apiPromise;

    apiPromise = new Promise((resolve, reject) => {
      let finished = false;

      const timeout = window.setTimeout(() => {
        if (finished) return;
        finished = true;
        reject(new Error("유튜브 API 로딩 시간 초과"));
      }, 12000);

      const previousReady = window.onYouTubeIframeAPIReady;

      window.onYouTubeIframeAPIReady = () => {
        try {
          if (typeof previousReady === "function") {
            previousReady();
          }
        } finally {
          if (!finished) {
            finished = true;
            window.clearTimeout(timeout);
            resolve();
          }
        }
      };

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );

      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";

        script.onerror = () => {
          if (finished) return;
          finished = true;
          window.clearTimeout(timeout);
          reject(new Error("유튜브 API 연결 실패"));
        };

        document.head.append(script);
      }
    });

    return apiPromise;
  }

  let playbackTimer = null;

function clearPlaybackTimer() {
  window.clearTimeout(playbackTimer);
  playbackTimer = null;
}

function clearPlayer() {
  clearPlaybackTimer();

  if (player) {
    player.destroy();
    player = null;
  }

  host.replaceChildren();

  playButton.hidden = true;
  playButton.disabled = true;
  videoLink.hidden = true;
}

function showVideoFallback(text) {
  clearPlayer();

  host.hidden = true;
  note.textContent = text;
  note.hidden = false;

  // 실패한 경우에만 외부 링크를 보조 수단으로 표시합니다.
  videoLink.hidden = false;
}

function showInlinePlayButton(text) {
  note.textContent = text;
  note.hidden = false;

  playButton.hidden = false;
  playButton.disabled = false;
  videoLink.hidden = true;
}

// 사용자 클릭으로 현재 카드 안에서 재생합니다.
// 이 이벤트는 한 번만 등록합니다.
playButton.addEventListener("click", () => {
 if (!isContentActive() || !player) return;

  note.textContent = "재생을 요청했습니다. 잠시 기다려주세요.";
  note.hidden = false;

  // 버튼 클릭 안에서 바로 호출해야 사용자 조작으로 처리됩니다.
  player.unMute();
player.setVolume(70);
player.playVideo();
});

// 영상 변경·장면 이탈 시 이전 비동기 작업은 무효가 됩니다.
async function renderVideo() {
  // 콘텐츠 화면에서만 플레이어를 생성합니다.
  if (!isContentActive()) return;

  const version = ++renderVersion;

  clearPlayer();

const content = contents[index];

// 크기 변화 감지 기준을 현재 너비로 맞춥니다.
lastCanEmbed = host.parentElement.clientWidth >= 200;

// 영상이 없는 콘텐츠는 API를 호출하지 않습니다.
if (!content.videoId) {
  host.hidden = false;
  videoLink.hidden = true;
  videoLink.removeAttribute("href");

  const placeholder = document.createElement("div");
  placeholder.className = "scene03a-video-placeholder";

  const icon = document.createElement("span");
  icon.className = "scene03a-placeholder-icon";
  icon.textContent = content.icon;
  icon.setAttribute("aria-hidden", "true");

  const label = document.createElement("span");
  label.className = "scene03a-placeholder-label";
  label.textContent = content.label;

  placeholder.append(icon, label);
  host.replaceChildren(placeholder);

  note.textContent = "영상 준비 중입니다.";
  note.hidden = false;

  return;
}

videoLink.href =
  `https://www.youtube.com/watch?v=${content.videoId}`;
const isCurrent = () =>
  version === renderVersion &&
  isContentActive();

  // 최소 너비 검사는 유지합니다.
  const canEmbed = host.parentElement.clientWidth >= 200;
  lastCanEmbed = canEmbed;

  if (!canEmbed) {
    showVideoFallback(
      "영상 영역이 200px보다 좁습니다. 화면 너비와 카드 배치를 확인해주세요."
    );
    return;
  }

  // file://에서는 정상적인 HTTP 요청 출처를 전달하기 어렵습니다.
  // 로컬 서버로 실행하도록 명확하게 안내합니다.
  if (
    location.protocol !== "http:" &&
    location.protocol !== "https:"
  ) {
    showVideoFallback(
      "현재 파일 직접 열기 상태입니다. VS Code의 Live Server로 실행해주세요."
    );
    return;
  }

  host.hidden = false;
  note.textContent = "영상 플레이어를 준비하고 있습니다.";
  note.hidden = false;

  try {
    await loadYouTubeAPI();

    if (!isCurrent()) return;

    // iframe을 직접 만들어 재생 권한과 출처 정책을 지정합니다.
    const iframe = document.createElement("iframe");
    const parameters = new URLSearchParams({
      enablejsapi: "1",
      origin: location.origin,
      playsinline: "1",
      autoplay: "1",
      controls: "1",
    });

    iframe.src =
      `https://www.youtube.com/embed/${content.videoId}?${parameters}`;

    iframe.title = content.title;
    iframe.width = "100%";
    iframe.height = "220";

    iframe.allow =
      "autoplay; encrypted-media; picture-in-picture; fullscreen";

    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";

    host.append(iframe);

    player = new window.YT.Player(iframe, {
      events: {
        onReady(event) {
          if (!isCurrent()) return;

          // 아직 실제 재생이 확인된 상태는 아닙니다.
          showInlinePlayButton(
            "소리를 켜고 자동재생을 시도합니다. 시작되지 않으면 영상 재생을 눌러주세요."
          );

          event.target.unMute();
event.target.setVolume(70);
event.target.playVideo();

          // 자동재생 차단 이벤트가 오지 않아도 직접 재생할 수 있습니다.
          clearPlaybackTimer();

          playbackTimer = window.setTimeout(() => {
            if (!isCurrent()) return;

            if (
              event.target.getPlayerState() !==
              window.YT.PlayerState.PLAYING
            ) {
              showInlinePlayButton(
                "영상 재생 버튼을 눌러 카드 안에서 시작해주세요."
              );
            }
          }, 4000);
        },

        onStateChange(event) {
          if (!isCurrent()) return;

          switch (event.data) {
            case window.YT.PlayerState.PLAYING:
              clearPlaybackTimer();

              // 실제 PLAYING 이벤트 이후에만 표시합니다.
              note.textContent = event.target.isMuted()
                ? "무음으로 재생 중입니다."
                : "재생 중입니다.";

              note.hidden = false;
              playButton.hidden = true;
              videoLink.hidden = true;
              break;

            case window.YT.PlayerState.BUFFERING:
              note.textContent = "영상을 불러오는 중입니다.";
              note.hidden = false;
              break;

            case window.YT.PlayerState.PAUSED:
              clearPlaybackTimer();
              showInlinePlayButton(
                "일시정지되었습니다. 영상 재생을 누르면 이어집니다."
              );
              break;

            case window.YT.PlayerState.ENDED:
              clearPlaybackTimer();
              showInlinePlayButton(
                "영상이 끝났습니다. 다시 재생하거나 다음 콘텐츠로 넘겨주세요."
              );
              break;
          }
        },

        onAutoplayBlocked() {
          if (!isCurrent()) return;

          clearPlaybackTimer();

          showInlinePlayButton(
            "자동재생이 차단되었습니다. 영상 재생 버튼을 눌러주세요."
          );
        },

        onError(event) {
          if (!isCurrent()) return;

          const messages = {
            2: "영상 ID 또는 재생 설정이 올바르지 않습니다.",
            5: "브라우저에서 HTML5 영상 재생에 실패했습니다.",
            100: "영상이 삭제되었거나 비공개 상태입니다.",
            101: "영상 소유자가 외부 사이트 재생을 허용하지 않았습니다.",
            150: "영상 소유자가 외부 사이트 재생을 허용하지 않았습니다.",
            153: "유튜브가 재생 요청의 출처를 확인하지 못했습니다.",
          };

          const reason =
            messages[event.data] || "원인을 확인할 수 없는 재생 오류입니다.";

          console.error("SCENE 3-A 유튜브 오류", {
            code: event.data,
            videoId: content.videoId,
            protocol: location.protocol,
          });

          showVideoFallback(
            `재생 오류 ${event.data}: ${reason}`
          );
        },
      },
    });
  } catch (error) {
    if (!isCurrent()) return;

    // 실패한 API 요청을 다음 진입 때 다시 시도할 수 있게 합니다.
    apiPromise = null;

    console.error("SCENE 3-A 플레이어 연결 실패", error);

    showVideoFallback(
      "유튜브 플레이어 연결에 실패했습니다. 인터넷 연결이나 콘텐츠 차단 설정을 확인해주세요."
    );
  }
}
function isContentActive() {
  const contentStates = [
    "initial",
    "content-02",
    "content-03",
    "content-04",
    "content-05",
  ];

  return (
    active &&
    !scene.hidden &&
    contentStates.includes(scene.dataset.state)
  );
}

function resetMemory() {
  selectedMemoryAnswer = null;

  memoryInputs.forEach((input) => {
    input.checked = false;
  });

  memorySubmit.disabled = true;
  memoryPanel.hidden = true;
  resultArea.hidden = true;

  resultTitle.textContent = "";
  resultIcon.textContent = "";
  resultContentLabel.textContent = "";
  resultContentTitle.textContent = "";

  // 공개된 이름·아이콘·정답 표시까지 제거합니다.
  historyItems.forEach((item, itemIndex) => {
    item.classList.remove("is-answer", "is-viewed");
    item.textContent =
      `${String(itemIndex + 1).padStart(2, "0")} EMPTY`;
  });
}

function updateContent() {
  const content = contents[index];
  const total = contents.length;
  const isLast = index === total - 1;
  const displayNumber = String(index + 1).padStart(2, "0");
  const displayTotal = String(total).padStart(2, "0");

  scene.dataset.state =
    index === 0 ? "initial" : `content-${displayNumber}`;

  scene.dataset.contentIndex = String(index);
  scene.dataset.contentKey = content.key;
  screen.dataset.contentIndex = String(index);

  phone.hidden = false;
  summary.hidden = false;
  memoryPanel.hidden = true;

  number.textContent =
    `CONTENT ${displayNumber} / ${displayTotal}`;

  title.textContent = content.title;
  currentNumber.textContent = displayNumber;

// 실제 재생 완료 수가 아니라, 지나온 콘텐츠 수입니다.
  historyCount.textContent =
    `${String(index).padStart(2, "0")} / ${displayTotal}`;

  historyItems.forEach((item, itemIndex) => {
    const viewed = itemIndex < index;
    const current = isLast && itemIndex === index;

    item.classList.toggle("is-viewed", viewed);

    const status = viewed
      ? "VIEWED"
      : current
        ? "CURRENT"
        : "EMPTY";

    item.textContent =
      `${String(itemIndex + 1).padStart(2, "0")} ${status}`;
  });

  const summaryLabel = scene.querySelector(
    ".scene03a-summary-label"
  );
  const summaryTitle = scene.querySelector(
    "#scene03a-summary-title"
  );
  const summaryDescription = scene.querySelector(
    "#scene03a-summary-description"
  );

  summaryLabel.textContent = isLast
    ? "CONTENTS REACHED"
    : "CONTENTS VIEWED";

  summaryTitle.textContent = isLast
    ? "ONE MORE SCROLL?"
    : "KEEP SCROLLING!";

  summaryDescription.textContent = isLast
    ? "방금 지나온 콘텐츠들을 기억하시나요?"
    : "새로운 콘텐츠가 기다리고 있습니다.";

  // 마지막 콘텐츠에서도 질문으로 이동할 수 있도록 활성화합니다.
  nextButton.disabled = false;
  nextButton.textContent = isLast
    ? "기억 확인하기 →"
    : "다음 콘텐츠 ↓";

  renderVideo();
}

function resetInput() {
  wheelTotal = 0;
  lastWheelTime = 0;
  wheelGestureUsed = false;
  touchStart = null;
  locked = false;

  window.clearTimeout(lockTimer);
  lockTimer = null;
}

function showMemoryCheck() {
  if (!isContentActive() || index !== contents.length - 1) {
    return;
  }

  // 먼저 상태를 바꿔 추가 입력과 플레이어 생성을 차단합니다.
  scene.dataset.state = "memory-check";

  // 대기 중인 영상 로딩과 이전 이벤트를 무효화합니다.
  ++renderVersion;

  resetInput();
  clearPlayer();
  resetMemory();

  phone.hidden = true;
  summary.hidden = true;
  memoryPanel.hidden = false;

  const total = String(contents.length).padStart(2, "0");
  historyCount.textContent = `${total} / ${total}`;

  // 마지막 콘텐츠도 지나왔으므로 모든 기록을 완료 표시합니다.
  historyItems.forEach((item, itemIndex) => {
    item.classList.add("is-viewed");
    item.textContent =
      `${String(itemIndex + 1).padStart(2, "0")} VIEWED`;
  });

  memoryTitle.focus({ preventScroll: true });
}
function showMemoryResult() {
  if (
    !active ||
    scene.hidden ||
    scene.dataset.state !== "memory-check" ||
    !selectedMemoryAnswer
  ) {
    return;
  }

  const answerIndex = 2;
  const answer = contents[answerIndex];

  // 선택값이 실제 선택지 중 하나인지 확인합니다.
  const hasValidSelection = Array.from(memoryInputs).some(
    (input) => input.value === selectedMemoryAnswer
  );

  if (!answer || !hasValidSelection) return;

  const isCorrect = selectedMemoryAnswer === answer.key;

  // 상태를 먼저 바꿔 중복 실행과 콘텐츠 입력을 차단합니다.
  scene.dataset.state = "memory-result";
  memorySubmit.disabled = true;

  // 남아 있는 영상 작업과 재생 확인 타이머를 정리합니다.
  ++renderVersion;
  resetInput();
  clearPlayer();

  phone.hidden = true;
  summary.hidden = true;
  memoryPanel.hidden = true;

  resultTitle.textContent = isCorrect
    ? "맞혔어요!"
    : `세 번째 콘텐츠는 ‘${answer.label}’이었습니다.`;

  const answerNumber = String(answerIndex + 1).padStart(2, "0");

  resultIcon.textContent = answer.icon;
  resultContentLabel.textContent =
    `CONTENT ${answerNumber} / ${answer.key.toUpperCase()}`;
  resultContentTitle.textContent = `${answer.label} 영상`;

  const total = String(contents.length).padStart(2, "0");
  historyCount.textContent = `${total} / ${total}`;

  historyItems.forEach((item, itemIndex) => {
    const content = contents[itemIndex];
    const isAnswer = itemIndex === answerIndex;

    item.classList.remove("is-viewed");
    item.classList.toggle("is-answer", isAnswer);

    const label = document.createElement("span");

    label.textContent =
      `${String(itemIndex + 1).padStart(2, "0")} ` +
      `${content.icon} ${content.label}`;

   // 기존 VIEWED 문구를 남기지 않고 새 내용으로 교체합니다.
    item.replaceChildren(label);

    if (isAnswer) {
      const tag = document.createElement("span");
      tag.className = "scene03a-answer-tag";
      tag.textContent = "ANSWER";
      item.append(tag);
    }
  });

  resultArea.hidden = false;
  resultTitle.focus({ preventScroll: true });

  // 추후 다음 장면이 준비되면 #scene03a-result-next의
  // disabled를 해제하고, 장면 전환 이벤트를 연결하세요.
  // 이번 단계에서는 이동 이벤트를 등록하지 않습니다.
}
function goNext() {
  if (!isContentActive() || locked) return;

  if (index === contents.length - 1) {
    showMemoryCheck();
    return;
  }

  locked = true;
  wheelGestureUsed = true;
  lastWheelTime = performance.now();
  wheelTotal = 0;

  index += 1;
  updateContent();

  window.clearTimeout(lockTimer);

  lockTimer = window.setTimeout(() => {
    locked = false;
    lockTimer = null;
  }, 800);
}

// 플레이어 바깥의 카드 영역에서 스크롤을 받습니다.
phone.addEventListener("wheel", (event) => {
  if (!isContentActive() || event.ctrlKey) return;

  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
    return;
  }

  if (event.deltaY === 0) return;

  const now = performance.now();

  // 관성 입력이 끊긴 다음에만 새 넘김 동작을 받습니다.
  if (now - lastWheelTime > 300) {
    wheelTotal = 0;
    wheelGestureUsed = false;
  }

  lastWheelTime = now;

  if (event.deltaY < 0) {
    wheelTotal = 0;
    return;
  }

  event.preventDefault();

  if (locked || wheelGestureUsed) return;

  const multiplier =
    event.deltaMode === 1 ? 16 :
    event.deltaMode === 2 ? phone.clientHeight : 1;

  wheelTotal += event.deltaY * multiplier;

  if (wheelTotal >= 100) {
    goNext();
  }
}, { passive: false });

phone.addEventListener("keydown", (event) => {
  if (
    !isContentActive() ||
    document.activeElement !== phone ||
    event.key !== "ArrowDown"
  ) {
    return;
  }

  event.preventDefault();

  if (!event.repeat) {
    goNext();
  }
});

// 스와이프는 iframe 바깥 카드 영역에서 받습니다.
phone.addEventListener("touchstart", (event) => {
  if (!isContentActive() || event.touches.length !== 1) {
    touchStart = null;
    return;
  }

  touchStart = {
    x: event.touches[0].clientX,
    y: event.touches[0].clientY,
  };
}, { passive: true });

phone.addEventListener("touchend", (event) => {
  if (!touchStart || !isContentActive()) return;

  const touch = event.changedTouches[0];

  if (!touch) {
    touchStart = null;
    return;
  }

  const upward = touchStart.y - touch.clientY;
  const sideways = Math.abs(touchStart.x - touch.clientX);

  touchStart = null;

  if (upward >= 60 && upward > sideways) {
    goNext();
  }
}, { passive: true });

phone.addEventListener("touchcancel", () => {
  touchStart = null;
});
nextButton.classList.add("scene03a-next-prominent");
nextButton.addEventListener("click", goNext);

// 라디오 입력의 기본 키보드 조작을 그대로 사용합니다.
memoryPanel.addEventListener("change", (event) => {
  if (
    !active ||
    scene.hidden ||
    scene.dataset.state !== "memory-check"
  ) {
    return;
  }

  if (
    !event.target.matches(
      'input[name="scene03a-memory-answer"]'
    )
  ) {
    return;
  }

  selectedMemoryAnswer = event.target.value;
  memorySubmit.disabled = false;

  // 답변 선택만으로 결과 화면을 열지 않습니다.
});

// 네이티브 버튼이므로 Enter·Space도 click으로 처리됩니다.
memorySubmit.addEventListener("click", showMemoryResult);
// SCENE 3-A 결과 ↔ SCENE 3-B 초기 화면
const scene03b = document.querySelector("#scene-03-b");
const toScene03bButton = scene.querySelector(
  "#scene03a-result-next"
);
const scene03bBackButton = scene03b?.querySelector(
  "#scene03b-back"
);

function updateScene03Header() {
  const sceneNumber = document.querySelector("#scene-number");

  if (sceneNumber) {
    sceneNumber.textContent = "SCENE 03 / 05";
  }
}

function focusScene03Title(element) {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant",
  });

  element?.focus({ preventScroll: true });
}

if (scene03b && toScene03bButton && scene03bBackButton) {
  toScene03bButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      scene.dataset.state !== "memory-result"
    ) {
      return;
    }

    // 숨기기 전에 결과 보존 표시를 설정합니다.
    scene.dataset.preserveResult = "true";

    ++renderVersion;
    resetInput();
    clearPlayer();

    scene03b.dataset.state = "initial";
    scene.hidden = true;
    scene03b.hidden = false;

    updateScene03Header();

    focusScene03Title(
      scene03b.querySelector("#scene03b-title")
    );
  });

  scene03bBackButton.addEventListener("click", () => {
    if (scene03b.hidden) return;

    // SCENE 3-A의 결과를 초기화하지 않고 다시 표시합니다.
    scene.dataset.preserveResult = "true";

    scene03b.hidden = true;
    scene.hidden = false;

    updateScene03Header();

    focusScene03Title(
      scene.querySelector("#scene03a-result-title")
    );
  });
} else {
  console.warn(
    "SCENE 3-B: 장면 영역과 이전·다음 버튼의 ID를 확인해주세요."
  );
}
function syncVisibility() {
  const visible = !scene.hidden;

  if (visible && !active) {
    active = true;

    const keepResult =
      scene.dataset.preserveResult === "true" &&
      scene.dataset.state === "memory-result";

    delete scene.dataset.preserveResult;

    // SCENE 3-B에서 돌아왔다면 결과와 답변을 그대로 유지합니다.
    if (keepResult) {
      resetInput();
      return;
    }

    // SCENE 2에서 새로 들어오면 기존처럼 처음부터 시작합니다.
    index = 0;

    resetInput();
    resetMemory();
    updateContent();
    return;
  }

  if (!visible) {
    active = false;
    ++renderVersion;

    // 숨겨진 동안에는 입력과 영상 재생을 정리합니다.
    resetInput();
    clearPlayer();
    lastCanEmbed = null;

    const keepResult =
      scene.dataset.preserveResult === "true" &&
      scene.dataset.state === "memory-result";

    // SCENE 3-B로 이동하는 경우에만 결과를 보존합니다.
    if (keepResult) return;

    delete scene.dataset.preserveResult;
    resetMemory();
  }
}

new MutationObserver(syncVisibility).observe(scene, {
  attributes: true,
  attributeFilter: ["hidden"],
});

new ResizeObserver(() => {
  // 질문 중에는 화면 크기를 바꿔도 영상을 다시 만들지 않습니다.
  if (!isContentActive()) return;

  const canEmbed = host.parentElement.clientWidth >= 200;

  if (canEmbed !== lastCanEmbed) {
    renderVideo();
  }
}).observe(host.parentElement);

window.addEventListener("pagehide", () => {
  active = false;
  ++renderVersion;

  resetInput();
  clearPlayer();
  resetMemory();
});

window.addEventListener("pageshow", syncVisibility);

syncVisibility();
})();
// SCENE 3-B: 모든 앱 자유 탐색
(() => {
  const scene = document.querySelector("#scene-03-b");
  if (!scene) return;

  const startButton = scene.querySelector("#scene03b-start");
  const appGrid = scene.querySelector("#scene03b-app-grid");
  const apps = scene.querySelectorAll(".scene03b-app");
  const phoneLabel = scene.querySelector("#scene03b-phone-label");

  const messagePanel = scene.querySelector("#scene03b-message");
  const messageTitle = scene.querySelector("#scene03b-message-title");
  const messageHome = scene.querySelector("#scene03b-message-home");

  const appCount = scene.querySelector("#scene03b-app-count");
  const currentGoal = scene.querySelector("#scene03b-current-goal");
  const activityLog = scene.querySelector("#scene03b-activity-log");

  const required = [
    startButton, appGrid, phoneLabel,
    messagePanel, messageTitle, messageHome,
    appCount, currentGoal, activityLog,
  ];

  if (required.some((element) => !element) || apps.length !== 6) {
    console.warn("SCENE 3-B: 기존 HTML의 ID를 확인해주세요.");
    return;
  }

  const screen = phoneLabel.parentElement;
  // STATE 05: 목적 회상 화면
const purposeCopy = scene.querySelector(".scene03b-purpose-copy");
const sceneDescription = scene.querySelector(".scene03b-description");

if (!purposeCopy || !sceneDescription) {
  console.warn("SCENE 3-B: 목적 안내 영역을 확인해주세요.");
  return;
}

const initialDescription = sceneDescription.textContent.trim();
let selectedPurpose = null;

// 원래 목적을 대신할 가림 영역
const hiddenPurpose = document.createElement("div");
hiddenPurpose.id = "scene03b-hidden-purpose";
hiddenPurpose.hidden = true;
hiddenPurpose.innerHTML = `
  <div class="scene03b-purpose-lock">
    <span aria-hidden="true">🔒</span>
    <strong>HIDDEN UNTIL ANSWER</strong>
  </div>
  <p>처음 목적을 떠올려 보세요.</p>
`;
purposeCopy.after(hiddenPurpose);


// 질문 영역
const recallPanel = document.createElement("section");
recallPanel.id = "scene03b-recall";
recallPanel.hidden = true;
recallPanel.setAttribute("aria-labelledby", "scene03b-recall-title");

recallPanel.innerHTML = `
  <p class="scene03b-recall-label">WAIT A SECOND!</p>

  <h2 id="scene03b-recall-title" tabindex="-1">
    처음 스마트폰을 켠 이유가 무엇이었나요?
  </h2>

  <p class="scene03b-recall-description">
    가장 먼저 하려고 했던 행동을 선택해주세요.
  </p>

  <fieldset
    class="scene03b-recall-options"
    aria-labelledby="scene03b-recall-title"
  >
    <label>
      <input type="radio" name="scene03b-purpose-answer" value="message">
      <span>친구의 메시지 확인하기</span>
    </label>

    <label>
      <input type="radio" name="scene03b-purpose-answer" value="social">
      <span>SNS 게시물 보기</span>
    </label>

    <label>
      <input type="radio" name="scene03b-purpose-answer" value="video">
      <span>영상 콘텐츠 보기</span>
    </label>

    <label>
      <input type="radio" name="scene03b-purpose-answer" value="shop">
      <span>옷 쇼핑하기</span>
    </label>

    <label>
      <input type="radio" name="scene03b-purpose-answer" value="music">
      <span>음악 듣기</span>
    </label>

    <label>
      <input type="radio" name="scene03b-purpose-answer" value="web">
      <span>궁금한 정보 검색하기</span>
    </label>
  </fieldset>

  <p id="scene03b-recall-status" role="status"></p>
`;
screen.append(recallPanel);
// STATE 05: 답변 확인 버튼
const recallSubmit = document.createElement("button");
recallSubmit.type = "button";
recallSubmit.id = "scene03b-recall-submit";
recallSubmit.textContent = "결과 확인하기 →";
recallSubmit.disabled = true;

recallPanel.querySelector("#scene03b-recall-status")
  .before(recallSubmit);

// 원래 목적 정보
const originalPurpose = {
  key: "message",
  label: "친구의 메시지 확인하기",
};

const purposeLabels = {
  message: "친구의 메시지 확인하기",
  social: "SNS 게시물 보기",
  video: "영상 콘텐츠 보기",
  shop: "옷 쇼핑하기",
  music: "음악 듣기",
  web: "궁금한 정보 검색하기",
};

const activityIcons = {
  message: "💬",
  social: "📸",
  video: "▶",
  shop: "🛍️",
  music: "🎵",
  web: "🌐",
};

// STATE 06: 실제 이동 기록과 결과
const purposeResult = document.createElement("section");
purposeResult.id = "scene03b-purpose-result";
purposeResult.hidden = true;
purposeResult.setAttribute(
  "aria-labelledby",
  "scene03b-purpose-result-title"
);

purposeResult.innerHTML = `
  <p class="scene03b-result-label">YOUR ACTIVITY</p>

  <h2 id="scene03b-purpose-result-title" tabindex="-1"></h2>

  <p id="scene03b-purpose-answer-summary"></p>

  <ol
    id="scene03b-result-path"
    aria-label="실제로 열어 본 앱 순서"
  ></ol>

  <p class="scene03b-result-reflection">
    처음 목적에서 다른 화면으로, 나의 관심은 어떻게 이동했나요?
  </p>

  <button type="button"
    id="scene03b-continue"
    disabled>
    CONTINUE ↗
  </button>

  <p class="scene03b-result-next-note">
    다음 체험 준비 중입니다.
  </p>
`;

screen.append(purposeResult);

recallSubmit.addEventListener("click", showPurposeResult);

  // 기존 가운데 화면 안에 공통 홈 버튼을 추가합니다.
  let allHome = scene.querySelector("#scene03b-all-home");

  if (!allHome) {
    allHome = document.createElement("button");
    allHome.type = "button";
    allHome.id = "scene03b-all-home";
    allHome.textContent = "← 앱 홈으로";
    allHome.hidden = true;
    phoneLabel.after(allHome);
  }

  // MESSAGE를 제외한 앱들이 사용할 화면입니다.
  let appContent = scene.querySelector("#scene03b-app-content");

  if (!appContent) {
    appContent = document.createElement("section");
    appContent.id = "scene03b-app-content";
    appContent.tabIndex = -1;
    appContent.hidden = true;
    screen.append(appContent);
  }

  let logEntry = activityLog.querySelector(".scene03b-log-entry");

  if (!logEntry) {
    logEntry = document.createElement("p");
    logEntry.className = "scene03b-log-entry";
    activityLog.append(logEntry);
  }

  const appNames = {
    message: "MESSAGE",
    video: "VIDEO",
    social: "SOCIAL",
    shop: "SHOP",
    music: "MUSIC",
    web: "WEB",
  };

  // 기존 SCENE 3-A에서 사용한 영상 ID입니다.
  const videos = [
    { title: "고양이 영상", id: "6qeQNYLBIWU" },
    { title: "여행 영상", id: "otutUUlYS4E" },
    { title: "운동 영상", id: "F-Jd4kI6rdM" },
  ];

  const musicVideo = {
    title: "음악 영상",
    id: "to3sjq-CAvA",
  };

// 사진·계정·문구는 체험용 게시물입니다.
// 계정명은 사진 촬영자나 실제 게시자를 뜻하지 않습니다.
const posts = [
  {
    id: "cat",
    user: "cat_is_my_boss",
    time: "12분 전",
    photo: "photo-1514888286974-6c03e2ca1dba",
    alt: "고양이 사진",
    caption: "우리 집에서 월세 안 내는 사람이 제일 당당함.",
    likes: 128,
    comment: "집주인님 오늘도 귀여우시네요",
  },
  {
    id: "coffee",
    user: "one_more_latte",
    time: "28분 전",
    photo: "photo-1495474472287-4d71bcdd2085",
    alt: "커피와 커피 도구",
    caption: "잠을 줄인 게 아니라 커피와의 시간을 늘린 겁니다 ☕",
    likes: 76,
    comment: "오늘도 커피로 부팅 완료",
  },
  {
    id: "food",
    user: "fork_before_talk",
    time: "47분 전",
    photo: "photo-1504674900247-0877df9cc836",
    alt: "먹음직스럽게 차려진 음식",
    caption: "사진 한 장만 찍고 먹자고 했는데 36장 찍음.",
    likes: 243,
    comment: "그래서 음식은 따뜻했나요ㅋㅋ",
  },
  {
    id: "trip",
    user: "weekend_escape",
    time: "1시간 전",
    photo: "photo-1476514525535-07fb3b4ae5f1",
    alt: "산과 호수가 있는 풍경",
    caption: "여행 사진 정리하다가 다음 여행 검색하는 사람 = 나",
    likes: 314,
    comment: "사진만 봐도 잠깐 여행한 기분",
  },
  {
    id: "books",
    user: "page_not_found_",
    time: "2시간 전",
    photo: "photo-1481627834876-b7833e8f5570",
    alt: "책이 가득한 공간",
    caption: "읽고 싶은 책과 읽은 책 사이에는 꽤 큰 시차가 있다.",
    likes: 92,
    comment: "책 사는 취미와 읽는 취미는 별개죠",
  },
  {
    id: "plant",
    user: "leaf_me_alone",
    time: "3시간 전",
    photo: "photo-1497250681960-ef046c08a56e",
    alt: "초록 식물과 잎",
    caption: "이번에는 진짜 잘 키워볼게. 일단 이름부터 지었다 🌿",
    likes: 65,
    comment: "이름 지으면 가족이죠",
  },
  {
    id: "outside",
    user: "just_a_small_walk",
    time: "5시간 전",
    photo: "photo-1500530855697-b586d89ba3ee",
    alt: "야외 자연 풍경",
    caption: "잠깐 바람 쐬러 나왔는데 생각보다 오래 밖에 있었던 날.",
    likes: 187,
    comment: "이런 날씨에는 그냥 걷게 됨",
  },
  {
    id: "sea",
    user: "blue_for_today",
    time: "어제",
    photo: "photo-1518837695005-2083093ee35b",
    alt: "바다와 파도",
    caption: "오늘 할 일: 파도 보기. 내일 할 일: 오늘 찍은 파도 보기.",
    likes: 421,
    comment: "파도 소리까지 들리는 것 같아요",
  },
];

const shopCategories = [
  ["new", "NEW 5days 5%"],
  ["best", "BEST"],
  ["all", "All"],
  ["outer", "Outer"],
  ["top", "Top"],
  ["pants", "Pants"],
  ["skirt", "Skirt"],
  ["shoes", "Shoes"],
  ["bag", "Bag"],
  ["acc", "Acc"],
];

// 카테고리별 대표 이미지입니다.
// 상품마다 다른 사진을 사용하려면 아래 products 생성 후
// 해당 상품의 image 값을 개별 사진 주소로 바꿀 수 있습니다.
const shopCatalog = [
  {
    category: "outer",
    photo: "photo-1544022613-e87ca75a784a",
    sizes: ["FREE", "S", "M"],
    names: [
      "울 헤비 하프 코트",
      "필드 퀼팅 재킷",
      "소프트 부클 재킷",
      "클래식 싱글 블레이저",
      "코듀로이 칼라 점퍼",
      "라이트 패딩 베스트",
    ],
    prices: [155000, 138000, 119000, 98000, 89000, 69000],
  },
  {
    category: "top",
    photo: "photo-1521572163474-6864f9cf17ab",
    sizes: ["FREE", "S", "M"],
    names: [
      "소프트 코튼 티",
      "데일리 스트라이프 티",
      "라운드 울 니트",
      "버터 골지 슬리브",
      "옥스퍼드 루즈 셔츠",
      "브이넥 캐시 가디건",
    ],
    prices: [24000, 32000, 58000, 29000, 49000, 64000],
  },
  {
    category: "pants",
    photo: "photo-1542272604-787c3835535d",
    sizes: ["S", "M", "L"],
    names: [
      "클라우드 와이드 데님",
      "핀턱 코튼 팬츠",
      "스트레이트 생지 데님",
      "윈터 기모 슬랙스",
      "이지 밴딩 팬츠",
      "브러시 코듀로이 팬츠",
    ],
    prices: [56000, 48000, 59000, 62000, 39000, 54000],
  },
  {
    category: "skirt",
    photo: "photo-1583496661160-fb5886a0aaaa",
    sizes: ["S", "M", "L"],
    names: [
      "플리츠 롱 스커트",
      "미니멀 H라인 스커트",
      "데님 미디 스커트",
      "소프트 니트 스커트",
      "체크 랩 스커트",
      "새틴 플레어 스커트",
    ],
    prices: [49000, 42000, 54000, 46000, 58000, 52000],
  },
  {
    category: "shoes",
    photo: "photo-1543163521-1bf539c55dd2",
    sizes: ["230", "235", "240", "245", "250"],
    names: [
      "클래식 레더 로퍼",
      "라운드 메리제인",
      "슬림 앵클 부츠",
      "데일리 코트 스니커즈",
      "스웨이드 플랫",
      "버클 스트랩 슈즈",
    ],
    prices: [69000, 58000, 89000, 64000, 59000, 72000],
  },
  {
    category: "bag",
    photo: "photo-1553062407-98eeb64c6a62",
    sizes: ["ONE SIZE"],
    names: [
      "소프트 데일리 숄더백",
      "미니 스퀘어 크로스백",
      "코튼 마켓 토트",
      "라이트 나일론 백팩",
      "스웨이드 버킷백",
      "포켓 보스턴백",
    ],
    prices: [52000, 46000, 29000, 59000, 68000, 64000],
  },
  {
    category: "acc",
    photo: "photo-1611652022419-a9419f74343d",
    sizes: ["ONE SIZE"],
    names: [
      "미니 펄 네크리스",
      "실버 레이어드 링",
      "데일리 볼 이어링",
      "울 블렌드 머플러",
      "클래식 레더 벨트",
      "리브 니트 비니",
    ],
    prices: [24000, 18000, 16000, 32000, 29000, 22000],
  },
];

const products = shopCatalog.flatMap((group) => {
  return group.names.map((name, index) => ({
    id: `${group.category}-${index + 1}`,
    category: group.category,
    name,
    price: group.prices[index],
    colors: ["크림", "차콜", "브라운"],
    sizes: group.sizes,
    isNew: index === 0,
    isBest: index === 1,
    image:
      `https://images.unsplash.com/${group.photo}` +
      "?auto=format&fit=crop&w=700&q=80",
  }));
});

const shopState = {
  category: "new",
  sort: "default",
  query: "",
  view: "list",
  productId: null,
};

function shopPrice(product) {
  return product.isNew
    ? Math.round(product.price * 0.95)
    : product.price;
}

function shopMoney(value) {
  return `${value.toLocaleString("ko-KR")}원`;
}

function shopCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

  const searchData = [
    { title: "주말 산책", text: "가까운 공원에서 쉬어가는 산책 이야기입니다." },
    { title: "고양이의 하루", text: "햇볕 아래 쉬는 고양이의 일상입니다." },
    { title: "오늘의 음식", text: "집에서 즐기기 좋은 메뉴 이야기입니다." },
    { title: "음악과 휴식", text: "잠시 쉬면서 즐기는 음악 이야기입니다." },
  ];

  let sceneIsActive = false;
  let currentApp = null;
  let activity = [];
  let cart = [];
  Object.assign(shopState, {
  category: "new",
  sort: "default",
  query: "",
  view: "list",
  productId: null,
});
const socialStates = new Map();
let socialCommentId = 0;

  function setStartText(text) {
    const label = startButton.querySelector("span");
    if (label) label.textContent = text;
  }

  // 시작 버튼 대신 클릭할 필요 없는 안내 문구를 표시합니다.
  const startGuide = document.createElement("p");
  startGuide.id = "scene03b-start-guide";
  startGuide.textContent = "가운데 앱을 눌러 시작해보세요.";

  startButton.before(startGuide);

  function updateActivity() {
    const state = scene.dataset.state;
    const isRecall = state === "recall";
    const isResult = state === "purpose-result";
    const canFinish = activity.length >= 2;

    // 처음에만 안내 문구를 표시합니다.
    startGuide.hidden =
      activity.length > 0 || isRecall || isResult;

    // 버튼은 탐색 마무리와 이후 상태 표시용으로 유지합니다.
    startButton.hidden =
      !canFinish && !isRecall && !isResult;

    startButton.removeAttribute("aria-disabled");
    startButton.removeAttribute("title");

    if (isResult) {
      startButton.disabled = true;
      setStartText("PURPOSE REVEALED");
    } else if (isRecall) {
      startButton.disabled = true;
      setStartText("WAITING FOR ANSWER...");
    } else if (canFinish) {
      startButton.disabled = false;
      setStartText("탐색 마치기 →");
    } else {
      startButton.disabled = true;
      setStartText("탐색 중");
    }

    appCount.textContent =
      String(activity.length).padStart(2, "0");

    appCount.setAttribute(
      "aria-label",
      `앱을 연 횟수 ${activity.length}회`
    );

    currentGoal.textContent = "CHECK MESSAGE";
    activityLog.hidden = activity.length === 0;

    logEntry.textContent = activity.map((key, index) => {
      return (
        `${String(index + 1).padStart(2, "0")} / ` +
        appNames[key]
      );
    }).join("\n");
  }

  function clearScreens() {
    videoUI.currentId = null;
appContent.classList.remove("scene03b-video-active");
    stopMusicSimulation();
appContent.classList.remove("scene03b-music-active");
  cancelWebSearch();
  appContent.classList.remove("scene03b-web-active");

  // 이 아래의 기존 코드는 그대로 유지합니다.
    messagePanel.hidden = true;

    // iframe 제거로 영상과 음악 재생도 종료합니다.
    appContent.replaceChildren();
    appContent.hidden = true;

    // 이전 단계의 SOCIAL 영역이 남아 있다면 숨깁니다.
    const oldSocial = scene.querySelector("#scene03b-social");
    if (oldSocial) oldSocial.hidden = true;
  }

  function resetScene03b() {
    selectedPurpose = null;

recallPanel.hidden = true;
hiddenPurpose.hidden = true;
purposeCopy.hidden = false;


sceneDescription.textContent = initialDescription;

recallPanel.querySelectorAll('input[type="radio"]')
  .forEach((input) => {
    input.checked = false;
  });

recallPanel.querySelector("#scene03b-recall-status").textContent = "";
    currentApp = null;
    activity = [];
    webRecent = [];
webPages = [];
webMode = "all";
    cart = [];
    resetVideoUI();
    resetMusicState();
    socialStates.clear();
socialCommentId = 0;

    clearScreens();

    scene.dataset.state = "initial";
    appGrid.hidden = false;
    allHome.hidden = true;
    phoneLabel.textContent = "YOUR PHONE / HOME";

    // 처음부터 모든 앱을 자유롭게 선택할 수 있습니다.
    apps.forEach((app) => {
      app.disabled = false;
      app.removeAttribute("aria-disabled");
    });

    startButton.disabled = false;
    startButton.removeAttribute("aria-disabled");
    startButton.removeAttribute("title");
    setStartText("START CHECKING");

    // 메시지 하단의 기존 홈 버튼은 숨깁니다.
messageHome.hidden = true;

    updateActivity();
  }

  function showHome() {
  if (
  scene.dataset.state === "recall" ||
  scene.dataset.state === "purpose-result"
) {
  return;
}
    if (!sceneIsActive || scene.hidden) return;

    clearScreens();

    currentApp = null;
    scene.dataset.state = "home-returned";
    appGrid.hidden = false;
    allHome.hidden = true;
    phoneLabel.textContent = "YOUR PHONE / HOME";

    updateActivity();
    apps[0].focus({ preventScroll: true });
  }

  function addHeading(title, description) {
    const heading = document.createElement("h2");
    heading.className = "scene03b-demo-title";
    heading.textContent = title;

    const note = document.createElement("p");
    note.className = "scene03b-demo-note";
    note.textContent = description;

    appContent.append(heading, note);
  }

  function makeButton(text, action, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "scene03b-demo-button";
    button.textContent = text;
    button.dataset.action = action;

    if (index !== undefined) {
      button.dataset.index = String(index);
    }

    return button;
  }

  function makeList() {
    const list = document.createElement("div");
    list.className = "scene03b-demo-list";
    appContent.append(list);
    return list;
  }

  function addStatus(text = "") {
    const status = document.createElement("p");
    status.id = "scene03b-demo-status";
    status.className = "scene03b-demo-status";
    status.setAttribute("role", "status");
    status.textContent = text;
    appContent.append(status);
  }

  function addMediaSlot() {
    const slot = document.createElement("div");
    slot.id = "scene03b-demo-media";
    slot.className = "scene03b-demo-media";
    appContent.append(slot);
  }

  function embedVideo(video) {
    const slot = appContent.querySelector("#scene03b-demo-media");
    if (!slot) return;

    const iframe = document.createElement("iframe");
    iframe.title = video.title;
    iframe.src =
      `https://www.youtube.com/embed/${video.id}` +
      "?playsinline=1&controls=1&autoplay=0";

    iframe.allow =
      "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";

    slot.replaceChildren(iframe);

    const status = appContent.querySelector("#scene03b-demo-status");
    if (status) {
      status.textContent =
        "플레이어 안의 재생 버튼을 눌러 이 화면에서 재생하세요.";
    }
  }
// VIDEO 화면 상태
const videoUI = {
  view: "home",
  category: "전체",
  query: "",
  currentId: null,
  saved: new Set(),
  liked: new Set(),
  history: [],
};

function resetVideoUI() {
  videoUI.view = "home";
  videoUI.category = "전체";
  videoUI.query = "";
  videoUI.currentId = null;
  videoUI.saved.clear();
  videoUI.liked.clear();
  videoUI.history = [];
}

function videoCategory(video) {
  const index = videos.findIndex((item) => item.id === video.id);
  return ["고양이", "여행", "운동"][index] || "기타";
}

function filteredVideos() {
  let list = [...videos];

  if (videoUI.view === "saved") {
    list = list.filter((video) => videoUI.saved.has(video.id));
  }

  if (videoUI.view === "history") {
    list = videoUI.history
      .map((id) => videos.find((video) => video.id === id))
      .filter(Boolean);
  }

  if (videoUI.category !== "전체") {
    list = list.filter(
      (video) => videoCategory(video) === videoUI.category
    );
  }

  const query = videoUI.query.trim().toLocaleLowerCase();

  return list.filter((video) => {
    return `${video.title} ${videoCategory(video)}`
      .toLocaleLowerCase()
      .includes(query);
  });
}

function videoCardsMarkup(list) {
  if (!list.length) {
    return '<p class="video-empty">표시할 영상이 없습니다.</p>';
  }

  return list.map((video) => `
    <article class="video-card">
      <button type="button"
        class="video-card-open"
        data-action="video-open"
        data-video-id="${video.id}">

        <div class="video-thumbnail">
          <img
            src="https://i.ytimg.com/vi/${video.id}/hqdefault.jpg"
            alt="${video.title} 썸네일"
            loading="lazy">
          <span class="video-thumbnail-play" aria-hidden="true">▶</span>
        </div>

        <span class="video-card-title">${video.title}</span>
      </button>

      <div class="video-card-bottom">
        <span>${videoCategory(video)} · YouTube 영상</span>

        <button type="button"
          data-action="video-save"
          data-video-id="${video.id}"
          aria-label="${video.title} 나중에 보기"
          aria-pressed="${videoUI.saved.has(video.id)}">
          ${videoUI.saved.has(video.id) ? "✓ 저장됨" : "+ 나중에"}
        </button>
      </div>
    </article>
  `).join("");
}

function updateVideoButtons() {
  appContent.querySelectorAll('[data-action="video-save"]')
    .forEach((button) => {
      const saved = videoUI.saved.has(button.dataset.videoId);
      button.setAttribute("aria-pressed", String(saved));
      button.textContent = saved ? "✓ 저장됨" : "+ 나중에";
    });

  appContent.querySelectorAll('[data-action="video-like"]')
    .forEach((button) => {
      const liked = videoUI.liked.has(button.dataset.videoId);
      button.setAttribute("aria-pressed", String(liked));
      button.textContent = liked ? "♥ 좋아요 취소" : "♡ 좋아요";
    });

  const count = appContent.querySelector("[data-video-saved-count]");
  if (count) count.textContent = videoUI.saved.size;
}

function renderVideo() {
  appContent.replaceChildren();
  appContent.classList.add("scene03b-video-active");

  const current = videos.find(
    (video) => video.id === videoUI.currentId
  );

  const list = current
    ? videos.filter((video) => video.id !== current.id)
    : filteredVideos();

  const shell = document.createElement("div");
  shell.className = "video-site";

  shell.innerHTML = `
    <header class="video-site-header">
      <button type="button"
        class="video-site-logo"
        data-action="video-home">
        <span aria-hidden="true">▶</span> TMI Tube
      </button>

      <form id="scene03b-video-search" class="video-site-search">
        <input type="search"
          name="query"
          maxlength="100"
          placeholder="영상 검색"
          aria-label="영상 검색">
        <button type="submit" aria-label="검색">⌕</button>
      </form>
    </header>

    <nav class="video-site-nav" aria-label="영상 목록">
      <button type="button"
        data-action="video-view"
        data-view="home"
        aria-pressed="${videoUI.view === "home"}">⌂ 홈</button>

      <button type="button"
        data-action="video-view"
        data-view="saved"
        aria-pressed="${videoUI.view === "saved"}">
        + 나중에 볼 영상
        <span data-video-saved-count>${videoUI.saved.size}</span>
      </button>

      <button type="button"
        data-action="video-view"
        data-view="history"
        aria-pressed="${videoUI.view === "history"}">
        ↺ 열어본 영상
      </button>
    </nav>

    ${current ? `
      <section class="video-watch">
        <button type="button"
          class="video-back"
          data-action="video-list">
          ← 목록으로
        </button>

        <div id="scene03b-video-player"></div>

        <h2 class="video-watch-title" tabindex="-1">
          ${current.title}
        </h2>

        <p class="video-watch-source">
          YouTube 공식 임베드 플레이어
        </p>

        <div class="video-watch-actions">
          <button type="button"
            data-action="video-like"
            data-video-id="${current.id}">
            ♡ 좋아요
          </button>

          <button type="button"
            data-action="video-save"
            data-video-id="${current.id}">
            + 나중에
          </button>

          <a
            href="https://www.youtube.com/watch?v=${current.id}"
            target="_blank"
            rel="noopener noreferrer">
            원본 영상 ↗
          </a>
        </div>

        <p class="video-play-note">
          자동으로 시작되지 않으면 플레이어 안의 재생 버튼을 눌러주세요.
        </p>

        <h3 class="video-section-title">다른 영상</h3>
      </section>
    ` : `
      <div class="video-category-bar">
        ${["전체", "고양이", "여행", "운동"].map((category) => `
          <button type="button"
            data-action="video-category"
            data-category="${category}"
            aria-pressed="${videoUI.category === category}">
            ${category}
          </button>
        `).join("")}
      </div>

      <h2 class="video-section-title">
        ${videoUI.view === "saved"
          ? "나중에 볼 영상"
          : videoUI.view === "history"
            ? "열어본 영상"
            : "추천 영상"}
      </h2>
    `}

    <div class="video-card-grid">
      ${videoCardsMarkup(list)}
    </div>
  `;

  appContent.append(shell);

  shell.querySelector('input[name="query"]').value = videoUI.query;

  if (current) {
    const iframe = document.createElement("iframe");

    iframe.title = current.title;
    iframe.src =
      `https://www.youtube.com/embed/${current.id}` +
      "?playsinline=1&controls=1&autoplay=1";

    iframe.allow =
      "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";

    shell.querySelector("#scene03b-video-player").append(iframe);
  }

  shell.querySelectorAll(".video-thumbnail img").forEach((image) => {
    image.addEventListener("error", () => {
      image.hidden = true;
    }, { once: true });
  });

  updateVideoButtons();
}

function handleVideoAction(button) {
  const action = button.dataset.action;
  const id = button.dataset.videoId;

  if (action === "video-like") {
    if (videoUI.liked.has(id)) {
      videoUI.liked.delete(id);
    } else {
      videoUI.liked.add(id);
    }

// 플레이어를 다시 만들지 않고 버튼만 갱신합니다.
    updateVideoButtons();
    return;
  }

  if (action === "video-save") {
    if (videoUI.saved.has(id)) {
      videoUI.saved.delete(id);
    } else {
      videoUI.saved.add(id);
    }

// 재생 중인 영상을 멈추지 않고 저장 표시만 갱신합니다.
    if (videoUI.currentId || videoUI.view !== "saved") {
      updateVideoButtons();
    } else {
      renderVideo();
    }

    return;
  }

  if (action === "video-open") {
    if (!videos.some((video) => video.id === id)) return;

    videoUI.currentId = id;
    videoUI.history = [
      id,
      ...videoUI.history.filter((item) => item !== id),
    ];
  }

  if (action === "video-home") {
    videoUI.currentId = null;
    videoUI.view = "home";
    videoUI.category = "전체";
    videoUI.query = "";
  }

  if (action === "video-list") {
    videoUI.currentId = null;
  }

  if (action === "video-view") {
    videoUI.currentId = null;
    videoUI.view = button.dataset.view;
    videoUI.category = "전체";
    videoUI.query = "";
  }

  if (action === "video-category") {
    videoUI.currentId = null;
    videoUI.category = button.dataset.category;
  }

  renderVideo();
  appContent.scrollTop = 0;

  const title = appContent.querySelector(".video-watch-title");
  if (title) title.focus({ preventScroll: true });
}

// VIDEO 안의 검색
appContent.addEventListener("submit", (event) => {
  if (event.target.id !== "scene03b-video-search") return;

  event.preventDefault();

  if (
    scene.hidden ||
    !sceneIsActive ||
    currentApp !== "video"
  ) {
    return;
  }

  videoUI.query =
    event.target.querySelector('input[name="query"]').value.trim();

  videoUI.currentId = null;

  renderVideo();

  appContent.querySelector('input[name="query"]')
    ?.focus({ preventScroll: true });
});

 // SNS 버튼에 사용할 인라인 SVG입니다.
const socialIcons = {
  like: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>',
  comment: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a9 9 0 1 1-4.2-7.6A9 9 0 0 1 21 11.5Z"/><path d="m17 18 4 3-1-6"/></svg>',
  repost: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3-3m3 3-3 3M20 16H7l3 3m-3-3 3-3M4 8v5m16 3v-5"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9L2 9 22 2Zm0 0L11 13"/></svg>',
  save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v19l-7-5-7 5V3Z"/></svg>',
  more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
};

function getSocialState(post) {
  if (!socialStates.has(post.id)) {
    socialStates.set(post.id, {
      liked: false,
      saved: false,
      reposted: false,
      followed: false,
      commentsOpen: false,
      shareOpen: false,
      menuOpen: false,
      comments: [{
        id: `seed-${post.id}`,
        user: "passing_by",
        text: post.comment,
        mine: false,
      }],
    });
  }

  return socialStates.get(post.id);
}

function makeSocialButton(icon, label, action, postId) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "scene03b-social-button";
  button.dataset.action = action;
  button.dataset.postId = postId;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.innerHTML = socialIcons[icon];
  return button;
}

function refreshSocialPost(post) {
  const card = appContent.querySelector(
    `[data-social-post="${post.id}"]`
  );
  if (!card) return;

  const state = getSocialState(post);

  const toggles = [
    ["social-like", state.liked, "좋아요", "좋아요 취소"],
    ["social-save", state.saved, "저장", "저장 취소"],
    ["social-repost", state.reposted, "리포스트", "리포스트 취소"],
  ];

  toggles.forEach(([action, pressed, offLabel, onLabel]) => {
    const button = card.querySelector(`[data-action="${action}"]`);
    button.setAttribute("aria-pressed", String(pressed));
    button.setAttribute("aria-label", pressed ? onLabel : offLabel);
    button.title = pressed ? onLabel : offLabel;
  });

  card.querySelector(".scene03b-social-likes").textContent =
    `좋아요 ${post.likes + Number(state.liked)}개`;

  const follow = card.querySelector('[data-action="social-follow"]');
  follow.textContent = state.followed ? "팔로잉" : "팔로우";
  follow.setAttribute("aria-pressed", String(state.followed));

  const commentButton = card.querySelector(
    '[data-action="social-comments"]'
  );
  commentButton.setAttribute(
    "aria-expanded",
    String(state.commentsOpen)
  );

  card.querySelector(".scene03b-social-comment-summary").textContent =
    `댓글 ${state.comments.length}개 ${state.commentsOpen ? "접기" : "보기"}`;

  card.querySelector(".scene03b-social-comments").hidden =
    !state.commentsOpen;

  card.querySelector(".scene03b-social-share").hidden =
    !state.shareOpen;

  card.querySelector(".scene03b-social-menu").hidden =
    !state.menuOpen;

  card.querySelector('[data-action="social-share"]')
    .setAttribute("aria-expanded", String(state.shareOpen));

  card.querySelector('[data-action="social-more"]')
    .setAttribute("aria-expanded", String(state.menuOpen));

  const list = card.querySelector(".scene03b-social-comment-list");
  list.replaceChildren();

  state.comments.forEach((comment) => {
    const row = document.createElement("div");
    row.className = "scene03b-social-comment";

    const text = document.createElement("p");
    const user = document.createElement("strong");
    user.textContent = comment.user;

    // 사용자 댓글은 HTML로 해석하지 않고 텍스트로 넣습니다.
    text.append(user, document.createTextNode(` ${comment.text}`));
    row.append(text);

    if (comment.mine) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "삭제";
      remove.dataset.action = "social-delete";
      remove.dataset.postId = post.id;
      remove.dataset.commentId = comment.id;
      row.append(remove);
    }

    list.append(row);
  });
}

function renderSocial() {
  addHeading(
    "SOCIAL",
    "가상 계정으로 구성한 체험용 피드입니다. 사진: Unsplash"
  );

  const feed = document.createElement("div");
  feed.className = "scene03b-social-feed";

  posts.forEach((post) => {
    const card = document.createElement("article");
    card.className = "scene03b-social-post";
    card.dataset.socialPost = post.id;

    const photoUrl =
      `https://images.unsplash.com/${post.photo}` +
      "?auto=format&fit=crop&w=1000&q=80";

    const avatarUrl =
      `https://images.unsplash.com/${post.photo}` +
      "?auto=format&fit=crop&w=96&h=96&q=70";

    // 이 템플릿에는 고정된 게시물 데이터만 사용합니다.
    // 사용자가 입력한 댓글은 아래 별도 처리에서 textContent로 넣습니다.
    card.innerHTML = `
      <header class="scene03b-social-header">
        <img class="scene03b-social-avatar" alt="" loading="lazy">
        <div class="scene03b-social-user">
          <strong></strong>
          <span></span>
        </div>
        <button type="button"
          class="scene03b-social-follow"
          data-action="social-follow"
          data-post-id="${post.id}">
          팔로우
        </button>
      </header>

      <div class="scene03b-social-menu" hidden>
        <p>가상 계정으로 만든 체험용 게시물입니다.</p>
        <a target="_blank" rel="noopener noreferrer">원본 사진 보기 ↗</a>
      </div>

      <div class="scene03b-social-photo-wrap">
        <img class="scene03b-social-photo" loading="lazy">
        <p class="scene03b-social-photo-error" hidden>
          사진을 불러오지 못했습니다. 인터넷 연결을 확인해주세요.
        </p>
      </div>

      <div class="scene03b-social-actions"></div>

      <div class="scene03b-social-body">
        <p class="scene03b-social-likes"></p>
        <p class="scene03b-social-caption"></p>

        <button type="button"
          class="scene03b-social-comment-summary"
          data-action="social-comments"
          data-post-id="${post.id}">
        </button>

        <div class="scene03b-social-comments" hidden>
          <div class="scene03b-social-comment-list"></div>
          <form class="scene03b-social-comment-form"
            data-post-id="${post.id}">
            <input
              name="comment"
              type="text"
              maxlength="300"
              required
              aria-label="댓글 입력"
              placeholder="댓글 달기…">
            <button type="submit">게시</button>
          </form>
        </div>

        <div class="scene03b-social-share" hidden>
          <p>게시물 내용을 복사해 공유할 수 있어요.</p>
          <textarea readonly aria-label="공유할 게시물 내용"></textarea>
          <button type="button"
            data-action="social-copy"
            data-post-id="${post.id}">
            내용 복사
          </button>
        </div>

        <p class="scene03b-social-status" role="status"></p>
      </div>
    `;

    card.querySelector(".scene03b-social-avatar").src = avatarUrl;
    card.querySelector(".scene03b-social-user strong").textContent =
      post.user;
    card.querySelector(".scene03b-social-user span").textContent =
      post.time;

    card.querySelector(".scene03b-social-menu a").href = photoUrl;

    const photo = card.querySelector(".scene03b-social-photo");
    photo.src = photoUrl;
    photo.alt = post.alt;
    photo.addEventListener("error", () => {
      photo.hidden = true;
      card.querySelector(".scene03b-social-photo-error").hidden = false;
    }, { once: true });

    const actions = card.querySelector(".scene03b-social-actions");

    actions.append(
      makeSocialButton("like", "좋아요", "social-like", post.id),
      makeSocialButton("comment", "댓글", "social-comments", post.id),
      makeSocialButton("repost", "리포스트", "social-repost", post.id),
      makeSocialButton("share", "공유", "social-share", post.id),
      makeSocialButton("save", "저장", "social-save", post.id)
    );

    const more = makeSocialButton(
      "more", "게시물 정보", "social-more", post.id
    );
    more.classList.add("scene03b-social-more");
    card.querySelector(".scene03b-social-header").append(more);

    const caption = card.querySelector(".scene03b-social-caption");
    const username = document.createElement("strong");
    username.textContent = post.user;
    caption.append(
      username,
      document.createTextNode(` ${post.caption}`)
    );

    card.querySelector("textarea").value =
      `@${post.user}\n${post.caption}\n\nSNS 체험용 게시물`;

    feed.append(card);
  });

  appContent.append(feed);

  posts.forEach(refreshSocialPost);
}

async function handleSocialAction(button) {
  const post = posts.find((item) => item.id === button.dataset.postId);
  if (!post) return;

  const state = getSocialState(post);
  if (
  currentApp === "video" &&
  button.dataset.action.startsWith("video-")
) {
  handleVideoAction(button);
  return;
}
  const action = button.dataset.action;
  const card = button.closest(".scene03b-social-post");
  if (!card) return;

  const status = card.querySelector(".scene03b-social-status");

  if (action === "social-like") state.liked = !state.liked;
  if (action === "social-save") state.saved = !state.saved;
  if (action === "social-repost") state.reposted = !state.reposted;
  if (action === "social-follow") state.followed = !state.followed;
  if (action === "social-comments") {
    state.commentsOpen = !state.commentsOpen;
  }
  if (action === "social-share") state.shareOpen = !state.shareOpen;
  if (action === "social-more") state.menuOpen = !state.menuOpen;

  if (action === "social-delete") {
    state.comments = state.comments.filter((comment) => {
      return !(
        comment.mine &&
        comment.id === button.dataset.commentId
      );
    });
    status.textContent = "내 댓글을 삭제했습니다.";
  }

  if (action === "social-copy") {
    const textarea = card.querySelector("textarea");

    try {
      await navigator.clipboard.writeText(textarea.value);
      status.textContent = "게시물 내용을 복사했습니다.";
    } catch {
      textarea.focus();
      textarea.select();
      status.textContent =
        "자동 복사가 제한되었습니다. 선택된 내용을 직접 복사해주세요.";
    }

    return;
  }

  refreshSocialPost(post);

  if (action === "social-comments" && state.commentsOpen) {
    card.querySelector('input[name="comment"]')
      .focus({ preventScroll: true });
  }

  if (action === "social-save") {
    status.textContent = state.saved ? "저장했습니다." : "저장을 취소했습니다.";
  }
  if (action === "social-repost") {
    status.textContent = state.reposted
      ? "체험 화면에서 리포스트했습니다."
      : "리포스트를 취소했습니다.";
  }
  if (action === "social-delete") {
    card.querySelector('input[name="comment"]')
      .focus({ preventScroll: true });
  }
}

// 댓글 등록 이벤트는 한 번만 연결합니다.
appContent.addEventListener("submit", (event) => {
  const form = event.target;

  if (!form.matches(".scene03b-social-comment-form")) return;

  event.preventDefault();

  if (
    scene.hidden ||
    !sceneIsActive ||
    currentApp !== "social"
  ) {
    return;
  }

  const post = posts.find((item) => item.id === form.dataset.postId);
  const input = form.querySelector('input[name="comment"]');
  const text = input.value.trim();

  if (!post || !text) return;

  const state = getSocialState(post);

  state.comments.push({
    id: `mine-${++socialCommentId}`,
    user: "you",
    text: text.slice(0, 300),
    mine: true,
  });

  input.value = "";
  refreshSocialPost(post);

  form.closest(".scene03b-social-post")
    .querySelector(".scene03b-social-status")
    .textContent = "댓글을 등록했습니다.";
});
function renderShop() {
  appContent.replaceChildren();

  const store = document.createElement("div");
  store.className = "scene03b-fashion";

  // 아래 템플릿에는 고정된 상품 데이터만 넣습니다.
  store.innerHTML = `
    <header class="fashion-header">
      <div>
        <strong class="fashion-brand">AFTER HOURS</strong>
        <p>가상의 옷장, 오늘의 취향.</p>
      </div>
      <button type="button" data-action="shop-cart">
        BAG <span data-shop-cart-count>${shopCartCount()}</span>
      </button>
    </header>

    <nav class="fashion-categories" aria-label="쇼핑 카테고리">
      ${shopCategories.map(([key, label]) => `
        <button type="button"
          data-action="shop-category"
          data-category="${key}"
          aria-pressed="${shopState.category === key}">
          ${label}
        </button>
      `).join("")}
    </nav>

    <p class="fashion-notice">
      체험용 쇼핑몰 · 상품 정보는 가상이며 사진은 스타일 참고용입니다.
    </p>

    <div id="fashion-view"></div>
    <p class="fashion-status" role="status"></p>
  `;

  appContent.append(store);

  if (shopState.view === "cart") {
    renderShopCart();
  } else if (shopState.view === "detail") {
    renderShopDetail();
  } else {
    renderShopList();
  }

  // 이미지 실패가 전체 기능을 멈추지 않도록 처리합니다.
  store.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
      image.hidden = true;
      const fallback = document.createElement("p");
      fallback.className = "fashion-image-error";
      fallback.textContent = "상품 이미지 준비 중";
      image.after(fallback);
    }, { once: true });
  });
}

function renderShopList() {
  const view = appContent.querySelector("#fashion-view");

  let list = products.filter((product) => {
    const categoryMatch =
      shopState.category === "all" ||
      (shopState.category === "new" && product.isNew) ||
      (shopState.category === "best" && product.isBest) ||
      product.category === shopState.category;

    return categoryMatch &&
      product.name.toLocaleLowerCase()
        .includes(shopState.query.toLocaleLowerCase());
  });

  if (shopState.sort === "low") {
    list.sort((a, b) => shopPrice(a) - shopPrice(b));
  }

  if (shopState.sort === "high") {
    list.sort((a, b) => shopPrice(b) - shopPrice(a));
  }

  const title = shopCategories.find(
    ([key]) => key === shopState.category
  )?.[1] || "All";

  view.innerHTML = `
    <h2 class="fashion-page-title">${title}</h2>

    <form class="fashion-search" id="scene03b-fashion-search">
      <input type="search"
        name="query"
        placeholder="상품명 검색"
        aria-label="상품명 검색">
      <button type="submit">검색</button>
    </form>

    <div class="fashion-list-tools">
      <span>${list.length} PRODUCTS</span>

      <select id="scene03b-fashion-sort" aria-label="상품 정렬">
        <option value="default">추천순</option>
        <option value="low">낮은 가격순</option>
        <option value="high">높은 가격순</option>
      </select>
    </div>

    <div class="fashion-product-grid">
      ${list.map((product) => `
        <article class="fashion-product">
          <button type="button"
            class="fashion-product-link"
            data-action="shop-detail"
            data-product-id="${product.id}">
            <div class="fashion-product-image">
              <img src="${product.image}"
                alt="${product.name} 스타일 참고 사진"
                loading="lazy">
            </div>

            <span class="fashion-product-name">${product.name}</span>
          </button>

          <p class="fashion-product-badges">
            ${product.isNew ? "<span>NEW · 5%</span>" : ""}
            ${product.isBest ? "<span>BEST</span>" : ""}
          </p>

          <p class="fashion-product-price">
            ${product.isNew
              ? `<del>${shopMoney(product.price)}</del>`
              : ""}
            <strong>${shopMoney(shopPrice(product))}</strong>
          </p>

          <button type="button"
            class="fashion-add-button"
            data-action="shop-detail"
            data-product-id="${product.id}">
            옵션 선택 · 담기
          </button>
        </article>
      `).join("")}
    </div>
  `;

  view.querySelector('input[name="query"]').value = shopState.query;
  view.querySelector("#scene03b-fashion-sort").value = shopState.sort;

  if (list.length === 0) {
    view.querySelector(".fashion-product-grid").textContent =
      "조건에 맞는 상품이 없습니다.";
  }
}

function renderShopDetail() {
  const product = products.find(
    (item) => item.id === shopState.productId
  );

  if (!product) {
    shopState.view = "list";
    renderShopList();
    return;
  }

  const view = appContent.querySelector("#fashion-view");

  view.innerHTML = `
    <button type="button"
      class="fashion-back"
      data-action="shop-list">
      ← 상품 목록
    </button>

    <img class="fashion-detail-image"
      src="${product.image}"
      alt="${product.name} 스타일 참고 사진">

    <h2 class="fashion-page-title">${product.name}</h2>

    <p class="fashion-detail-description">
      편안한 실루엣과 차분한 분위기로 일상에 자연스럽게 어울리는 아이템.
      사진은 스타일 참고용이며 선택한 색상에 따라 변경되지는 않습니다.
    </p>

    <p class="fashion-detail-price">
      ${product.isNew
        ? `<del>${shopMoney(product.price)}</del> <span>NEW 5%</span>`
        : ""}
      <strong>${shopMoney(shopPrice(product))}</strong>
    </p>

    <form id="scene03b-fashion-add"
      class="fashion-option-form"
      data-product-id="${product.id}">
      <label>
        COLOR
        <select name="color" required>
          <option value="">색상 선택</option>
          ${product.colors.map((color) =>
            `<option value="${color}">${color}</option>`
          ).join("")}
        </select>
      </label>

      <label>
        SIZE
        <select name="size" required>
          <option value="">사이즈 선택</option>
          ${product.sizes.map((size) =>
            `<option value="${size}">${size}</option>`
          ).join("")}
        </select>
      </label>

      <label>
        QUANTITY
        <input type="number"
          name="quantity"
          min="1" max="20" step="1"
          value="1" required>
      </label>

      <button type="submit" class="fashion-primary">
        ADD TO BAG · 장바구니 담기
      </button>
    </form>

    <p class="fashion-detail-footnote">
      체험용 상품으로 실제 주문이나 결제는 진행되지 않습니다.
    </p>
  `;
}

function renderShopCart() {
  const view = appContent.querySelector("#fashion-view");

  const total = cart.reduce((sum, item) => {
    const product = products.find(
      (product) => product.id === item.productId
    );
    return sum + (product ? shopPrice(product) * item.qty : 0);
  }, 0);

  view.innerHTML = `
    <button type="button"
      class="fashion-back"
      data-action="shop-list">
      ← 쇼핑 계속하기
    </button>

    <h2 class="fashion-page-title">
      SHOPPING BAG (${shopCartCount()})
    </h2>

    <div class="fashion-cart-list">
      ${cart.map((item, index) => {
        const product = products.find(
          (product) => product.id === item.productId
        );
        if (!product) return "";

        return `
          <article class="fashion-cart-item">
            <img src="${product.image}"
              alt="${product.name} 스타일 참고 사진"
              loading="lazy">

            <div class="fashion-cart-copy">
              <h3>${product.name}</h3>
              <p>${item.color} / ${item.size}</p>
              <strong>${shopMoney(shopPrice(product) * item.qty)}</strong>

              <div class="fashion-quantity">
                <button type="button"
                  data-action="shop-minus"
                  data-cart-index="${index}"
                  aria-label="${product.name} 수량 줄이기"
                  ${item.qty <= 1 ? "disabled" : ""}>−</button>

                <span>${item.qty}</span>

                <button type="button"
                  data-action="shop-plus"
                  data-cart-index="${index}"
                  aria-label="${product.name} 수량 늘리기"
                  ${item.qty >= 99 ? "disabled" : ""}>+</button>

                <button type="button"
                  data-action="shop-remove"
                  data-cart-index="${index}">
                  삭제
                </button>
              </div>
            </div>
          </article>
        `;
      }).join("")}
    </div>

    <div class="fashion-cart-total">
      <p><span>상품 금액</span><strong>${shopMoney(total)}</strong></p>
      <p><span>배송비</span><span>체험용 · 미청구</span></p>
      <p><span>TOTAL</span><strong>${shopMoney(total)}</strong></p>
    </div>

    <button type="button"
      class="fashion-primary"
      data-action="shop-checkout"
      ${cart.length === 0 ? "disabled" : ""}>
      주문 내용 확인
    </button>
  `;

  if (cart.length === 0) {
    view.querySelector(".fashion-cart-list").textContent =
      "장바구니가 비어 있습니다.";
  }
}

function handleShopAction(button) {
  const action = button.dataset.action;

  if (action === "shop-category") {
    shopState.category = button.dataset.category;
    shopState.query = "";
    shopState.view = "list";
  }

  if (action === "shop-detail") {
    shopState.productId = button.dataset.productId;
    shopState.view = "detail";
  }

  if (action === "shop-cart") shopState.view = "cart";
  if (action === "shop-list") shopState.view = "list";

  if (
    action === "shop-plus" ||
    action === "shop-minus" ||
    action === "shop-remove"
  ) {
    const index = Number(button.dataset.cartIndex);
    const item = cart[index];
    if (!item) return;

    if (action === "shop-plus") {
      item.qty = Math.min(99, item.qty + 1);
    }

    if (action === "shop-minus") {
      item.qty = Math.max(1, item.qty - 1);
    }

    if (action === "shop-remove") {
      cart.splice(index, 1);
    }
  }

  if (action === "shop-checkout") {
    const status = appContent.querySelector(".fashion-status");
    status.textContent =
      `총 ${shopCartCount()}개 상품을 선택했습니다. ` +
      "체험용 쇼핑몰이므로 실제 주문·결제는 진행되지 않습니다.";
    return;
  }

  const previousScroll = appContent.scrollTop;
  const keepScroll = [
    "shop-plus", "shop-minus", "shop-remove",
  ].includes(action);

  renderShop();
  appContent.scrollTop = keepScroll ? previousScroll : 0;

  const title = appContent.querySelector(".fashion-page-title");
  if (title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}

// 상품 검색과 장바구니 담기
appContent.addEventListener("submit", (event) => {
  const form = event.target;
  const supported = [
    "scene03b-fashion-search",
    "scene03b-fashion-add",
  ];

  if (!supported.includes(form.id)) return;

  event.preventDefault();

  if (
    scene.hidden ||
    !sceneIsActive ||
    currentApp !== "shop"
  ) {
    return;
  }

  if (form.id === "scene03b-fashion-search") {
    shopState.query = form.querySelector('input[name="query"]').value.trim();
    shopState.view = "list";
    renderShop();
    return;
  }

  const product = products.find(
    (item) => item.id === form.dataset.productId
  );
  if (!product) return;

  const color = form.querySelector('[name="color"]').value;
  const size = form.querySelector('[name="size"]').value;
  const qty = Number(form.querySelector('[name="quantity"]').value);

  if (
    !product.colors.includes(color) ||
    !product.sizes.includes(size) ||
    !Number.isInteger(qty) ||
    qty < 1 ||
    qty > 20
  ) {
    return;
  }

  const existing = cart.find((item) => {
    return item.productId === product.id &&
      item.color === color &&
      item.size === size;
  });

  if (existing) {
    existing.qty = Math.min(99, existing.qty + qty);
  } else {
    cart.push({
      productId: product.id,
      color,
      size,
      qty,
    });
  }

  appContent.querySelector("[data-shop-cart-count]").textContent =
    shopCartCount();

  appContent.querySelector(".fashion-status").textContent =
    `${product.name} / ${color} / ${size} 상품을 담았습니다.`;
});

// 가격순 정렬
appContent.addEventListener("change", (event) => {
  if (
    event.target.id !== "scene03b-fashion-sort" ||
    scene.hidden ||
    !sceneIsActive ||
    currentApp !== "shop"
  ) {
    return;
  }

  shopState.sort = event.target.value;
  renderShop();

  appContent.querySelector("#scene03b-fashion-sort")
    ?.focus({ preventScroll: true });
});

// 실제 곡을 사용한 체험용 임의 순위입니다.
// 순위·커버·재생시간은 실제 차트 및 앨범 정보가 아닙니다.
const musicTracks = [
  ["APT.", "ROSÉ & Bruno Mars"],
  ["Whiplash", "aespa"],
  ["Drowning", "WOODZ"],
  ["한 페이지가 될 수 있게", "DAY6"],
  ["Love wins all", "아이유"],
  ["Ditto", "NewJeans"],
  ["I AM", "IVE"],
  ["사건의 지평선", "윤하"],
  ["Supernova", "aespa"],
  ["Love Lee", "AKMU"],
  ["Seven", "정국"],
  ["Perfect Night", "LE SSERAFIM"],
  ["To. X", "태연"],
  ["Hype Boy", "NewJeans"],
  ["아주 NICE", "SEVENTEEN"],
  ["파이팅 해야지", "부석순"],
  ["Feel Special", "TWICE"],
  ["Shut Down", "BLACKPINK"],
  ["Dynamite", "BTS"],
  ["그라데이션", "10CM"],
].map(([title, artist], index) => ({
  id: `track-${index + 1}`,
  rank: index + 1,
  title,
  artist,
  duration: 180 + (index * 13) % 90,
  color: [
    "#b44c68", "#5550a5", "#336d83", "#a86a38",
    "#665596", "#4d8066", "#937643", "#8d4d56",
  ][index % 8],
}));

const musicState = {
  view: "chart",
  query: "",
  currentId: null,
  playing: false,
  position: 0,
  shuffle: false,
  repeat: false,
  likes: new Set(),
  selected: new Set(),
  playlist: [],
  queue: [],
};

let musicTimer = null;

function musicTime(seconds) {
  const value = Math.max(0, Math.floor(seconds));
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
}

function currentMusicTrack() {
  return musicTracks.find(
    (track) => track.id === musicState.currentId
  );
}

function visibleMusicTracks() {
  let tracks = musicTracks;

  if (musicState.view === "likes") {
    tracks = tracks.filter((track) => musicState.likes.has(track.id));
  }

  if (musicState.view === "playlist") {
    tracks = musicState.playlist
      .map((id) => musicTracks.find((track) => track.id === id))
      .filter(Boolean);
  }

  const query = musicState.query.trim().toLocaleLowerCase();

  return tracks.filter((track) => {
    return `${track.title} ${track.artist}`
      .toLocaleLowerCase()
      .includes(query);
  });
}

function stopMusicSimulation() {
  window.clearInterval(musicTimer);
  musicTimer = null;
  musicState.playing = false;
}

function resetMusicState() {
  stopMusicSimulation();

  musicState.view = "chart";
  musicState.query = "";
  musicState.currentId = null;
  musicState.position = 0;
  musicState.shuffle = false;
  musicState.repeat = false;
  musicState.likes.clear();
  musicState.selected.clear();
  musicState.playlist = [];
  musicState.queue = [];
}

function musicNotice(text) {
  const notice = appContent.querySelector("#music-demo-notice");
  if (notice) notice.textContent = text;
}

function updateMusicPlayer() {
  if (
    scene.hidden ||
    currentApp !== "music"
  ) {
    return;
  }

  const track = currentMusicTrack();
  const title = appContent.querySelector("#music-now-title");
  const artist = appContent.querySelector("#music-now-artist");
  const toggle = appContent.querySelector('[data-action="music-toggle"]');
  const progress = appContent.querySelector("#music-progress");
  const time = appContent.querySelector("#music-now-time");

  if (!title || !artist || !toggle || !progress || !time) return;
    const player = appContent.querySelector(".music-mini-player");
  const playbackStatus = appContent.querySelector(
    "#music-playback-status"
  );

  if (player) {
    player.dataset.playing = String(musicState.playing);
  }

  if (playbackStatus) {
    playbackStatus.textContent = musicState.playing
      ? "재생 화면 체험 중 · 실제 소리 없음"
      : track
        ? "일시정지 또는 재생 종료 · 실제 소리 없음"
        : "재생 대기 · 실제 소리 없음";
  }

  title.textContent = track ? track.title : "재생할 곡을 선택하세요";
  artist.textContent = track
    ? `${track.artist} · 무음 UI 체험`
    : "소리는 재생되지 않습니다.";

  toggle.textContent = musicState.playing ? "❚❚" : "▶";
  toggle.setAttribute(
    "aria-label",
    musicState.playing ? "일시정지" : "재생"
  );

  progress.disabled = !track;
  progress.max = track?.duration || 1;
  progress.value = musicState.position;

  time.textContent =
    `${musicTime(musicState.position)} / ` +
    musicTime(track?.duration || 0);

  appContent.querySelectorAll('[data-action="music-play"]')
    .forEach((button) => {
      const playing =
        button.dataset.trackId === musicState.currentId &&
        musicState.playing;

      button.textContent = playing ? "❚❚" : "▶";
      button.setAttribute(
        "aria-label",
        playing ? "이 곡 일시정지" : "이 곡 재생"
      );
    });

  appContent.querySelectorAll(".music-track-row")
    .forEach((row) => {
      row.classList.toggle(
        "is-current",
        row.dataset.trackId === musicState.currentId
      );
    });
}

function startMusicTimer() {
  window.clearInterval(musicTimer);

  musicTimer = window.setInterval(() => {
    if (
      scene.hidden ||
      !sceneIsActive ||
      currentApp !== "music" ||
      !musicState.playing
    ) {
      stopMusicSimulation();
      return;
    }

    const track = currentMusicTrack();
    if (!track) {
      stopMusicSimulation();
      return;
    }

    musicState.position += 1;

    if (musicState.position >= track.duration) {
      if (musicState.repeat) {
        musicState.position = 0;
      } else {
        moveMusicTrack(1, true);
      }
    }

    updateMusicPlayer();
  }, 1000);
}

function playMusicTrack(id, queue) {
  const track = musicTracks.find((item) => item.id === id);
  if (!track) return;

  if (queue?.length) {
    musicState.queue = [...queue];
  }

  if (musicState.currentId !== id) {
    musicState.position = 0;
  }

  musicState.currentId = id;
  musicState.playing = true;

  startMusicTimer();
  updateMusicPlayer();
}

function moveMusicTrack(direction, automatic = false) {
  const queue = musicState.queue.length
    ? musicState.queue
    : musicTracks.map((track) => track.id);

  if (queue.length === 0) return;

  let index = queue.indexOf(musicState.currentId);

  if (musicState.shuffle && queue.length > 1) {
    const candidates = queue.filter(
      (id) => id !== musicState.currentId
    );
    const id = candidates[Math.floor(Math.random() * candidates.length)];
    musicState.position = 0;
    playMusicTrack(id, queue);
    return;
  }

  if (index < 0) index = direction > 0 ? -1 : 0;

  const next = index + direction;

  if (automatic && next >= queue.length) {
    const track = currentMusicTrack();
    musicState.position = track?.duration || 0;
    stopMusicSimulation();
    updateMusicPlayer();
    return;
  }

  const nextIndex = (next + queue.length) % queue.length;
  musicState.position = 0;
  playMusicTrack(queue[nextIndex], queue);
}

function renderMusic() {
  appContent.replaceChildren();
  appContent.classList.add("scene03b-music-active");

  const tracks = visibleMusicTracks();

  const shell = document.createElement("div");
  shell.className = "music-chart-shell";

  shell.innerHTML = `
    <header class="music-chart-header">
      <div>
        <strong class="music-chart-brand">TMI<span>Music</span></strong>
        <p>나도 모르게, 다음 곡.</p>
      </div>

      <a href="https://charts.youtube.com/charts/TopSongs/kr/weekly"
        target="_blank" rel="noopener noreferrer">
        YouTube 공식 차트 ↗
      </a>
    </header>

    <form id="scene03b-music-search" class="music-chart-search">
      <input name="query" type="search"
        placeholder="곡 또는 가수 검색"
        aria-label="곡 또는 가수 검색">
      <button type="submit">검색</button>
    </form>

    <nav class="music-chart-tabs" aria-label="음악 목록">
      <button type="button" data-action="music-tab"
        data-view="chart"
        aria-pressed="${musicState.view === "chart"}">차트</button>
      <button type="button" data-action="music-tab"
        data-view="likes"
        aria-pressed="${musicState.view === "likes"}">
        좋아요 ${musicState.likes.size}
      </button>
      <button type="button" data-action="music-tab"
        data-view="playlist"
        aria-pressed="${musicState.view === "playlist"}">
        재생목록 ${musicState.playlist.length}
      </button>
    </nav>

    <div class="music-chart-heading">
      <h2>${musicState.view === "chart"
        ? "TOP 20"
        : musicState.view === "likes"
          ? "LIKED SONGS"
          : "MY PLAYLIST"}</h2>

      <p>
        실제 곡을 사용한 체험용 임의 순위입니다.
        실제 YouTube 순위·앨범 커버·재생시간과 다릅니다.
      </p>
    </div>

    <div class="music-chart-tools">
      <button type="button" data-action="music-all">전체 듣기</button>
      <button type="button" data-action="music-selected">선택 듣기</button>
      <button type="button" data-action="music-select-all">전체 선택/해제</button>
      <button type="button" data-action="music-add-selected">선택 곡 담기</button>
    </div>

    <p id="music-demo-notice" role="status"></p>

    <div class="music-track-list">
      ${tracks.map((track) => `
        <article class="music-track-row"
          data-track-id="${track.id}">

          <input type="checkbox"
            data-music-select="${track.id}"
            aria-label="${track.title} 선택"
            ${musicState.selected.has(track.id) ? "checked" : ""}>

          <span class="music-track-rank">${track.rank}</span>

          <span class="music-track-cover"
            style="background:${track.color}"
            aria-hidden="true">
            ${String(track.rank).padStart(2, "0")}
          </span>

          <div class="music-track-copy">
            <strong>${track.title}</strong>
            <span>${track.artist}</span>
          </div>

          <button type="button"
            data-action="music-like"
            data-track-id="${track.id}"
            aria-label="${track.title} 좋아요"
            aria-pressed="${musicState.likes.has(track.id)}">
            ${musicState.likes.has(track.id) ? "♥" : "♡"}
          </button>

          <button type="button"
            data-action="music-play"
            data-track-id="${track.id}"
            aria-label="${track.title} 재생">▶</button>

          <button type="button"
            data-action="${musicState.view === "playlist"
              ? "music-remove"
              : "music-add"}"
            data-track-id="${track.id}"
            aria-label="${track.title} ${musicState.view === "playlist"
              ? "재생목록에서 제거"
              : "재생목록에 담기"}">
            ${musicState.view === "playlist" ? "−" : "+"}
          </button>
        </article>
      `).join("")}
    </div>

    <div class="music-mini-player">
      <div class="music-simulation-status">
        <span class="music-equalizer" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </span>

        <span id="music-playback-status">
          재생 대기 · 실제 소리 없음
        </span>
      </div>

      <div class="music-now-copy">
        <strong id="music-now-title"></strong>
        <span id="music-now-artist"></span>
      </div>

      <div class="music-player-controls">
        <button type="button"
          data-action="music-shuffle"
          aria-label="셔플"
          aria-pressed="${musicState.shuffle}">⇄</button>

        <button type="button"
          data-action="music-prev"
          aria-label="이전 곡">◀❚</button>

        <button type="button"
          data-action="music-toggle"
          aria-label="재생">▶</button>

        <button type="button"
          data-action="music-next"
          aria-label="다음 곡">❚▶</button>

        <button type="button"
          data-action="music-repeat"
          aria-label="한 곡 반복"
          aria-pressed="${musicState.repeat}">↻</button>
      </div>

      <input type="range"
        id="music-progress"
        min="0" max="1" value="0"
        aria-label="체험용 재생 위치">

      <span id="music-now-time"></span>
    </div>
  `;

  // 플레이어를 제외한 내용을 스크롤 영역으로 묶습니다.
  const player = shell.querySelector(".music-mini-player");
  const scrollArea = document.createElement("div");

  scrollArea.className = "music-chart-scroll";

  [...shell.childNodes].forEach((node) => {
    if (node !== player) {
      scrollArea.append(node);
    }
  });

  shell.replaceChildren(scrollArea, player);
  appContent.append(shell);

  shell.querySelector('input[name="query"]').value = musicState.query;

  if (tracks.length === 0) {
    shell.querySelector(".music-track-list").textContent =
      "표시할 곡이 없습니다. 다른 검색어나 목록을 선택해주세요.";
  }

  updateMusicPlayer();
}

function redrawMusic() {
  const oldScrollArea = appContent.querySelector(
    ".music-chart-scroll"
  );

  const scrollPosition = oldScrollArea?.scrollTop || 0;
  const focused = document.activeElement;

  const action = focused?.dataset?.action;
  const trackId = focused?.dataset?.trackId;
  const view = focused?.dataset?.view;

  renderMusic();

  const newScrollArea = appContent.querySelector(
    ".music-chart-scroll"
  );

  if (newScrollArea) {
    newScrollArea.scrollTop = scrollPosition;
  }

  if (action) {
    const buttons = appContent.querySelectorAll(
      "button[data-action]"
    );

    const nextFocus = [...buttons].find((button) => {
      return (
        button.dataset.action === action &&
        button.dataset.trackId === trackId &&
        button.dataset.view === view
      );
    });

    if (nextFocus) {
      nextFocus.focus({ preventScroll: true });
    } else {
      appContent.focus({ preventScroll: true });
    }
  }
}

function handleMusicAction(button) {
  const action = button.dataset.action;
  const id = button.dataset.trackId;
  const visible = visibleMusicTracks().map((track) => track.id);

  if (action === "music-tab") {
    musicState.view = button.dataset.view;
    redrawMusic();
    return;
  }

  if (action === "music-play") {
    if (
      musicState.currentId === id &&
      musicState.playing
    ) {
      stopMusicSimulation();
      updateMusicPlayer();
    } else {
      playMusicTrack(id, visible);
    }
    return;
  }

  if (action === "music-toggle") {
    if (musicState.playing) {
      stopMusicSimulation();
      updateMusicPlayer();
    } else {
      const first = musicState.currentId || visible[0];

      if (first) {
        playMusicTrack(first);
      } else {
        musicNotice("먼저 재생할 곡을 선택해주세요.");
      }
    }
    return;
  }

  if (action === "music-prev") {
    moveMusicTrack(-1);
    return;
  }

  if (action === "music-next") {
    moveMusicTrack(1);
    return;
  }

  if (action === "music-shuffle") {
    musicState.shuffle = !musicState.shuffle;
    button.setAttribute("aria-pressed", String(musicState.shuffle));
    return;
  }

  if (action === "music-repeat") {
    musicState.repeat = !musicState.repeat;
    button.setAttribute("aria-pressed", String(musicState.repeat));
    return;
  }

  if (action === "music-like") {
    if (musicState.likes.has(id)) {
      musicState.likes.delete(id);
    } else {
      musicState.likes.add(id);
    }
    redrawMusic();
    return;
  }

  if (action === "music-select-all") {
    const allSelected = visible.every(
      (trackId) => musicState.selected.has(trackId)
    );

    visible.forEach((trackId) => {
      if (allSelected) {
        musicState.selected.delete(trackId);
      } else {
        musicState.selected.add(trackId);
      }
    });

    redrawMusic();
    return;
  }

  if (action === "music-all" || action === "music-selected") {
    const queue = action === "music-all"
      ? visible
      : visible.filter((trackId) => musicState.selected.has(trackId));

    if (!queue.length) {
      musicNotice("들을 곡을 먼저 선택해주세요.");
      return;
    }

    playMusicTrack(queue[0], queue);
    return;
  }

  if (action === "music-add" || action === "music-add-selected") {
    const ids = action === "music-add"
      ? [id]
      : visible.filter((trackId) => musicState.selected.has(trackId));

    if (!ids.length) {
      musicNotice("담을 곡을 먼저 선택해주세요.");
      return;
    }

    musicState.playlist = [
      ...new Set([...musicState.playlist, ...ids]),
    ];

    redrawMusic();
    musicNotice("재생목록에 담았습니다.");
    return;
  }

  if (action === "music-remove") {
    musicState.playlist = musicState.playlist.filter(
      (trackId) => trackId !== id
    );

    redrawMusic();
  }
}

// 음악 검색
appContent.addEventListener("submit", (event) => {
  if (event.target.id !== "scene03b-music-search") return;

  event.preventDefault();

  if (
    scene.hidden ||
    !sceneIsActive ||
    currentApp !== "music"
  ) {
    return;
  }

  musicState.query =
    event.target.querySelector('input[name="query"]').value.trim();

  renderMusic();

  appContent.querySelector('input[name="query"]')
    ?.focus({ preventScroll: true });
});

// 곡 선택
appContent.addEventListener("change", (event) => {
  if (
    scene.hidden ||
    currentApp !== "music" ||
    !event.target.matches("[data-music-select]")
  ) {
    return;
  }

  const id = event.target.dataset.musicSelect;

  if (event.target.checked) {
    musicState.selected.add(id);
  } else {
    musicState.selected.delete(id);
  }
});

// 체험용 재생 위치 조절
appContent.addEventListener("input", (event) => {
  if (
    scene.hidden ||
    currentApp !== "music" ||
    event.target.id !== "music-progress"
  ) {
    return;
  }

  musicState.position = Number(event.target.value);
  updateMusicPlayer();
});

// WEB 검색 상태
let webController = null;
let webRequestVersion = 0;
let webRecent = [];
let webPages = [];
let webMode = "all";

function cancelWebSearch() {
  ++webRequestVersion;

  if (webController) {
    webController.abort();
    webController = null;
  }
}

function updateWebLinks(query) {
  const links = appContent.querySelectorAll("[data-web-google]");

  links.forEach((link) => {
    const type = link.dataset.webGoogle;
    const parameters = new URLSearchParams({ q: query });

    if (type === "images") parameters.set("tbm", "isch");
    if (type === "videos") parameters.set("tbm", "vid");

    link.href = `https://www.google.com/search?${parameters}`;
  });
}

function renderWebRecent() {
  const container = appContent.querySelector("#scene03b-web-recent");
  if (!container) return;

  container.replaceChildren();

  if (webRecent.length === 0) return;

  const label = document.createElement("p");
  label.textContent = "최근 검색";
  container.append(label);

  webRecent.forEach((query) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = "web-query";
    button.dataset.query = query;
    button.textContent = query;
    container.append(button);
  });

  const clear = document.createElement("button");
  clear.type = "button";
  clear.dataset.action = "web-clear-history";
  clear.textContent = "기록 지우기";
  container.append(clear);
}

function renderWeb() {
  cancelWebSearch();
  webPages = [];
  webMode = "all";

  appContent.replaceChildren();
  appContent.classList.add("scene03b-web-active");

  appContent.innerHTML = `
    <div class="web-search-shell">
      <header class="web-search-top">
        <span>WEB SEARCH</span>
        <span>실제 문서 검색</span>
      </header>

      <div class="web-search-main">
        <button type="button"
          class="web-search-logo"
          data-action="web-home"
          aria-label="검색 첫 화면">
          TMI<span>Search</span>
        </button>

        <form id="scene03b-demo-search" class="web-search-form">
          <div class="web-search-input-wrap">
            <span class="web-search-glass" aria-hidden="true">⌕</span>

            <input
              type="search"
              name="query"
              maxlength="150"
              placeholder="무엇이 궁금한가요?"
              aria-label="검색어"
              autocomplete="off"
              required>

            <button type="button"
              class="web-search-clear"
              data-action="web-clear"
              aria-label="검색어 지우기">
              ×
            </button>
          </div>

          <div class="web-search-submit-row">
            <button type="submit">TMI 검색</button>

            <a data-web-google="all"
              target="_blank"
              rel="noopener noreferrer">
              Google에서 검색 ↗
            </a>
          </div>
        </form>

        <div class="web-search-suggestions">
          <span>이런 검색은 어때요?</span>
          <button type="button"
            data-action="web-query"
            data-query="고양이">고양이</button>
          <button type="button"
            data-action="web-query"
            data-query="커피">커피</button>
          <button type="button"
            data-action="web-query"
            data-query="도쿄">도쿄</button>
          <button type="button"
            data-action="web-query"
            data-query="오일 파스텔">오일 파스텔</button>
          <button type="button"
            data-action="web-query"
            data-query="우주">우주</button>
        </div>

        <div id="scene03b-web-recent" class="web-search-recent"></div>

        <p class="web-search-source">
          카드 안 결과: 한국어 위키백과 · Google 검색은 새 탭에서 열립니다.
        </p>
      </div>

      <div id="scene03b-web-output" hidden>
        <nav class="web-search-tabs" aria-label="결과 표시 방식">
          <button type="button"
            data-action="web-tab"
            data-mode="all"
            aria-pressed="true">
            문서
          </button>

          <button type="button"
            data-action="web-tab"
            data-mode="images"
            aria-pressed="false">
            이미지
          </button>

          <a data-web-google="all"
            target="_blank" rel="noopener noreferrer">
            전체 웹 ↗
          </a>

          <a data-web-google="images"
            target="_blank" rel="noopener noreferrer">
            Google 이미지 ↗
          </a>

          <a data-web-google="videos"
            target="_blank" rel="noopener noreferrer">
            동영상 검색 ↗
          </a>
        </nav>

        <p id="scene03b-web-status"
          class="web-search-status"
          role="status"></p>

        <div id="scene03b-search-results"></div>
      </div>

      <footer class="web-search-footer">
        TMI SEARCH · 검색 결과 출처: Wikipedia
      </footer>
    </div>
  `;

  const input = appContent.querySelector('input[name="query"]');

  input.addEventListener("input", () => {
    updateWebLinks(input.value.trim());
  });

  updateWebLinks("");
  renderWebRecent();
}

function paintWebResults() {
  const results = appContent.querySelector("#scene03b-search-results");
  if (!results) return;

  results.replaceChildren();
  results.className = webMode === "images"
    ? "web-search-image-grid"
    : "web-search-document-list";

  appContent.querySelectorAll('[data-action="web-tab"]')
    .forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.mode === webMode)
      );
    });

  const pages = webMode === "images"
    ? webPages.filter((page) => page.thumbnail?.source)
    : webPages;

  if (pages.length === 0) {
    const empty = document.createElement("p");
    empty.className = "web-search-empty";
    empty.textContent = webMode === "images"
      ? "이번 문서 결과에는 대표 이미지가 없습니다. Google 이미지 검색도 이용해보세요."
      : "일치하는 문서가 없습니다. 검색어를 짧게 바꾸거나 Google 검색을 이용해보세요.";

    results.append(empty);
    return;
  }

  pages.forEach((page) => {
    const url =
      "https://ko.wikipedia.org/wiki/" +
      encodeURIComponent(page.title.replaceAll(" ", "_"));

    if (webMode === "images") {
      const link = document.createElement("a");
      link.className = "web-search-image-card";
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const image = document.createElement("img");
      image.src = page.thumbnail.source;
      image.alt = `${page.title} 문서의 대표 이미지`;
      image.loading = "lazy";

      image.addEventListener("error", () => {
        image.hidden = true;
      }, { once: true });

      const title = document.createElement("span");
      title.textContent = page.title;

      link.append(image, title);
      results.append(link);
      return;
    }

    const article = document.createElement("article");
    article.className = "web-search-document";

    const source = document.createElement("p");
    source.className = "web-search-result-source";
    source.textContent = "위키백과 · ko.wikipedia.org";

    const heading = document.createElement("h3");
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = page.title;
    heading.append(link);

    const text = document.createElement("p");
    text.className = "web-search-result-text";

    const extract = page.extract?.trim();
    text.textContent = extract
      ? extract.slice(0, 260) + (extract.length > 260 ? "…" : "")
      : "문서를 열어 자세한 내용을 확인하세요.";

    article.append(source, heading, text);
    results.append(article);
  });
}

async function showSearchResults(query = "") {
  if (
    scene.hidden ||
    !sceneIsActive ||
    currentApp !== "web"
  ) {
    return;
  }

  const word = query.trim().slice(0, 150);
  const input = appContent.querySelector('input[name="query"]');

  if (!word) {
    input?.focus();
    return;
  }

  cancelWebSearch();

  const version = webRequestVersion;
  const controller = new AbortController();
  webController = controller;

  let timedOut = false;

  const timeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 12000);

  const isCurrent = () => (
    version === webRequestVersion &&
    sceneIsActive &&
    !scene.hidden &&
    currentApp === "web"
  );

  input.value = word;
  updateWebLinks(word);

  webRecent = [
    word,
    ...webRecent.filter((item) => item !== word),
  ].slice(0, 6);

  renderWebRecent();

  webPages = [];
  webMode = "all";

  appContent.querySelector(".web-search-shell")
    .classList.add("has-results");

  appContent.querySelector("#scene03b-web-output").hidden = false;

  const status = appContent.querySelector("#scene03b-web-status");
  status.textContent = `‘${word}’ 검색 중…`;

  paintWebResults();
  appContent.querySelector("#scene03b-search-results").replaceChildren();

  const parameters = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: word,
    gsrnamespace: "0",
    gsrlimit: "12",
    prop: "extracts|pageimages",
    exintro: "1",
    explaintext: "1",
    exsentences: "2",
    piprop: "thumbnail",
    pithumbsize: "500",
    format: "json",
    formatversion: "2",
    origin: "*",
  });

  try {
    const response = await fetch(
      `https://ko.wikipedia.org/w/api.php?${parameters}`,
      {
        signal: controller.signal,
        credentials: "omit",
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.info || "검색 API 오류");
    }

    if (!isCurrent()) return;

    webPages = (data.query?.pages || []).sort(
      (a, b) => (a.index || 0) - (b.index || 0)
    );

    status.textContent =
      `‘${word}’ · 위키백과 문서 ${webPages.length}개 표시`;

    paintWebResults();
  } catch (error) {
    if (!isCurrent()) return;

    status.textContent = timedOut
      ? "검색 응답이 늦어지고 있습니다. 다시 검색하거나 Google 검색을 이용해주세요."
      : "검색 결과를 불러오지 못했습니다. 인터넷 연결을 확인하거나 Google 검색을 이용해주세요.";

    appContent.querySelector("#scene03b-search-results")
      .replaceChildren();

    console.warn("WEB 검색 연결:", error);
  } finally {
    window.clearTimeout(timeout);

    if (webController === controller) {
      webController = null;
    }
  }
}

function handleWebAction(button) {
  const action = button.dataset.action;

  if (action === "web-query") {
    showSearchResults(button.dataset.query || "");
  }

  if (action === "web-home") {
    renderWeb();
    appContent.querySelector('input[name="query"]')
      ?.focus({ preventScroll: true });
  }

  if (action === "web-clear") {
    const input = appContent.querySelector('input[name="query"]');
    input.value = "";
    updateWebLinks("");
    input.focus({ preventScroll: true });
  }

  if (action === "web-clear-history") {
    webRecent = [];
    renderWebRecent();
  }

  if (action === "web-tab") {
    webMode = button.dataset.mode === "images" ? "images" : "all";
    paintWebResults();
  }
}
  function openApp(key) {
if (
  scene.dataset.state === "recall" ||
  scene.dataset.state === "purpose-result"
) {
  return;
}
    if (
      scene.hidden ||
      !sceneIsActive ||
      !Object.prototype.hasOwnProperty.call(appNames, key) ||
      currentApp === key
    ) {
      return;
    }

    clearScreens();

    currentApp = key;
    activity.push(key);

    scene.dataset.state = key;
    appGrid.hidden = true;
    phoneLabel.textContent = `YOUR PHONE / ${appNames[key]}`;

    startButton.disabled = true;
    setStartText("CHECKING...");

    // 메시지에서는 기존 하단 홈 버튼을 사용합니다.
// 모든 앱에서 왼쪽 상단의 공통 홈 버튼을 사용합니다.
allHome.hidden = false;

    updateActivity();

    if (key === "message") {
      messagePanel.hidden = false;
      messageTitle.focus({ preventScroll: true });
      return;
    }

    appContent.hidden = false;
    appContent.setAttribute("aria-label", `${appNames[key]} 앱 콘텐츠`);

    if (key === "video") renderVideo();
    if (key === "social") renderSocial();
    if (key === "shop") renderShop();
    if (key === "music") renderMusic();
    if (key === "web") renderWeb();

    appContent.scrollTop = 0;
    appContent.focus({ preventScroll: true });
  }

  appGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-app]");
    if (!button || !appGrid.contains(button)) return;

    openApp(button.dataset.app);
  });

  // 시작 버튼은 원래 목적이었던 메시지로 바로 연결합니다.
  // 탐색을 마칠 때만 버튼을 사용합니다.
  startButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      !sceneIsActive ||
      startButton.hidden ||
      startButton.disabled ||
      ["recall", "purpose-result"].includes(scene.dataset.state) ||
      activity.length < 2
    ) {
      return;
    }

    showPurposeRecall();
  });
  messageHome.addEventListener("click", showHome);
  allHome.addEventListener("click", showHome);

appContent.addEventListener("click", (event) => {
  if (scene.hidden || !sceneIsActive) return;

  const button = event.target.closest("button[data-action]");
  if (!button || !appContent.contains(button)) return;

  // VIDEO 버튼은 이 클릭 이벤트에서 직접 연결합니다.
  if (
    currentApp === "video" &&
    button.dataset.action.startsWith("video-")
  ) {
    handleVideoAction(button);
    return;
  }

if (
  currentApp === "social" &&
  button.dataset.action.startsWith("social-")
) {
  handleSocialAction(button);
  return;
}
if (
  currentApp === "shop" &&
  button.dataset.action.startsWith("shop-")
) {
  handleShopAction(button);
  return;
}
if (
  currentApp === "web" &&
  button.dataset.action.startsWith("web-")
) {
  handleWebAction(button);
  return;
}
  // 음악 앱의 버튼을 기존 음악 기능에 연결합니다.
  if (
    currentApp === "music" &&
    button.dataset.action.startsWith("music-")
  ) {
    handleMusicAction(button);
    return;
  }
const action = button.dataset.action;
    const index = Number(button.dataset.index);
    const status = appContent.querySelector("#scene03b-demo-status");




  });

  appContent.addEventListener("submit", (event) => {
    if (event.target.id !== "scene03b-demo-search") return;

    event.preventDefault();

    if (
      scene.hidden ||
      !sceneIsActive ||
      currentApp !== "web"
    ) {
      return;
    }

    const input = event.target.querySelector('input[name="query"]');
    showSearchResults(input?.value || "");
  });
  function showPurposeResult() {
  if (
    scene.hidden ||
    !sceneIsActive ||
    scene.dataset.state !== "recall" ||
    !Object.prototype.hasOwnProperty.call(
      purposeLabels,
      selectedPurpose
    )
  ) {
    return;
  }

  const isCorrect = selectedPurpose === originalPurpose.key;

  // 상태를 먼저 바꿔 중복 실행을 막습니다.
  scene.dataset.state = "purpose-result";
  recallSubmit.disabled = true;

  clearScreens();
  currentApp = null;

  appGrid.hidden = true;
  messagePanel.hidden = true;
  allHome.hidden = true;

  recallPanel.hidden = true;
  purposeResult.hidden = false;

  // 왼쪽에서 원래 목적을 다시 공개합니다.
  hiddenPurpose.hidden = true;
  purposeCopy.hidden = false;

  phoneLabel.textContent = "YOUR PHONE / RESULT";

  const resultTitle = purposeResult.querySelector(
    "#scene03b-purpose-result-title"
  );

  resultTitle.textContent = isCorrect
    ? "처음 목적을 기억했어요."
    : "처음 목적은 메시지 확인이었어요.";

  purposeResult.querySelector(
    "#scene03b-purpose-answer-summary"
  ).textContent =
    `내가 선택한 답변: ${purposeLabels[selectedPurpose]}`;

  const path = purposeResult.querySelector("#scene03b-result-path");
  path.replaceChildren();

  // 정해진 예시가 아니라 실제 앱 이용 순서를 보여줍니다.
  activity.forEach((key, index) => {
    const item = document.createElement("li");

    const order = document.createElement("span");
    order.className = "scene03b-path-order";
    order.textContent = String(index + 1).padStart(2, "0");

    const name = document.createElement("strong");
    name.textContent =
      `${activityIcons[key] || "•"} ${appNames[key] || key}`;

    item.append(order, name);
    path.append(item);
  });

  // 기존 횟수와 오른쪽 활동 기록은 유지합니다.
  updateActivity();
  currentGoal.textContent = "CHECK MESSAGE";

  startButton.disabled = true;
  setStartText("PURPOSE REVEALED");

  resultTitle.focus({ preventScroll: true });

  // 다음 장면이 준비되면 #scene03b-continue에 연결합니다.
  // 이번 단계에서는 실제 이동을 추가하지 않습니다.
}
  function shufflePurposeOptions() {
  const group = recallPanel.querySelector(".scene03b-recall-options");
  const options = Array.from(group.children);

  // 선택지의 값은 유지하고 표시 순서만 섞습니다.
  for (let i = options.length - 1; i > 0; i -= 1) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    [options[i], options[randomIndex]] =
      [options[randomIndex], options[i]];
  }

  group.append(...options);
}
function showPurposeRecall() {
  if (
    scene.hidden ||
    !sceneIsActive ||
    activity.length < 2 ||
    scene.dataset.state === "recall"
  ) {
    return;
  }

  // 영상·음악·검색 요청과 앱 화면을 기존 정리 함수로 종료합니다.
  clearScreens();

  currentApp = null;
  scene.dataset.state = "recall";

  appGrid.hidden = true;
  messagePanel.hidden = true;
  allHome.hidden = true;

  // 원래 목적의 글자를 실제로 숨깁니다.
  purposeCopy.hidden = true;
  hiddenPurpose.hidden = false;

  selectedPurpose = null;
  recallSubmit.disabled = true;
purposeResult.hidden = true;

purposeResult.querySelector("#scene03b-purpose-result-title")
  .textContent = "";

purposeResult.querySelector("#scene03b-purpose-answer-summary")
  .textContent = "";

purposeResult.querySelector("#scene03b-result-path")
  .replaceChildren();
  recallSubmit.disabled = true;
purposeResult.hidden = true;
shufflePurposeOptions();

  recallPanel.querySelectorAll('input[type="radio"]')
    .forEach((input) => {
      input.checked = false;
    });

  recallPanel.querySelector("#scene03b-recall-status")
    .textContent = "";

  recallPanel.hidden = false;

  phoneLabel.textContent = "YOUR PHONE / RECALL";

  sceneDescription.textContent =
    "여러 화면을 지난 지금, 처음 스마트폰을 켠 이유를 기억하시나요?";

  // 실제 앱 사용 횟수와 기록을 유지합니다.
  updateActivity();

  // 기존 updateActivity()가 넣는 목적 문구를 가림 상태로 바꿉니다.
  currentGoal.textContent = "PURPOSE HIDDEN";

  startButton.disabled = true;
  setStartText("WAITING FOR ANSWER...");

  recallPanel.querySelector("#scene03b-recall-title")
    .focus({ preventScroll: true });
}


recallPanel.addEventListener("change", (event) => {
  if (
    scene.hidden ||
    !sceneIsActive ||
    scene.dataset.state !== "recall" ||
    !event.target.matches(
      'input[name="scene03b-purpose-answer"]'
    )
  ) {
    return;
  }

  selectedPurpose = event.target.value;
  recallSubmit.disabled = false;

  recallPanel.querySelector("#scene03b-recall-status")
    .textContent = "답변을 선택했습니다.";
});
// SCENE 3-B 결과 ↔ SCENE 3-C 초기 화면
const scene03c = document.querySelector("#scene-03-c");

const toScene03cButton = purposeResult.querySelector(
  "#scene03b-continue"
);

const scene03cBackButton = scene03c?.querySelector(
  "#scene03c-back"
);

function updateScene03cHeader() {
  const number = document.querySelector("#scene-number");

  if (number) {
    number.textContent = "SCENE 03 / 05";
  }
}

function focusScene03cHeading(element) {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant",
  });

  element?.focus({ preventScroll: true });
}

if (scene03c && toScene03cButton && scene03cBackButton) {
  // 이전 단계에서 비활성화한 CONTINUE 버튼을 활성화합니다.
  toScene03cButton.disabled = false;

  // 다음 체험 준비 중이라는 안내는 숨깁니다.
  const preparationNote = purposeResult.querySelector(
    ".scene03b-result-next-note"
  );

  if (preparationNote) {
    preparationNote.hidden = true;
  }

  // SCENE 3-B 결과에서 SCENE 3-C로 이동합니다.
  toScene03cButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      !sceneIsActive ||
      scene.dataset.state !== "purpose-result"
    ) {
      return;
    }

    // 숨기기 전에 결과 보존 표시를 설정합니다.
    scene.dataset.preserveRecallResult = "true";

    clearScreens();
    currentApp = null;

    scene.hidden = true;
    scene03c.dataset.state = "initial";
    scene03c.hidden = false;

    updateScene03cHeader();

    focusScene03cHeading(
      scene03c.querySelector("#scene03c-title")
    );
  });

  // SCENE 3-C에서 SCENE 3-B로 돌아옵니다.
  scene03cBackButton.addEventListener("click", () => {
    if (scene03c.hidden) return;

    const hasResult =
      scene.dataset.state === "purpose-result" &&
      !purposeResult.hidden;

    // 실제 결과가 남아 있을 때만 보존합니다.
    if (hasResult) {
      scene.dataset.preserveRecallResult = "true";
    } else {
      delete scene.dataset.preserveRecallResult;
    }

    scene03c.hidden = true;
    scene.hidden = false;

    updateScene03cHeader();

    const target = hasResult
      ? purposeResult.querySelector("#scene03b-purpose-result-title")
      : scene.querySelector("#scene03b-title");

    focusScene03cHeading(target);
  });
} else {
  console.warn(
    "SCENE 3-C: 장면 영역과 이전·다음 버튼의 ID를 확인해주세요."
  );
}
 function syncScene03bVisibility() {
  const visible = !scene.hidden;

  if (visible && !sceneIsActive) {
    sceneIsActive = true;

    const keepResult =
      scene.dataset.preserveRecallResult === "true" &&
      scene.dataset.state === "purpose-result" &&
      !purposeResult.hidden;

    delete scene.dataset.preserveRecallResult;

    // SCENE 3-C에서 돌아오면 기존 결과와 기록을 유지합니다.
    if (keepResult) {
      return;
    }

    // 그 외에는 초기 화면부터 시작합니다.
    resetScene03b();
    return;
  }

  if (!visible) {
    sceneIsActive = false;

    const keepResult =
      scene.dataset.preserveRecallResult === "true" &&
      scene.dataset.state === "purpose-result" &&
      !purposeResult.hidden;

    // 결과를 유지하더라도 영상·음악·검색 처리는 중지합니다.
    if (keepResult) {
      clearScreens();
      currentApp = null;
      return;
    }

    delete scene.dataset.preserveRecallResult;
    resetScene03b();
  }
}

  new MutationObserver(syncScene03bVisibility).observe(scene, {
    attributes: true,
    attributeFilter: ["hidden"],
  });

  window.addEventListener("pagehide", () => {
    sceneIsActive = false;
    resetScene03b();
  });

  window.addEventListener("pageshow", syncScene03bVisibility);

  syncScene03bVisibility();
})();

// SCENE 3-C: 왼쪽 재생 버튼과 콘텐츠 10개 전환
(() => {
  const scene = document.querySelector("#scene-03-c");
  if (!scene) return;

  const nextButton = scene.querySelector("#scene03c-next-content");
  const stopButton = scene.querySelector("#scene03c-stop");
  const media = scene.querySelector("#scene03c-media");
  const contentLabel = scene.querySelector("#scene03c-content-label");
  const contentTitle = scene.querySelector("#scene03c-content-title");
  const contentDescription = scene.querySelector(
    "#scene03c-content-description"
  );
  const viewed = scene.querySelector("#scene03c-viewed");
  const status = scene.querySelector("#scene03c-status");

  if (
    !nextButton ||
    !stopButton ||
    !media ||
    !contentLabel ||
    !contentTitle ||
    !contentDescription ||
    !viewed ||
    !status
  ) {
    console.warn(
      "SCENE 3-C: 영상 영역과 버튼의 ID를 확인해주세요."
    );
    return;
  }

  // 따옴표 안에 선택한 유튜브 주소를 넣어주세요.
  // 일반 영상 주소, 짧은 공유 주소, 쇼츠 주소를 사용할 수 있습니다.
  const contents = [
    { url: "https://youtu.be/2zoMwpCu4zM?si=5Xxl7lXuj8ONbJ6T" }, // 첫 번째 영상 주소
    { url: "https://youtu.be/1sK-Ehspbhg?si=ZWsATvXVCzxZjibN" }, // 두 번째 영상 주소
    { url: "https://youtu.be/aLSDhmTQ160?si=wolcwOJQnw91GCJP" }, // 세 번째 영상 주소
    { url: "https://youtu.be/UiUPgx8MmG0?si=SJ2VXGmXtXxZ-90Q" }, // 네 번째 영상 주소
    { url: "https://youtu.be/znBBDSyZXW4?si=sEJcjTIBo_M8pgpV" }, // 다섯 번째 영상 주소
    { url: "https://youtu.be/KVUkmP2tCoI?si=Br5B3MN35akNgxvY" }, // 여섯 번째 영상 주소
    { url: "https://youtu.be/4GfR-b_JuMM?si=m75-EZWsIAWjUT2u" }, // 일곱 번째 영상 주소
    { url: "https://youtu.be/lPgEAd9bAnA?si=aIGl6-wOROVEcjLd" }, // 여덟 번째 영상 주소
    { url: "https://youtu.be/B_im-2M2l8Q?si=Q70J8TmFbtPeWblb" }, // 아홉 번째 영상 주소
    { url: "https://youtu.be/HkE3LREWo8c?si=LaMHFUXyHJkteyvu" }, // 열 번째 영상 주소
  ];

  const ordinalNames = [
    "첫 번째",
    "두 번째",
    "세 번째",
    "네 번째",
    "다섯 번째",
    "여섯 번째",
    "일곱 번째",
    "여덟 번째",
    "아홉 번째",
    "열 번째",
  ];

  let sceneIsActive = false;
  let contentIndex = -1;

  function setButtonText(button, text) {
    const label = button.querySelector("span");

    if (label) {
      label.textContent = text;
    } else {
      button.textContent = text;
    }
  }

  function getVideoId(value) {
    const input = value.trim();

    if (!input) return null;

    // 영상 ID만 입력해도 사용할 수 있습니다.
    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
      return input;
    }

    try {
      const address = new URL(input);
      const hostname = address.hostname
        .toLowerCase()
        .replace(/^www\./, "");

      let videoId = null;

      if (hostname === "youtu.be") {
        videoId = address.pathname.split("/")[1];
      } else if (
        hostname === "youtube.com" ||
        hostname === "m.youtube.com" ||
        hostname === "music.youtube.com"
      ) {
        const parts = address.pathname.split("/").filter(Boolean);

        if (parts[0] === "watch") {
          videoId = address.searchParams.get("v");
        } else if (
          parts[0] === "shorts" ||
          parts[0] === "embed" ||
          parts[0] === "live"
        ) {
          videoId = parts[1];
        }
      }

      return /^[a-zA-Z0-9_-]{11}$/.test(videoId || "")
        ? videoId
        : null;
    } catch {
      return null;
    }
  }

  function clearVideo() {
    // 이전 플레이어를 제거해 영상과 소리를 정리합니다.
    media.replaceChildren();
  }

  function showPlaceholder(title, description) {
    const wrapper = document.createElement("div");
    wrapper.className = "scene03c-video-placeholder";

    const heading = document.createElement("p");
    heading.textContent = title;

    const note = document.createElement("small");
    note.textContent = description;

    wrapper.append(heading, note);
    media.append(wrapper);
  }

  function showReadyButton() {
    clearVideo();

    const button = document.createElement("button");
    button.type = "button";
    button.id = "scene03c-start-video";
    button.setAttribute("aria-label", "첫 번째 콘텐츠 재생");

    button.innerHTML = `
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M7 4 L20 12 L7 20 Z" fill="currentColor"></path>
      </svg>
    `;

    button.addEventListener("click", () => {
      if (
        scene.hidden ||
        !sceneIsActive ||
        scene.dataset.state !== "initial"
      ) {
        return;
      }

      showContent(0);
    });

    media.append(button);
  }

  function updateNextButton() {
    const isLast = contentIndex === contents.length - 1;

    nextButton.disabled = isLast;
    nextButton.removeAttribute("aria-disabled");

    setButtonText(
      nextButton,
      isLast ? "마지막 콘텐츠입니다" : "다음 콘텐츠 보기"
    );
  }

  function showContent(nextIndex) {
    if (
      scene.hidden ||
      !sceneIsActive ||
      !Number.isInteger(nextIndex) ||
      nextIndex < 0 ||
      nextIndex >= contents.length
    ) {
      return;
    }

    contentIndex = nextIndex;

    scene.dataset.state = "watching";
    scene.dataset.contentIndex = String(contentIndex + 1);

    clearVideo();

    const content = contents[contentIndex];
    const videoId = getVideoId(content.url);
    const number = String(contentIndex + 1).padStart(2, "0");

    contentLabel.textContent = `CONTENT / ${number}`;
    viewed.textContent = `VIEWED ${number}`;

    if (videoId) {
      const player = document.createElement("iframe");

      player.title = `${ordinalNames[contentIndex]} 콘텐츠`;

      // 사용자의 재생 또는 다음 버튼 클릭에 따라 재생을 시도합니다.
      // 브라우저가 차단하면 영상 안의 재생 버튼을 사용할 수 있습니다.
      player.src =
        `https://www.youtube.com/embed/${videoId}` +
        "?autoplay=1&playsinline=1&controls=1&rel=0";

      player.allow =
        "accelerometer; autoplay; clipboard-write; " +
        "encrypted-media; gyroscope; picture-in-picture; fullscreen";

      player.referrerPolicy = "strict-origin-when-cross-origin";

      media.append(player);

      contentTitle.textContent =
        `${ordinalNames[contentIndex]} 콘텐츠를 열었습니다.`;

      contentDescription.textContent =
        "자동으로 시작되지 않으면 영상 안의 재생 버튼을 눌러주세요.";
    } else {
      const hasAddress = content.url.trim() !== "";

      showPlaceholder(
        hasAddress
          ? "영상 주소를 확인해주세요."
          : "영상 준비 중입니다.",
        hasAddress
          ? "올바른 유튜브 영상 주소를 입력해주세요."
          : "선택한 영상 주소를 코드에 넣으면 여기에 표시됩니다."
      );

      contentTitle.textContent =
        `${ordinalNames[contentIndex]} 콘텐츠`;

      contentDescription.textContent =
        "주소가 없는 상태에서도 다음 콘텐츠로 이동할 수 있습니다.";
    }

    updateNextButton();

    status.textContent =
      contentIndex === contents.length - 1
        ? "마지막 콘텐츠입니다."
        : "오른쪽 버튼으로 다음 콘텐츠를 열 수 있습니다.";

    // VIEWED는 재생 완료 수가 아니라 열어 본 콘텐츠 수입니다.
    contentTitle.setAttribute("tabindex", "-1");
    contentTitle.focus({ preventScroll: true });
  }

   function resetScene03c() {
    contentIndex = -1;
        scene.querySelector("#scene03c-result")
      ?.setAttribute("hidden", "");

    scene.querySelector("#scene03c-result-footer")
      ?.setAttribute("hidden", "");

    scene.dataset.state = "initial";
    delete scene.dataset.contentIndex;

    contentLabel.textContent = "NEXT CONTENT / READY";
    contentTitle.textContent = "다음 영상이 준비되었습니다.";
    contentDescription.textContent =
      "왼쪽 재생 버튼을 눌러 시작해보세요.";

    viewed.textContent = "VIEWED 00";
    status.textContent = "왼쪽 재생 버튼으로 시작해주세요.";

    nextButton.disabled = true;
    setButtonText(nextButton, "다음 콘텐츠 보기");

    // 영상 시작 전과 시작 후 모두 종료할 수 있습니다.
    stopButton.disabled = false;
    stopButton.removeAttribute("aria-disabled");
    stopButton.removeAttribute("title");

    showReadyButton();
  }

  nextButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      !sceneIsActive ||
      scene.dataset.state !== "watching" ||
      contentIndex >= contents.length - 1
    ) {
      return;
    }

    showContent(contentIndex + 1);
  });
  // SCENE 3-C에서 시청을 마치고 SCENE 4로 이동합니다.
  const resultPanel = scene.querySelector("#scene03c-result");
  const resultFooter = scene.querySelector("#scene03c-result-footer");
  const continueButton = scene.querySelector("#scene03c-continue");

  // 그만 보기를 선택하면 먼저 결과를 표시합니다.
  stopButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      !sceneIsActive ||
      !["initial", "watching"].includes(scene.dataset.state) ||
      !resultPanel ||
      !resultFooter
    ) {
      return;
    }

    // 결과 화면으로 넘어갈 때 영상과 소리를 중지합니다.
    clearVideo();

    const openedCount = Math.max(0, contentIndex + 1);
    const nextCount = Math.max(0, openedCount - 1);

    scene.dataset.state = "result";

    resultPanel.hidden = false;
    resultFooter.hidden = false;

    resultPanel.querySelector("#scene03c-result-opened").textContent =
      String(openedCount).padStart(2, "0");

    resultPanel.querySelector(
      "#scene03c-result-next-count"
    ).textContent = String(nextCount).padStart(2, "0");

    const heading = resultPanel.querySelector(
      "#scene03c-result-title"
    );

    const description = resultPanel.querySelector(
      "#scene03c-result-description"
    );

    if (openedCount === 0) {
      heading.textContent =
        "콘텐츠를 열기 전에 멈추기로 했습니다.";

      description.textContent =
        "첫 콘텐츠를 열지 않고 이 체험을 마쳤습니다.";
    } else if (openedCount === contents.length) {
      heading.textContent =
        "준비된 콘텐츠를 모두 열어보았습니다.";

      description.textContent =
        `${openedCount}개의 콘텐츠를 차례로 열어본 뒤 ` +
        "그만 보기를 선택했습니다.";
    } else {
      heading.textContent = "여기서 멈추기로 했습니다.";

      description.textContent =
        `${openedCount}개의 콘텐츠를 열어본 뒤 멈췄습니다. ` +
        "뒤에는 아직 다른 콘텐츠가 남아 있었습니다.";
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    heading.focus({ preventScroll: true });
  });

  // 결과를 확인한 뒤 SCENE 4로 이동합니다.
  continueButton?.addEventListener("click", () => {
    if (
      scene.hidden ||
      !sceneIsActive ||
      scene.dataset.state !== "result"
    ) {
      return;
    }

    const target = document.querySelector("#scene-04");

    if (!target) {
      console.warn("SCENE 4 영역을 찾을 수 없습니다.");
      return;
    }

    clearVideo();

    sceneIsActive = false;
    scene.hidden = true;
    target.hidden = false;

    const indicator = document.querySelector("#scene-number");

    if (indicator) {
      indicator.textContent = "SCENE 04 / 05";
    }

    const progress = target.querySelector('[role="progressbar"]');

    if (progress) {
      progress.setAttribute("aria-valuenow", "4");

      const fill = progress.querySelector("span");

      if (fill) {
        fill.style.width = "80%";
      }
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    target.querySelector("#scene04-title")?.focus({
      preventScroll: true,
    });
  });
  function syncScene03cVisibility() {
    const visible = !scene.hidden;

    if (visible === sceneIsActive) return;

    sceneIsActive = visible;

    if (visible) {
      resetScene03c();
    } else {
      clearVideo();
    }
  }

  new MutationObserver(syncScene03cVisibility).observe(scene, {
    attributes: true,
    attributeFilter: ["hidden"],
  });

  window.addEventListener("pagehide", () => {
    sceneIsActive = false;
    clearVideo();
  });

  window.addEventListener("pageshow", syncScene03cVisibility);

  syncScene03cVisibility();
})();

// SCENE 4: 메모 작성과 알림 체험
(() => {
  const section = document.querySelector("#scene-04");
  if (!section) return;

  // 같은 체험 코드의 중복 연결을 방지합니다.
  if (section.dataset.memoConnected === "true") return;

  const ids = [
    "scene04-back",
    "scene04-task",
    "scene04-input",
    "scene04-reference",
    "scene04-input-status",
    "scene04-complete",
    "scene04-notification",
    "scene04-open-message",
    "scene04-ignore-message",
    "scene04-message",
    "scene04-message-title",
    "scene04-return",
    "scene04-result",
    "scene04-result-title",
    "scene04-result-description",
    "scene04-switch-count",
    "scene04-current-state",
    "scene04-side-description",
    "scene04-finish",
    "scene04-path",
    "scene04-svg-title",
  ];

  const elements = {};

  for (const id of ids) {
    elements[id] = section.querySelector(`#${id}`);
  }

  const missingIds = ids.filter((id) => !elements[id]);

  if (missingIds.length > 0) {
    console.warn(
      "SCENE 4의 메모 체험 HTML이 필요합니다. 없는 ID:",
      missingIds.join(", ")
    );
    return;
  }

  section.dataset.memoConnected = "true";

  const backButton = elements["scene04-back"];
  const task = elements["scene04-task"];
  const input = elements["scene04-input"];
  const reference = elements["scene04-reference"];
  const inputStatus = elements["scene04-input-status"];
  const completeButton = elements["scene04-complete"];

  const notice = elements["scene04-notification"];
  const openButton = elements["scene04-open-message"];
  const ignoreButton = elements["scene04-ignore-message"];

  const message = elements["scene04-message"];
  const messageTitle = elements["scene04-message-title"];
  const returnButton = elements["scene04-return"];

  const result = elements["scene04-result"];
  const resultTitle = elements["scene04-result-title"];
  const resultDescription = elements["scene04-result-description"];

  const count = elements["scene04-switch-count"];
  const currentState = elements["scene04-current-state"];
  const sideDescription = elements["scene04-side-description"];
  const finishButton = elements["scene04-finish"];

  const path = elements["scene04-path"];
  const pathTitle = elements["scene04-svg-title"];
    // 메시지를 업무와 관련된 내용으로 바꿉니다.
  // 알림 카드는 기존 메시지 열기 버튼을 그대로 사용합니다.
  // 알림 카드는 기존 메시지 열기 버튼을 그대로 사용합니다.
  notice.querySelector(".scene04-notice-label").textContent =
    "메시지 · 전시 준비팀";

  openButton.setAttribute(
    "aria-label",
    "민지의 새 메시지와 첨부 시안 확인하기"
  );

  openButton.innerHTML = `
    <span class="scene04-notice-avatar" aria-hidden="true">
      민
    </span>

    <span class="scene04-notice-copy">
      <span class="scene04-notice-topline">
        <strong class="scene04-notice-name">민지</strong>
        <span class="scene04-notice-time">방금</span>
      </span>

      <span class="scene04-notice-preview">
        인쇄 전에 이것만 한번 봐줄래?
        제목 바꾼 버전 첨부했어!
      </span>

      <span class="scene04-notice-file">
        <span aria-hidden="true">▤</span>
        안내문_수정본.pdf
        <span class="scene04-notice-file-size">248 KB</span>
      </span>

      <span class="scene04-notice-bottom">
        <span>눌러서 대화 열기</span>
        <span class="scene04-notice-badge">1</span>
      </span>
    </span>
  `;

  ignoreButton.textContent = "닫기 ×";
  ignoreButton.setAttribute(
    "aria-label",
    "알림을 닫고 메모 계속 작성하기"
  );
  messageTitle.textContent = "민지 · 전시 준비팀";

  message.querySelector(".scene04-message-bubble").innerHTML = `
    <p>인쇄 전에 수정된 시안 확인 부탁해!</p>
    <p>안내문 제목이랑 인쇄 수량만 한 번 더 봐줄래?</p>
    <button type="button" id="scene04-open-proof">
      📎 전시 안내문_수정본.pdf 열기 →
    </button>
  `;
  // 메시지 안의 첨부 파일 카드를 구체화합니다.
  message.querySelector(".scene04-message-bubble").innerHTML = `
    <p class="scene04-chat-time">오늘 · 오후 2:18</p>

    <p>인쇄 전에 이것만 한번 봐줄래?</p>
    <p>제목 바꾼 버전이야. 사진 순서랑 수량도 확인 부탁해!</p>

    <button
      type="button"
      id="scene04-open-proof"
      class="scene04-file-card"
    >
      <span class="scene04-file-icon" aria-hidden="true">PDF</span>

      <span class="scene04-file-copy">
        <strong>전시 안내문_수정본_v02.pdf</strong>
        <small>시안 미리보기 · 2페이지</small>
      </span>

      <span aria-hidden="true">↗</span>
    </button>

    <p class="scene04-chat-followup">
      최종 확인 전에는 인쇄 요청하지 않을게!
    </p>
  `;

  const proofPanel = document.createElement("div");
  proofPanel.id = "scene04-proof";
  proofPanel.hidden = true;

  proofPanel.innerHTML = `
    <div class="scene04-document-header">
      <div>
        <p class="scene04-section-label">첨부 파일 / 미리보기</p>
        <h2 tabindex="-1">전시 안내문_수정본_v02.pdf</h2>
      </div>

      <span class="scene04-document-version">수정본 02</span>
    </div>

    <div class="scene04-pdf-toolbar" aria-label="문서 미리보기 조작">
      <div>
        <button type="button" data-proof-action="previous"
          aria-label="이전 페이지">←</button>

        <span id="scene04-proof-page-status">1 / 2</span>

        <button type="button" data-proof-action="next"
          aria-label="다음 페이지">→</button>
      </div>

      <div>
        <button type="button" data-proof-action="smaller"
          aria-label="시안 축소">−</button>

        <span id="scene04-proof-zoom-status">100%</span>

        <button type="button" data-proof-action="larger"
          aria-label="시안 확대">＋</button>

        <button type="button" data-proof-action="fit">
          맞춤
        </button>
      </div>
    </div>

    <div class="scene04-pdf-viewport" tabindex="0"
      aria-label="안내문 시안. 확대하면 내부를 스크롤할 수 있습니다.">

      <div class="scene04-paper" data-proof-page="1">
        <p class="scene04-paper-kicker">EXHIBITION / INFORMATION</p>

        <h3>각자의 장면이<br>하나의 전시로.</h3>

        <p class="scene04-paper-lead">
          서로 다른 시선으로 기록한 이야기들을 만나보세요.
        </p>

        <div class="scene04-paper-art" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>

        <div class="scene04-paper-meta">
          <p><strong>문서</strong> 전시 안내문</p>
          <p><strong>버전</strong> 수정본 02</p>
          <p><strong>상태</strong> 최종 검토 대기</p>
        </div>

        <footer>체험용 가상 시안 · 1 / 2</footer>
      </div>

      <div class="scene04-paper" data-proof-page="2" hidden>
        <p class="scene04-paper-kicker">PRINT / PRODUCTION NOTE</p>

        <h3>인쇄 전달 사항</h3>

        <div class="scene04-paper-table">
          <p><span>인쇄 수량</span><strong>35부</strong></p>
          <p><span>파일 형식</span><strong>PDF</strong></p>
          <p><span>작품 사진</span><strong>6장</strong></p>
          <p><span>전달 조건</span><strong>최종 승인 후 요청</strong></p>
        </div>

        <h4>확인할 내용</h4>

        <p>
          표지 제목과 소개 문구를 확인하고,
          작품 사진의 순서가 원고와 일치하는지 검토해주세요.
        </p>

        <p class="scene04-paper-warning">
          검토가 끝나기 전에는 인쇄를 요청하지 않습니다.
        </p>

        <footer>체험용 가상 시안 · 2 / 2</footer>
      </div>
    </div>

    <p class="scene04-resource-caption">
      사이트 안에서 제공되는 체험용 문서 미리보기입니다.
    </p>

    <div class="scene04-resource-actions">
      <button type="button" data-view="CHECKLIST">
        인쇄 전 검토하기 →
      </button>
      <button type="button" data-view="MESSAGE">
        대화로 돌아가기
      </button>
      <button type="button" data-view="TASK">
        메모로 돌아가기
      </button>
    </div>
  `;

  const checklistPanel = document.createElement("div");
  checklistPanel.id = "scene04-checklist";
  checklistPanel.hidden = true;

  checklistPanel.innerHTML = `
    <p class="scene04-section-label">검토 요청 / 전시 준비팀</p>
    <h2 tabindex="-1">안내문 인쇄 전 확인</h2>

    <div class="scene04-review-owner">
      <span aria-hidden="true">민</span>
      <div>
        <strong>민지</strong>
        <p>수정본 02 검토 요청</p>
      </div>
      <small>승인 대기</small>
    </div>

    <p class="scene04-resource-caption">
      확인한 항목을 체크해주세요.
      체크 상태는 이 장면을 탐색하는 동안 유지됩니다.
    </p>

    <label class="scene04-check-item">
      <input type="checkbox">
      <span>
        <strong>제목과 소개 문구</strong>
        <small>수정본에 반영된 문구를 확인했습니다.</small>
      </span>
    </label>

    <label class="scene04-check-item">
      <input type="checkbox">
      <span>
        <strong>작품 사진 순서</strong>
        <small>사진 6장의 배치 순서를 확인했습니다.</small>
      </span>
    </label>

    <label class="scene04-check-item">
      <input type="checkbox">
      <span>
        <strong>인쇄 전달 조건</strong>
        <small>35부, 최종 승인 후 요청 조건을 확인했습니다.</small>
      </span>
    </label>

    <p id="scene04-review-status" role="status">
      3개 항목 중 0개 확인
    </p>

    <p class="scene04-review-note">
      체크는 이 체험 안의 개인 확인 표시이며,
      실제 승인이나 인쇄 요청을 보내지 않습니다.
    </p>

    <div class="scene04-resource-actions">
      <button type="button" data-view="PROOF">
        시안 다시 열기
      </button>
      <button type="button" data-view="TASK">
        확인하고 메모로 돌아가기 →
      </button>
    </div>
  `;

  const pathArea = section.querySelector(".scene04-path-area");
  const workspace = section.querySelector(".scene04-workspace");

  workspace.append(proofPanel, checklistPanel);
  workspace.insertBefore(pathArea, task);

  let proofPage = 1;
  let proofZoom = 100;

  function updateProofViewer() {
    proofPanel.querySelectorAll("[data-proof-page]").forEach(
      (page) => {
        page.hidden = Number(page.dataset.proofPage) !== proofPage;
      }
    );

    proofPanel.querySelector("#scene04-proof-page-status").textContent =
      `${proofPage} / 2`;

    proofPanel.querySelector("#scene04-proof-zoom-status").textContent =
      `${proofZoom}%`;

    proofPanel.style.setProperty(
      "--proof-page-width",
      `${proofZoom}%`
    );

    proofPanel.querySelector(
      '[data-proof-action="previous"]'
    ).disabled = proofPage === 1;

    proofPanel.querySelector(
      '[data-proof-action="next"]'
    ).disabled = proofPage === 2;

    proofPanel.querySelector(
      '[data-proof-action="smaller"]'
    ).disabled = proofZoom <= 75;

    proofPanel.querySelector(
      '[data-proof-action="larger"]'
    ).disabled = proofZoom >= 150;
  }

  function updateReviewStatus() {
    const checked = checklistPanel.querySelectorAll(
      'input[type="checkbox"]:checked'
    ).length;

    checklistPanel.querySelector(
      "#scene04-review-status"
    ).textContent = checked === 3
      ? "3개 항목을 모두 확인했습니다."
      : `3개 항목 중 ${checked}개 확인`;
  }

  function resetProofDetails() {
    proofPage = 1;
    proofZoom = 100;

    updateProofViewer();
    updateReviewStatus();

    proofPanel.querySelector(".scene04-pdf-viewport").scrollTop = 0;
    proofPanel.querySelector(".scene04-pdf-viewport").scrollLeft = 0;
  }

  proofPanel.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-proof-action]");

    if (
      !button ||
      section.hidden ||
      proofPanel.hidden ||
      button.disabled
    ) {
      return;
    }

    const action = button.dataset.proofAction;

    if (action === "previous") proofPage = Math.max(1, proofPage - 1);
    if (action === "next") proofPage = Math.min(2, proofPage + 1);
    if (action === "smaller") proofZoom = Math.max(75, proofZoom - 25);
    if (action === "larger") proofZoom = Math.min(150, proofZoom + 25);
    if (action === "fit") proofZoom = 100;

    updateProofViewer();

    if (["previous", "next", "fit"].includes(action)) {
      const viewport = proofPanel.querySelector(
        ".scene04-pdf-viewport"
      );

      viewport.scrollTop = 0;
      viewport.scrollLeft = 0;
    }
  });

  checklistPanel.addEventListener("change", (event) => {
    if (event.target.matches('input[type="checkbox"]')) {
      updateReviewStatus();
    }
  });

  resetProofDetails();
  const viewLabels = {
    TASK: "작업",
    MESSAGE: "메시지",
    PROOF: "첨부 시안",
    CHECKLIST: "확인 사항",
  };

  const viewStates = {
    TASK: "back-to-task",
    MESSAGE: "message",
    PROOF: "proof",
    CHECKLIST: "checklist",
  };

  const panels = {
    TASK: task,
    MESSAGE: message,
    PROOF: proofPanel,
    CHECKLIST: checklistPanel,
  };

  let noticeTimer = null;
  let noticeScheduled = false;
  let noticeShown = false;
  let history = ["TASK"];
  let savedSelection = { start: 0, end: 0 };

  function clearNoticeTimer() {
    window.clearTimeout(noticeTimer);
    noticeTimer = null;
  }

  function normalize(value) {
    return value.replace(/\s+/g, " ").trim();
  }

  function isComplete() {
    return normalize(input.value) === normalize(reference.textContent);
  }

  function isTaskScreen() {
    return ["initial", "task", "back-to-task"].includes(
      section.dataset.state
    );
  }

  function drawHistory() {
    const svg = section.querySelector("#scene04-flow-svg");
    const compact = window.matchMedia("(max-width: 700px)").matches;

    const positions = compact
      ? {
          TASK: { x: 90, y: 65 },
          MESSAGE: { x: 330, y: 65 },
          PROOF: { x: 330, y: 205 },
          CHECKLIST: { x: 90, y: 205 },
        }
      : {
          TASK: { x: 80, y: 65 },
          MESSAGE: { x: 350, y: 65 },
          PROOF: { x: 620, y: 65 },
          CHECKLIST: { x: 350, y: 185 },
        };

    svg.setAttribute(
      "viewBox",
      compact ? "0 0 420 275" : "0 0 700 250"
    );

    path.replaceChildren();

    const visited = new Set(history);
    const transitions = new Map();

    for (let index = 1; index < history.length; index += 1) {
      const from = history[index - 1];
      const to = history[index];
      const key = `${from}:${to}`;

      transitions.set(key, (transitions.get(key) || 0) + 1);
    }

    path.insertAdjacentHTML(
      "beforeend",
      `
        <defs>
          <marker
            id="scene04-map-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 Z" fill="#dfff38"/>
          </marker>
        </defs>
      `
    );

    // 같은 경로의 반복은 연결선에 횟수로 누적합니다.
    transitions.forEach((times, key) => {
      const [from, to] = key.split(":");
      const start = positions[from];
      const end = positions[to];

      if (!start || !end || from === to) return;

      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const distance = Math.hypot(dx, dy);

      const normalX = -dy / distance;
      const normalY = dx / distance;

      const startX = start.x + (dx / distance) * 17;
      const startY = start.y + (dy / distance) * 17;
      const endX = end.x - (dx / distance) * 19;
      const endY = end.y - (dy / distance) * 19;

      const middleX = (startX + endX) / 2;
      const middleY = (startY + endY) / 2;

      const controlX = middleX + normalX * 32;
      const controlY = middleY + normalY * 32;

      const labelX = middleX + normalX * 24;
      const labelY = middleY + normalY * 24;

      path.insertAdjacentHTML(
        "beforeend",
        `
          <g>
            <path
              d="M ${startX} ${startY}
                 Q ${controlX} ${controlY} ${endX} ${endY}"
              fill="none"
              stroke="#dfff38"
              stroke-width="1.6"
              marker-end="url(#scene04-map-arrow)"
            />

            <rect
              x="${labelX - 19}"
              y="${labelY - 10}"
              width="38"
              height="19"
              rx="5"
              fill="#1e1e1e"
            />

            <text
              x="${labelX}"
              y="${labelY + 3}"
              text-anchor="middle"
              fill="#dfff38"
              font-size="11"
            >${times}회</text>
          </g>
        `
      );
    });

    Object.entries(positions).forEach(([name, point]) => {
      const active = visited.has(name);
      const current = history[history.length - 1] === name;

      const color = !active
        ? "#555"
        : name === "TASK"
          ? "#f7f7f2"
          : "#ff4081";

      path.insertAdjacentHTML(
        "beforeend",
        `
          <g>
            ${current ? `
              <circle
                cx="${point.x}"
                cy="${point.y}"
                r="17"
                fill="none"
                stroke="#dfff38"
                stroke-width="1.5"
              />
            ` : ""}

            <circle
              cx="${point.x}"
              cy="${point.y}"
              r="10"
              fill="${color}"
            />

            <text
              x="${point.x}"
              y="${point.y + 34}"
              text-anchor="middle"
              fill="${active ? "#eee" : "#888"}"
              font-size="13"
            >${viewLabels[name]}</text>
          </g>
        `
      );
    });

    count.textContent =
      String(history.length - 1).padStart(2, "0");

    pathTitle.textContent =
      "누적 화면 이동 지도. " +
      history.map((name) => viewLabels[name]).join(" → ") +
      ". 화살표는 이동 방향, 숫자는 해당 방향으로 이동한 횟수입니다.";
  }

  // 창 크기가 바뀌면 지도 배치만 다시 계산합니다.
  window.matchMedia("(max-width: 700px)").addEventListener(
    "change",
    () => {
      if (!section.hidden) drawHistory();
    }
  );
  function moveToView(name) {
    if (
      section.hidden ||
      section.dataset.state === "result" ||
      !panels[name] ||
      history[history.length - 1] === name
    ) {
      return;
    }

    clearNoticeTimer();
    notice.hidden = true;

    if (history[history.length - 1] === "TASK") {
      savedSelection = {
        start: input.selectionStart,
        end: input.selectionEnd,
      };
    }

    Object.values(panels).forEach((panel) => {
      panel.hidden = true;
    });

    panels[name].hidden = false;
    section.dataset.state = viewStates[name];

    history.push(name);
    drawHistory();

    currentState.textContent = {
      TASK: "BACK TO TASK",
      MESSAGE: "CHECKING MESSAGE",
      PROOF: "VIEWING ATTACHMENT",
      CHECKLIST: "CHECKING DETAILS",
    }[name];

    sideDescription.textContent = name === "TASK"
      ? "작성하던 메모로 돌아왔습니다. 내용을 이어서 입력해보세요."
      : `${viewLabels[name]} 화면을 확인하고 있습니다.`;

    if (name === "TASK") {
      input.focus({ preventScroll: true });
      input.setSelectionRange(
        savedSelection.start,
        savedSelection.end
      );
    } else {
      panels[name].querySelector("h2")?.focus({
        preventScroll: true,
      });
    }
  }

  message.querySelector("#scene04-open-proof").addEventListener(
    "click",
    () => moveToView("PROOF")
  );

  [proofPanel, checklistPanel].forEach((panel) => {
    panel.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-view]");
      if (!button) return;

      moveToView(button.dataset.view);
    });
  });

  function resetExperience() {
    clearNoticeTimer();

    section.dataset.state = "initial";

    noticeScheduled = false;
    noticeShown = false;
    history = ["TASK"];
    savedSelection = { start: 0, end: 0 };

    task.hidden = false;
    notice.hidden = true;
    message.hidden = true;
    result.hidden = true;
        proofPanel.hidden = true;
    checklistPanel.hidden = true;

    checklistPanel.querySelectorAll('input[type="checkbox"]').forEach(
      (checkbox) => {
        checkbox.checked = false;
      }
    );
        resetProofDetails();

    input.value = "";
    input.disabled = false;

    inputStatus.textContent = "입력을 시작해보세요.";
    completeButton.disabled = true;

    finishButton.disabled = false;
    finishButton.textContent = "체험 마치기 →";

    currentState.textContent = "FOCUSING ON TASK";
    sideDescription.textContent =
      "왼쪽에서 메모 작성을 시작해보세요.";

    resultTitle.textContent = "";
    resultDescription.textContent = "";

    result.querySelector("#scene04-result-summary")?.remove();

    drawHistory();
  }

  input.addEventListener("input", () => {
    if (section.hidden || !isTaskScreen()) return;

    if (section.dataset.state === "initial") {
      section.dataset.state = "task";
    }

    const complete = isComplete();

    completeButton.disabled = !complete;

    inputStatus.textContent = !input.value.trim()
      ? "입력을 시작해보세요."
      : complete
        ? "메모를 모두 옮겨 적었습니다. 작성 완료를 눌러주세요."
        : "작성 중입니다. 메모의 내용과 문장부호를 확인해주세요.";

    sideDescription.textContent =
      section.dataset.state === "back-to-task"
        ? "작성하던 내용을 이어서 입력해보세요."
        : "현재 작업 메모를 작성하고 있습니다.";

    if (noticeScheduled || !input.value.trim()) return;

    noticeScheduled = true;

    // 입력을 시작한 뒤 4초 후 알림을 한 번 표시합니다.
    noticeTimer = window.setTimeout(() => {
      noticeTimer = null;

      if (section.hidden || !isTaskScreen()) return;

      noticeShown = true;
      notice.hidden = false;

      // 입력 초점을 이동하거나 전환 횟수를 올리지 않습니다.
    }, 4000);
  });
  openButton.addEventListener("click", () => {
    if (
      section.hidden ||
      notice.hidden ||
      !isTaskScreen()
    ) {
      return;
    }

    moveToView("MESSAGE");
  });

  ignoreButton.addEventListener("click", () => {
    if (section.hidden || notice.hidden) return;

    notice.hidden = true;
    input.focus({ preventScroll: true });
  });

  returnButton.addEventListener("click", () => {
    if (
      section.hidden ||
      section.dataset.state !== "message"
    ) {
      return;
    }

    moveToView("TASK");
  });
  function finishExperience(completed) {
    if (
      section.hidden ||
      section.dataset.state === "result"
    ) {
      return;
    }

    clearNoticeTimer();

    // 화면을 바꾸기 전에 작성 상태를 확인합니다.
    const memoCompleted = isComplete();
    const hasMemo = input.value.trim().length > 0;
    const switchCount = history.length - 1;

    section.dataset.state = "result";

    task.hidden = true;
    notice.hidden = true;
    message.hidden = true;
    result.hidden = false;
        proofPanel.hidden = true;
    checklistPanel.hidden = true;

    input.disabled = true;
    finishButton.disabled = true;
    finishButton.textContent = "체험 완료";

    currentState.textContent = "FLOW COMPLETE";
    sideDescription.textContent =
      `이 체험에서 화면 사이를 ${switchCount}번 이동했습니다.`;

    const returnedToTask = history.slice(1).includes("TASK");

    if (returnedToTask) {
      resultTitle.textContent =
        "여러 화면을 확인하고, 메모로 돌아왔습니다.";

      resultDescription.textContent =
        "메시지와 연결된 자료를 확인하는 동안 작업이 잠시 멈췄습니다. " +
        "돌아왔을 때 어디까지 작성했는지 다시 살펴보셨나요?";
    } else if (history.length > 1) {
      resultTitle.textContent =
        "메모에서 시작해 다른 화면으로 이동했습니다.";

      resultDescription.textContent =
        "관련 내용을 확인하다가 다른 화면에서 체험을 마쳤습니다. " +
        "아래에서 실제 이동 순서를 확인해보세요.";
    } else if (noticeShown) {
      resultTitle.textContent =
        "알림이 왔지만 작업 화면에 머물렀습니다.";

      resultDescription.textContent =
        "다른 화면을 열지 않아 화면 전환 횟수는 0회입니다.";
    } else {
      resultTitle.textContent =
        "작업 화면에서 체험을 마쳤습니다.";

      resultDescription.textContent =
        "다른 화면을 열지 않아 화면 전환 횟수는 0회입니다.";
    }
    // 이전 결과가 남아 있으면 제거하고 다시 구성합니다.
    result.querySelector("#scene04-result-summary")?.remove();

    const summary = document.createElement("div");
    summary.id = "scene04-result-summary";

    const routeLabel = document.createElement("p");
    routeLabel.className = "scene04-result-small-label";
    routeLabel.textContent = "내가 지나온 화면";

    const route = document.createElement("div");
    route.className = "scene04-result-route";
    route.setAttribute("aria-label", "실제 화면 이동 순서");

    history.forEach((name, index) => {
      if (index > 0) {
        const arrow = document.createElement("span");
        arrow.className = "scene04-result-arrow";
        arrow.textContent = "→";
        arrow.setAttribute("aria-hidden", "true");
        route.append(arrow);
      }

      const item = document.createElement("span");
      item.className = "scene04-result-route-item";
      item.dataset.type = name;
      item.textContent = viewLabels[name];

      route.append(item);
    });

    const facts = document.createElement("dl");
    facts.className = "scene04-result-facts";

    const countLabel = document.createElement("dt");
    countLabel.textContent = "화면 전환";

    const countValue = document.createElement("dd");
    countValue.textContent = `${switchCount}회`;

    const memoLabel = document.createElement("dt");
    memoLabel.textContent = "메모 작성";

    const memoValue = document.createElement("dd");
    memoValue.textContent = memoCompleted
      ? "작성 완료"
      : hasMemo
        ? "작성 중"
        : "작성 전";

    facts.append(
      countLabel,
      countValue,
      memoLabel,
      memoValue
    );

    const details = document.createElement("details");
    details.className = "scene04-result-memo";

    const detailsTitle = document.createElement("summary");
    detailsTitle.textContent = "내가 작성한 메모 보기";

    const memo = document.createElement("p");
    memo.className = "scene04-result-memo-text";

    // 입력한 내용은 HTML로 해석하지 않고 글자로 표시합니다.
    memo.textContent = hasMemo
      ? input.value
      : "아직 작성한 내용이 없습니다.";

    details.append(detailsTitle, memo);

    summary.append(routeLabel, route, facts, details);

    // 설명 아래, 기존 주의 문구 위에 결과 정보를 넣습니다.
    resultDescription.after(summary);

    drawHistory();

    resultTitle.focus({ preventScroll: true });
  }
  completeButton.addEventListener("click", () => {
    if (!isTaskScreen() || !isComplete()) return;

    finishExperience(true);
  });

  finishButton.addEventListener("click", () => {
    finishExperience(false);
  });

  backButton.addEventListener("click", () => {
    if (section.hidden) return;

    const previous = document.querySelector("#scene-03-c");
    if (!previous) return;

    clearNoticeTimer();

    section.hidden = true;
    previous.hidden = false;

    // 기존 SCENE 3-C의 표시 감지 코드가 초기화합니다.
    const indicator = document.querySelector("#scene-number");

    if (indicator) {
      indicator.textContent = "SCENE 03 / 05";
    }

    const progress = previous.querySelector('[role="progressbar"]');

    if (progress) {
      progress.setAttribute("aria-valuenow", "3");

      const fill = progress.querySelector("span");
      if (fill) fill.style.width = "60%";
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    previous.querySelector("#scene03c-title")?.focus({
      preventScroll: true,
    });
  });

  new MutationObserver(() => {
    if (section.hidden) {
      clearNoticeTimer();
      return;
    }

    // 마지막 장면에서 돌아오면 완성된 결과를 유지합니다.
    if (
      section.dataset.preserveResult === "true" &&
      section.dataset.state === "result"
    ) {
      delete section.dataset.preserveResult;
      return;
    }

    delete section.dataset.preserveResult;
    resetExperience();
  }).observe(section, {
    attributes: true,
    attributeFilter: ["hidden"],
  });

  window.addEventListener("pagehide", clearNoticeTimer);

  resetExperience();
})();
// SCENE 5: 일상의 한 순간을 직접 재구성합니다.
(() => {
  const scene = document.querySelector("#scene-05");
  const previous = document.querySelector("#scene-04");
  const nextButton = document.querySelector("#scene04-to-scene05");

  if (!scene || !previous || !nextButton) return;

  const backButton = scene.querySelector("#scene05-back");
  const editor = scene.querySelector("#scene05-editor");

  const purpose = scene.querySelector("#scene05-purpose");
  const customWrap = scene.querySelector("#scene05-custom-wrap");
  const customPurpose = scene.querySelector(
    "#scene05-custom-purpose"
  );

  const apps = scene.querySelector("#scene05-apps");
  const undoButton = scene.querySelector("#scene05-undo");
  const clearButton = scene.querySelector("#scene05-clear");
  const routeStatus = scene.querySelector("#scene05-route-status");

  const endings = [
    ...scene.querySelectorAll('input[name="scene05-ending"]'),
  ];

  const createButton = scene.querySelector("#scene05-create");
  const formStatus = scene.querySelector("#scene05-form-status");

  const previewLabel = scene.querySelector("#scene05-preview-label");
  const previewTitle = scene.querySelector("#scene05-preview-title");
  const purposePreview = scene.querySelector(
    "#scene05-purpose-preview"
  );

  const routeList = scene.querySelector("#scene05-route");
  const empty = scene.querySelector("#scene05-empty");
  const finalPanel = scene.querySelector("#scene05-final");
  const endingPreview = scene.querySelector(
    "#scene05-ending-preview"
  );
  const reflection = scene.querySelector("#scene05-reflection");

  const editButton = scene.querySelector("#scene05-edit");
  const restartButton = scene.querySelector("#scene05-restart");

  const appData = {
    message: { name: "메시지", icon: "💬" },
    instagram: { name: "Instagram", icon: "◎" },
    youtube: { name: "YouTube", icon: "▶" },
    search: { name: "검색", icon: "⌕" },
    shopping: { name: "쇼핑", icon: "🛍" },
    news: { name: "뉴스", icon: "▤" },
    mail: { name: "메일", icon: "✉" },
    phone: { name: "전화", icon: "☎" },
    other: { name: "기타", icon: "···" },
  };

  const endingData = {
    returned: {
      label: "처음 하려던 일로 돌아옴",
      reflection:
        "여러 화면을 지난 뒤 처음 하려던 일로 돌아왔습니다. " +
        "돌아오게 된 계기가 기억나나요?",
    },
    continued: {
      label: "다른 일을 이어감",
      reflection:
        "처음 목적에서 다른 일로 흐름이 이어졌습니다. " +
        "그 이동은 필요했던 확인이었나요, 우연히 발견한 관심이었나요?",
    },
    closed: {
      label: "화면을 끔",
      reflection:
        "어느 순간 화면을 닫으며 이 장면을 마쳤습니다. " +
        "그만 보기로 한 순간이 기억나나요?",
    },
    unsure: {
      label: "잘 기억나지 않음",
      reflection:
        "마무리가 선명하지 않은 순간도 있습니다. " +
        "지금 떠오르는 경로만으로 오늘의 한 장면을 남겼습니다.",
    },
  };

  let route = [];

  function getPurpose() {
    return purpose.value === "custom"
      ? customPurpose.value.trim()
      : purpose.value;
  }

  function getEnding() {
    return endings.find((radio) => radio.checked)?.value || "";
  }

  function setHeader(number, target) {
    const indicator = document.querySelector("#scene-number");

    if (indicator) {
      indicator.textContent =
        `SCENE ${String(number).padStart(2, "0")} / 05`;
    }

    const progress = target.querySelector('[role="progressbar"]');

    if (progress) {
      progress.setAttribute("aria-valuenow", String(number));

      const fill = progress.querySelector("span");

      if (fill) {
        fill.style.width = `${number * 20}%`;
      }
    }
  }

  function scrollToHeading(target, selector) {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    target.querySelector(selector)?.focus({
      preventScroll: true,
    });
  }

  function renderRoute() {
    routeList.replaceChildren();

    route.forEach((key, index) => {
      const item = appData[key];
      const row = document.createElement("li");
      const label = document.createElement("span");

      label.className = "scene05-route-item";
      label.textContent = `${item.icon} ${item.name}`;

      row.setAttribute(
        "aria-label",
        `${index + 1}번째 화면: ${item.name}`
      );

      row.append(label);
      routeList.append(row);
    });

    empty.hidden = route.length > 0;
    undoButton.disabled = route.length === 0;
    clearButton.disabled = route.length === 0;
  }

  function updateForm() {
    if (scene.dataset.state === "final") return;

    const purposeText = getPurpose();
    const ending = getEnding();

    customWrap.hidden = purpose.value !== "custom";

    purposePreview.textContent =
      purposeText || "아직 선택하지 않았습니다.";

    previewTitle.textContent = purposeText
      ? "처음에는 이 일을 하려고 화면을 켰습니다."
      : "그때 무엇을 하려던 참이었나요?";

    const ready =
      Boolean(purposeText) &&
      route.length > 0 &&
      Boolean(ending);

    createButton.disabled = !ready;

    formStatus.textContent = ready
      ? "기억나는 장면을 확인할 준비가 되었습니다."
      : "처음 목적, 기억나는 화면, 마무리를 선택해주세요.";

    routeStatus.textContent = route.length
      ? `${route.length}개의 화면을 순서대로 추가했습니다.`
      : "아직 추가한 화면이 없습니다.";

    renderRoute();
  }

  function resetScene05() {
    scene.dataset.state = "editing";

    route = [];
    purpose.value = "";
    customPurpose.value = "";

    endings.forEach((radio) => {
      radio.checked = false;
    });

    editor.hidden = false;
    finalPanel.hidden = true;

    previewLabel.textContent = "YOUR MOMENT / PREVIEW";
    endingPreview.textContent = "";
    reflection.textContent = "";

    updateForm();
  }

  purpose.addEventListener("change", () => {
    updateForm();

    if (purpose.value === "custom") {
      customPurpose.focus({ preventScroll: true });
    }
  });

  customPurpose.addEventListener("input", updateForm);

  endings.forEach((radio) => {
    radio.addEventListener("change", updateForm);
  });

  apps.addEventListener("click", (event) => {
    if (
      scene.hidden ||
      scene.dataset.state !== "editing"
    ) {
      return;
    }

    const button = event.target.closest("button[data-app]");
    if (!button || !appData[button.dataset.app]) return;

    // 같은 항목도 누른 순서대로 추가합니다.
    route.push(button.dataset.app);
    updateForm();
  });

  undoButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      scene.dataset.state !== "editing"
    ) {
      return;
    }

    route.pop();
    updateForm();
  });

  clearButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      scene.dataset.state !== "editing"
    ) {
      return;
    }

    route = [];
    updateForm();
  });

  createButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      scene.dataset.state !== "editing" ||
      !getPurpose() ||
      !route.length ||
      !endingData[getEnding()]
    ) {
      return;
    }

    const ending = endingData[getEnding()];

    scene.dataset.state = "final";
    editor.hidden = true;
    finalPanel.hidden = false;

    previewLabel.textContent = "YOUR MOMENT / REFLECTION";
    previewTitle.textContent = "오늘의 한 장면을 다시 펼쳐보면";

    purposePreview.textContent = getPurpose();
    endingPreview.textContent = ending.label;
    reflection.textContent = ending.reflection;

    scrollToHeading(scene, "#scene05-preview-title");
  });

  editButton.addEventListener("click", () => {
    if (scene.hidden) return;

    scene.dataset.state = "editing";
    editor.hidden = false;
    finalPanel.hidden = true;

    previewLabel.textContent = "YOUR MOMENT / PREVIEW";

    updateForm();
    purpose.focus({ preventScroll: true });
  });

  nextButton.addEventListener("click", () => {
    if (
      previous.hidden ||
      previous.dataset.state !== "result"
    ) {
      return;
    }

    previous.dataset.preserveResult = "true";
    previous.hidden = true;

    resetScene05();
    scene.hidden = false;

    setHeader(5, scene);
    scrollToHeading(scene, "#scene05-title");
  });

  backButton.addEventListener("click", () => {
    if (scene.hidden) return;

    scene.hidden = true;

    if (previous.dataset.state === "result") {
      previous.dataset.preserveResult = "true";
    } else {
      delete previous.dataset.preserveResult;
    }

    previous.hidden = false;

    setHeader(4, previous);

    scrollToHeading(
      previous,
      previous.dataset.state === "result"
        ? "#scene04-result-title"
        : "#scene04-title"
    );
  });

  restartButton.addEventListener("click", () => {
    if (
      scene.hidden ||
      scene.dataset.state !== "final"
    ) {
      return;
    }

    // 페이지를 새로 불러와 전체 체험을 처음부터 시작합니다.
    window.location.reload();
  });

  resetScene05();
})();
// SCENE 2: 여러 알림과 독립된 메시지 창
(() => {
  const scene = document.querySelector("#scene-02");
  const readingArea = scene?.querySelector("#scene02-reading-area");
  const reading = scene?.querySelector("#scene02-long-reading");

  const originalMessageButton = scene?.querySelector(
    "#scene02-message-button"
  );

  const originalReturnButton = scene?.querySelector(
    "#scene02-message-return"
  );

  if (
    !scene ||
    !readingArea ||
    !reading ||
    !originalMessageButton ||
    !originalReturnButton
  ) {
    console.warn(
      "SCENE 2: 읽기 영역과 기존 메시지 버튼의 ID를 확인해주세요."
    );
    return;
  }

  if (scene.dataset.multiWindowsConnected === "true") return;
  scene.dataset.multiWindowsConnected = "true";

  scene.classList.add("scene02-multi-mode");

  const stack = document.createElement("div");
  stack.id = "scene02-multi-stack";
  stack.setAttribute("aria-label", "도착한 알림 목록");

  const windows = document.createElement("div");
  windows.id = "scene02-multi-windows";

  const status = document.createElement("p");
  status.id = "scene02-multi-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  scene.append(stack, windows);
  readingArea.append(status);

  const messages = [
    {
      delay: 5000,
      sender: "친구",
      icon: "💬",
      preview: "지금 뭐 하고 있어?",
      title: "잠깐 얘기할 수 있어?",
      description:
        "아까 하던 이야기 생각나서! 시간 될 때 확인해줘.",
      color: "#ff4081",
    },
    {
      delay: 6500,
      sender: "모임 단체 대화",
      icon: "👥",
      preview: "오늘 만나는 장소가 바뀌었어요.",
      title: "약속 장소 변경!",
      description:
        "원래 만나기로 한 곳 대신 역 앞 카페로 와주세요. 다른 친구들에게도 알려주세요.",
      color: "#b39aff",
    },
    {
      delay: 8000,
      sender: "관심 소식",
      icon: "✨",
      preview: "기다리던 새 소식이 올라왔어요.",
      title: "새로운 이야기가 도착했어요.",
      description:
        "관심 있게 보던 주제의 새 게시물이 등록됐습니다. 잠깐 살펴보시겠어요?",
      color: "#ffb96b",
    },
    {
      delay: 9500,
      sender: "일정 안내",
      icon: "📅",
      preview: "오늘 확인할 일정이 있어요.",
      title: "놓친 일정은 없나요?",
      description:
        "잠시 뒤 예정된 약속이 있습니다. 이동 시간과 준비할 내용을 확인해주세요.",
      color: "#69d5e3",
    },
  ];

  const timers = new Set();
  const arrived = new Set();
  const opened = new Map();
  const closed = new Set();

  let visible = false;
  let sessionRunning = false;
  let messageStateStarted = false;
  let completed = false;
  let highestLayer = 1000;
    // 오른쪽 보조 패널에 실제로 열어본 화면을 기록합니다.
  const trackerPanel = scene.querySelector(
    ".scene02-layout > :last-child"
  );

  let activityHistory = [];
  let trackerList = null;
  let trackerStatus = null;
  let trackerDescription = null;

  if (
    trackerPanel &&
    !trackerPanel.classList.contains("scene02-reading")
  ) {
    trackerPanel.classList.add("scene02-custom-tracker");

    const tracker = document.createElement("div");
    tracker.id = "scene02-multi-tracker";

    tracker.innerHTML = `
      <p class="scene02-tracker-label">
        ATTENTION TRACKER
      </p>

      <h2>읽는 사이, 어떤 화면을 열었나요?</h2>

      <p id="scene02-tracker-description">
        글을 읽는 동안 열어본 화면이 순서대로 기록됩니다.
      </p>

      <p class="scene02-tracker-small-label">
        열어본 화면
      </p>

      <ol id="scene02-tracker-list"></ol>

      <div class="scene02-tracker-footer">
        <span>현재 상태</span>
        <strong id="scene02-tracker-status">
          글 읽는 중
        </strong>
      </div>
    `;

    trackerPanel.append(tracker);

    trackerList = tracker.querySelector("#scene02-tracker-list");
    trackerStatus = tracker.querySelector("#scene02-tracker-status");
    trackerDescription = tracker.querySelector(
      "#scene02-tracker-description"
    );
  }

  function renderActivityHistory() {
    if (!trackerList) return;

    trackerList.replaceChildren();

    const entries = [
      { label: "글 읽기", type: "reading" },
      ...activityHistory,
    ];

    if (completed) {
      entries.push({
        label: "글로 돌아오기",
        type: "reading",
      });
    }

    entries.forEach((entry, index) => {
      const row = document.createElement("li");
      row.dataset.type = entry.type;

      const number = document.createElement("span");
      number.className = "scene02-tracker-number";
      number.textContent = String(index + 1).padStart(2, "0");

      const label = document.createElement("span");
      label.textContent = entry.label;

      row.append(number, label);
      trackerList.append(row);
    });

    if (completed) {
      trackerStatus.textContent = "다시 읽는 중";
      trackerDescription.textContent =
        "열었던 메시지 창을 모두 닫고 읽던 글로 돌아왔습니다.";
    } else if (opened.size > 0) {
      trackerStatus.textContent =
        `메시지 창 ${opened.size}개 열림`;

      trackerDescription.textContent =
        "열어본 알림이 클릭한 순서대로 쌓입니다.";
    } else {
      trackerStatus.textContent = "글 읽는 중";

      trackerDescription.textContent = activityHistory.length
        ? "현재 열린 메시지 창은 없습니다. 다른 알림은 남아 있을 수 있습니다."
        : "글을 읽는 동안 열어본 화면이 순서대로 기록됩니다.";
    }
  }

  function clearTimers() {
    timers.forEach((timer) => {
      window.clearTimeout(timer);
    });

    timers.clear();
  }

  function updateStatus() {
    renderActivityHistory();

    scene.classList.toggle(
      "scene02-has-windows",
      opened.size > 0
    );

    if (completed) {
      status.textContent =
        "메시지 창을 모두 닫았습니다. 읽던 글을 이어서 읽어보세요.";
      return;
    }

    if (!arrived.size) {
      status.textContent = "";
      return;
    }

    const waiting = arrived.size - closed.size - opened.size;

    status.textContent =
      `열린 메시지 ${opened.size}개 · 확인하지 않은 알림 ${waiting}개`;
  }

  function clearSession() {
    clearTimers();

    stack.replaceChildren();
    windows.replaceChildren();

    arrived.clear();
    opened.clear();
    closed.clear();

    scene.classList.remove("scene02-has-windows");

    status.textContent = "";
    sessionRunning = false;
    messageStateStarted = false;
    completed = false;
    highestLayer = 1000;

    activityHistory = [];
    renderActivityHistory();
  }

  function finishIfReady() {
    if (
      completed ||
      scene.hidden ||
      closed.size !== messages.length
    ) {
      return;
    }

    completed = true;
    sessionRunning = false;
    clearTimers();

    // 기존 다시 읽기 처리와 다음 장면 연결을 사용합니다.
    if (messageStateStarted) {
      originalReturnButton.click();
    }

    updateStatus();
    reading.focus({ preventScroll: true });
  }

  function closeWindow(index) {
    const entry = opened.get(index);
    if (!entry) return;

    const hadFocus = entry.element.contains(document.activeElement);

    entry.element.remove();
    opened.delete(index);
    closed.add(index);

    updateStatus();
    finishIfReady();

    if (!completed && hadFocus) {
      const remaining = [...opened.values()];
      const lastWindow = remaining[remaining.length - 1];

      if (lastWindow) {
        lastWindow.closeButton.focus({ preventScroll: true });
      } else {
        const nextNotice = stack.querySelector("button");

        if (nextNotice) {
          nextNotice.focus({ preventScroll: true });
        } else {
          reading.focus({ preventScroll: true });
        }
      }
    }
  }

  function openWindow(index, trigger) {
    if (
      scene.hidden ||
      !sessionRunning ||
      closed.has(index)
    ) {
      return;
    }

    const existing = opened.get(index);

    if (existing) {
      existing.element.style.zIndex = String(++highestLayer);
      existing.closeButton.focus({ preventScroll: true });
      return;
    }

    // 처음 확인할 때만 기존 메시지 상태로 전환합니다.
    if (!messageStateStarted) {
      if (
        originalMessageButton.disabled ||
        originalMessageButton.getAttribute("aria-disabled") === "true"
      ) {
        console.warn(
          "SCENE 2: 기존 메시지 확인 버튼이 비활성화되어 있습니다."
        );
        return;
      }

      originalMessageButton.click();

      if (scene.dataset.state !== "message") {
        console.warn(
          "SCENE 2: 기존 메시지 상태 전환 코드를 확인해주세요."
        );
        return;
      }

      messageStateStarted = true;
    }

    const item = messages[index];

    const popup = document.createElement("section");
    popup.className = "scene02-floating-message";
    popup.dataset.position = String(index);
    popup.style.setProperty("--message-color", item.color);
    popup.style.zIndex = String(++highestLayer);

    popup.setAttribute("role", "dialog");
    popup.setAttribute(
      "aria-labelledby",
      `scene02-floating-title-${index}`
    );

    // 배경과 다른 창을 계속 사용할 수 있는 독립된 창입니다.
    const header = document.createElement("div");
    header.className = "scene02-floating-header";

    const heading = document.createElement("h3");
    heading.id = `scene02-floating-title-${index}`;
    heading.textContent = `${item.icon} ${item.sender}`;

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "scene02-floating-close";
    closeButton.textContent = "닫기 ×";
    closeButton.setAttribute(
      "aria-label",
      `${item.sender} 메시지 닫기`
    );

    header.append(heading, closeButton);

    const body = document.createElement("div");
    body.className = "scene02-floating-body";

    const sender = document.createElement("div");
    sender.className = "scene02-floating-sender";

    const avatar = document.createElement("span");
    avatar.className = "scene02-floating-avatar";
    avatar.textContent = item.icon;
    avatar.setAttribute("aria-hidden", "true");

    const senderName = document.createElement("span");
    senderName.textContent = item.sender;

    sender.append(avatar, senderName);

    const text = document.createElement("p");
    text.className = "scene02-floating-text";
    text.textContent = item.title;

    const description = document.createElement("p");
    description.className = "scene02-floating-description";
    description.textContent = item.description;

    body.append(sender, text, description);
    popup.append(header, body);

    closeButton.addEventListener("click", () => {
      closeWindow(index);
    });

    popup.addEventListener("pointerdown", () => {
      popup.style.zIndex = String(++highestLayer);
    });

    windows.append(popup);

    opened.set(index, {
      element: popup,
      closeButton,
    });
        const activityLabels = [
      "친구 메시지",
      "단체 대화",
      "관심 소식",
      "일정 안내",
    ];

    activityHistory.push({
      label: activityLabels[index],
      type: "message",
    });

    // 선택한 알림만 창으로 바뀌고 다른 알림은 남습니다.
    trigger.remove();

    updateStatus();
    closeButton.focus({ preventScroll: true });
  }

  function showNotice(index) {
    if (scene.hidden || !sessionRunning || completed) return;

    const item = messages[index];

    arrived.add(index);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "scene02-multi-notice";

    const sender = document.createElement("small");
    sender.textContent = `${item.icon} ${item.sender} · 지금`;

    const preview = document.createElement("strong");
    preview.textContent = item.preview;

    const action = document.createElement("span");
    action.textContent = "메시지 펼쳐 보기 ↗";

    button.append(sender, preview, action);

    button.addEventListener("click", () => {
      openWindow(index, button);
    });

    stack.prepend(button);
    stack.scrollTop = 0;

    updateStatus();
  }

  function startSession() {
    clearSession();

    // 다음 장면에서 다시 읽기 상태로 돌아오는 경우에는 재시작하지 않습니다.
    if (scene.dataset.state === "back-to-reading") return;

    sessionRunning = true;
    reading.scrollTop = 0;

    messages.forEach((item, index) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        showNotice(index);
      }, item.delay);

      timers.add(timer);
    });
  }

  function syncVisibility() {
    const nowVisible = !scene.hidden;

    if (!nowVisible) {
      visible = false;
      clearSession();
      return;
    }

    if (!visible) {
      visible = true;
      startSession();
    }
  }

  new MutationObserver(syncVisibility).observe(scene, {
    attributes: true,
    attributeFilter: ["hidden"],
  });

  window.addEventListener("pagehide", () => {
    visible = false;
    clearSession();
  });

  window.addEventListener("pageshow", syncVisibility);

  syncVisibility();
})();
// SCENE 4: 주의 이동 경로를 오른쪽의 주요 영역으로 옮깁니다.
(() => {
  function placeAttentionFlow() {
    const scene = document.querySelector("#scene-04");
    if (!scene) return;

    const flow = scene.querySelector(".scene04-path-area");
    const summary = scene.querySelector(".scene04-summary");

    if (!flow || !summary) return;

    // 기존 요소를 이동하므로 경로나 이벤트가 복제되지 않습니다.
    if (flow.parentElement !== summary) {
      summary.prepend(flow);
    }

    scene.classList.add("scene04-flow-prominent");
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      placeAttentionFlow,
      { once: true }
    );
  } else {
    placeAttentionFlow();
  }
})();