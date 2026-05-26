(function () {
  const config = window.examConfig;
  if (!config) return;

  let currentIndex = 0;
  let tabSwitchCount = 0;
  const answers = {};

  // Security: disable copy/paste
  if (config.settings.disableCopyPaste) {
    document.addEventListener('copy', (e) => e.preventDefault());
    document.addEventListener('paste', (e) => e.preventDefault());
    document.addEventListener('cut', (e) => e.preventDefault());
  }

  // Security: disable right click
  if (config.settings.disableRightClick) {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // Tab switch detection
  if (config.settings.tabSwitchDetection) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        tabSwitchCount++;
        fetch(`/exams/attempts/${config.attemptId}/tab-switch`, { method: 'POST' });
        Swal.fire({ icon: 'warning', title: 'Tab Switch Detected', text: `Warning: ${tabSwitchCount} tab switch(es) recorded.`, timer: 3000 });
      }
    });
  }

  // Full screen mode
  if (config.settings.fullScreenMode) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  }

  // Timer
  const startTime = new Date(config.startedAt).getTime();
  const endTime = startTime + config.durationMinutes * 60 * 1000;
  const timerEl = document.getElementById('timerDisplay');
  const timerContainer = document.getElementById('examTimer');

  function updateTimer() {
    const remaining = endTime - Date.now();
    if (remaining <= 0) {
      submitExam(true);
      return;
    }
    const h = Math.floor(remaining / 3600000);
    const m = Math.floor((remaining % 3600000) / 60000);
    const s = Math.floor((remaining % 60000) / 1000);
    timerEl.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;

    if (remaining < 300000) timerContainer.classList.add('warning');
    if (remaining < 60000) timerContainer.classList.add('danger');
  }

  setInterval(updateTimer, 1000);
  updateTimer();

  // Navigation
  function showQuestion(index) {
    document.querySelectorAll('.question-block').forEach((el, i) => {
      el.classList.toggle('active', i === index);
      el.classList.toggle('d-none', i !== index);
    });
    document.querySelectorAll('.q-nav-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === index);
    });
    currentIndex = index;
  }

  document.getElementById('btnPrev')?.addEventListener('click', () => {
    if (currentIndex > 0) { saveCurrentAnswer(); showQuestion(currentIndex - 1); }
  });

  document.getElementById('btnNext')?.addEventListener('click', () => {
    if (currentIndex < config.totalQuestions - 1) { saveCurrentAnswer(); showQuestion(currentIndex + 1); }
  });

  document.querySelectorAll('.q-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      saveCurrentAnswer();
      showQuestion(parseInt(btn.dataset.index, 10));
    });
  });

  function getCurrentQuestionEl() {
    return document.querySelector(`.question-block[data-index="${currentIndex}"]`);
  }

  function saveCurrentAnswer() {
    const block = getCurrentQuestionEl();
    if (!block) return;
    const qid = block.dataset.qid;
    const radios = block.querySelectorAll('input[type="radio"]:checked');
    const checks = block.querySelectorAll('input[type="checkbox"]:checked');
    const textInput = block.querySelector('textarea, input[type="number"]');

    const answer = { questionId: qid };
    if (radios.length) answer.selectedOptionIds = [parseInt(radios[0].value, 10)];
    if (checks.length) answer.selectedOptionIds = Array.from(checks).map(c => parseInt(c.value, 10));
    if (textInput) {
      if (textInput.type === 'number') answer.numericalAnswer = parseFloat(textInput.value);
      else answer.textAnswer = textInput.value;
    }

    answers[qid] = answer;

    const navBtn = document.querySelector(`.q-nav-btn[data-qid="${qid}"]`);
    if (navBtn && (answer.selectedOptionIds?.length || answer.textAnswer || answer.numericalAnswer != null)) {
      navBtn.classList.remove('not-answered');
      navBtn.classList.add('answered');
    }

    updateProgress();
  }

  function updateProgress() {
    const answered = Object.keys(answers).length;
    document.getElementById('answeredCount').textContent = answered;
    document.getElementById('progressBar').style.width = `${(answered / config.totalQuestions) * 100}%`;
  }

  document.getElementById('btnSave')?.addEventListener('click', async () => {
    saveCurrentAnswer();
    await saveToServer();
    Swal.fire({ icon: 'success', title: 'Saved', timer: 1500, showConfirmButton: false });
  });

  document.getElementById('btnReview')?.addEventListener('click', () => {
    const block = getCurrentQuestionEl();
    const qid = block?.dataset.qid;
    const navBtn = document.querySelector(`.q-nav-btn[data-qid="${qid}"]`);
    navBtn?.classList.add('review');
  });

  async function saveToServer() {
    const block = getCurrentQuestionEl();
    const qid = block?.dataset.qid;
    const answer = answers[qid];
    if (!answer) return;

    await fetch('/exams/answers/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attemptId: config.attemptId, questionId: qid, answer }),
    });
  }

  async function submitExam(autoSubmit = false) {
    if (!autoSubmit) {
      const result = await Swal.fire({
        title: 'Submit Exam?',
        text: 'Are you sure you want to submit?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Submit',
        confirmButtonColor: '#ef4444',
      });
      if (!result.isConfirmed) return;
    }

    saveCurrentAnswer();
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    for (const qid in answers) {
      await fetch('/exams/answers/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attemptId: config.attemptId, questionId: parseInt(qid), answer: answers[qid] }),
      }).catch(() => {});
    }
    try {
      const res = await fetch(`/exams/attempts/${config.attemptId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoSubmit, timeSpentSeconds: timeSpent, tabSwitchCount }),
      });
      if (res.redirected) window.location.href = res.url;
      else window.location.href = '/exams';
    } catch {
      window.location.href = '/exams';
    }
  }

  document.getElementById('btnSubmit')?.addEventListener('click', () => submitExam(false));

  window.addEventListener('beforeunload', (e) => {
    e.preventDefault();
    e.returnValue = '';
  });
})();
