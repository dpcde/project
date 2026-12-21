(() => {
  const report = document.querySelector('#report-text');
  const messages = document.querySelector('#messages');
  const voiceButton = document.querySelector('#voice-button');
  const voiceStatus = document.querySelector('#voice-status');
  let chunks = [];

  const addMessage = (text) => {
    const empty = messages.querySelector('.empty-chat');
    if (empty) empty.remove();
    const item = document.createElement('p');
    item.className = 'message';
    item.textContent = text;
    messages.append(item);
  };
  const currentReport = () => chunks.join('\n\n');

  document.querySelector('#begin-report').addEventListener('click', () => {
    document.querySelector('#assistente').scrollIntoView({behavior: 'smooth'});
    window.setTimeout(() => report.focus(), 350);
  });

  document.querySelectorAll('.topic').forEach((button) => button.addEventListener('click', () => {
    document.querySelector('#assistente').scrollIntoView({behavior: 'smooth'});
    window.setTimeout(() => {
      if (!report.value.trim()) report.value = `Situação: ${button.dataset.topic}. `;
      report.focus();
    }, 350);
  }));

  document.querySelector('#send-message').addEventListener('click', () => {
    const text = report.value.trim();
    if (!text) { report.focus(); return; }
    chunks.push(text);
    addMessage(text);
    report.value = '';
    report.focus();
  });
  report.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      document.querySelector('#send-message').click();
    }
  });
  document.querySelector('#clear-report').addEventListener('click', () => {
    chunks = [];
    messages.replaceChildren(Object.assign(document.createElement('p'), {className: 'empty-chat', textContent: 'Seu texto aparece aqui para você revisar.'}));
    report.value = '';
    document.querySelector('#review-panel').hidden = true;
    report.focus();
  });
  document.querySelector('#review-report').addEventListener('click', () => {
    const panel = document.querySelector('#review-panel');
    panel.hidden = false;
    document.querySelector('#review-text').value = currentReport();
    panel.scrollIntoView({behavior: 'smooth', block: 'nearest'});
    document.querySelector('#review-text').focus();
  });
  document.querySelector('#copy-report').addEventListener('click', async () => {
    const text = document.querySelector('#review-text').value;
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Texto copiado.';
    } catch {
      const area = document.querySelector('#review-text');
      area.select();
      status.textContent = 'Selecione e copie o texto usando o teclado.';
    }
  });

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceButton.disabled = true;
    voiceButton.title = 'Ditado por voz indisponível neste navegador';
    voiceStatus.textContent = 'Ditado por voz não está disponível neste navegador.';
  } else {
    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.interimResults = true;
    recognition.continuous = false;
    let finalText = '';
    recognition.onstart = () => { voiceButton.setAttribute('aria-pressed', 'true'); voiceStatus.textContent = 'Ouvindo… fale quando estiver pronto.'; };
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) finalText += event.results[i][0].transcript;
        else interim += event.results[i][0].transcript;
      }
      report.value = `${report.value} ${finalText} ${interim}`.trim();
    };
    recognition.onerror = (event) => { voiceStatus.textContent = event.error === 'not-allowed' ? 'Permissão de microfone negada. Você pode digitar normalmente.' : 'Não foi possível reconhecer a voz. Tente novamente ou digite.'; };
    recognition.onend = () => { voiceButton.setAttribute('aria-pressed', 'false'); if (voiceStatus.textContent.startsWith('Ouvindo')) voiceStatus.textContent = 'Transcrição pronta. Revise antes de adicionar.'; finalText = ''; };
    voiceButton.addEventListener('click', () => {
      if (voiceButton.getAttribute('aria-pressed') === 'true') recognition.stop();
      else { finalText = ''; try { recognition.start(); } catch { voiceStatus.textContent = 'Aguarde um instante e tente novamente.'; } }
    });
  }

  const dialog = document.querySelector('#settings-dialog');
  document.querySelector('[data-open-settings]').addEventListener('click', () => dialog.showModal());
  document.querySelector('[data-close-settings]').addEventListener('click', () => dialog.close());
  document.querySelector('#font-size').addEventListener('input', (event) => {
    const size = Number(event.target.value);
    document.documentElement.style.fontSize = `${size}%`;
    document.querySelector('#font-size-value').textContent = `${size}%`;
  });
  document.querySelector('#contrast-toggle').addEventListener('change', (event) => document.body.classList.toggle('high-contrast', event.target.checked));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('reduce-motion');
})();
