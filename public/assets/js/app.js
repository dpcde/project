(() => {
  document.querySelectorAll('input[name="immediate-danger"]').forEach((radio) => radio.addEventListener('change', () => {
    const message = document.querySelector('#triage-message');
    message.textContent = radio.value === 'yes'
      ? 'Priorize sua segurança. Afaste-se do perigo e ligue 190. Para urgência médica, ligue 192. Não espere o preenchimento deste formulário.'
      : radio.value === 'unknown'
        ? 'Se houver risco imediato, afaste-se para um local seguro e ligue 190. Para urgência médica, ligue 192.'
        : 'Se a situação mudar e surgir perigo imediato, afaste-se para um local seguro e ligue 190.';
  }));
  const form = document.querySelector('#report-form');
  const steps = [...document.querySelectorAll('.form-step')];
  const stepCount = document.querySelector('#step-count');
  const progress = document.querySelector('#progress-bar');
  const labels = [...document.querySelectorAll('.step-progress li')];
  let activeStep = 0;

  const showStep = (index) => {
    activeStep = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, i) => { step.hidden = i !== activeStep; });
    labels.forEach((label, i) => {
      if (i === activeStep) label.setAttribute('aria-current', 'step');
      else label.removeAttribute('aria-current');
    });
    stepCount.textContent = `Etapa ${activeStep + 1} de ${steps.length}`;
    progress.style.width = `${((activeStep + 1) / steps.length) * 100}%`;
    steps[activeStep].querySelector('h3').focus({preventScroll: true});
    document.querySelector('#formulario').scrollIntoView({behavior: 'smooth', block: 'start'});
  };
  steps.forEach((step) => step.querySelector('h3').setAttribute('tabindex', '-1'));
  document.querySelectorAll('[data-next]').forEach((button) => button.addEventListener('click', () => {
    if (activeStep === 2) renderPreview();
    showStep(activeStep + 1);
  }));
  document.querySelectorAll('[data-back]').forEach((button) => button.addEventListener('click', () => {
    if (activeStep === 3) renderPreview();
    showStep(activeStep - 1);
  }));

  const personList = document.querySelector('#people-list');
  const personTemplate = document.querySelector('#person-template');
  const addPerson = () => {
    const person = personTemplate.content.firstElementChild.cloneNode(true);
    person.querySelector('.remove-person').addEventListener('click', () => person.remove());
    personList.append(person);
  };
  document.querySelector('#add-person').addEventListener('click', addPerson);
  addPerson();

  const recognitionApi = window.SpeechRecognition || window.webkitSpeechRecognition;
  const voiceButton = document.querySelector('#voice-button');
  const voiceStatus = document.querySelector('#voice-status');
  const reportText = document.querySelector('#report-text');
  let recognition = null;
  if (!recognitionApi) {
    voiceButton.disabled = true;
    voiceStatus.textContent = 'Ditado indisponível neste navegador. Você pode preencher o campo por texto.';
  } else {
    recognition = new recognitionApi();
    recognition.lang = 'pt-BR';
    recognition.interimResults = true;
    recognition.continuous = true;
    let committed = '';
    recognition.onstart = () => {
      voiceButton.textContent = 'Parar ditado';
      voiceButton.setAttribute('aria-pressed', 'true');
      voiceStatus.textContent = 'Ditado ativo. Confira o texto antes de continuar; o processamento de voz depende do navegador.';
    };
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const phrase = event.results[i][0].transcript.trim();
        if (event.results[i].isFinal) committed += `${phrase} `;
        else interim += `${phrase} `;
      }
      const prefix = reportText.value.slice(0, reportText.value.length - (reportText.dataset.voiceLength || 0));
      const addition = `${committed}${interim}`.trim();
      reportText.value = `${prefix}${prefix && addition ? ' ' : ''}${addition}`;
      reportText.dataset.voiceLength = String(addition.length + (prefix && addition ? 1 : 0));
    };
    recognition.onerror = (event) => {
      voiceStatus.textContent = event.error === 'not-allowed' ? 'Permissão de microfone negada. Você pode continuar por texto.' : 'O ditado foi interrompido. Revise o texto e tente novamente se quiser.';
    };
    recognition.onend = () => {
      voiceButton.textContent = 'Continuar ditado';
      voiceButton.setAttribute('aria-pressed', 'false');
      if (voiceStatus.textContent.startsWith('Ditado ativo')) voiceStatus.textContent = 'Ditado pausado. Você pode corrigir o texto ou continuar.';
    };
    voiceButton.addEventListener('click', () => {
      if (voiceButton.getAttribute('aria-pressed') === 'true') recognition.stop();
      else {
        committed = '';
        reportText.dataset.voiceLength = '0';
        try { recognition.start(); } catch { voiceStatus.textContent = 'Aguarde um instante antes de reiniciar o ditado.'; }
      }
    });
  }
  document.querySelector('#voice-clear').addEventListener('click', () => {
    if (recognition && voiceButton.getAttribute('aria-pressed') === 'true') recognition.stop();
    reportText.value = '';
    reportText.dataset.voiceLength = '0';
    voiceStatus.textContent = 'Texto apagado.';
    reportText.focus();
  });

  const val = (name) => String(new FormData(form).get(name) || '').trim();
  const checked = (name) => form.elements.namedItem(name)?.checked;
  const line = (label, value) => value ? `<p><b>${label}:</b> ${escapeHtml(value)}</p>` : '';
  const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  const displayDate = (value) => {
    if (!value) return '';
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  };
  const renderPreview = () => {
    const people = [...personList.querySelectorAll('.person-card')].map((person) => ({
      role: person.querySelector('[data-field="role"]').value,
      name: person.querySelector('[data-field="name"]').value.trim(),
      details: person.querySelector('[data-field="details"]').value.trim()
    })).filter((person) => person.role || person.name || person.details);
    const peopleHtml = people.map((person) => `<p>${[person.role, person.name, person.details].filter(Boolean).map(escapeHtml).join(' — ')}</p>`).join('') || '<p>Não informado.</p>';
    const dateValue = checked('event_date_unknown') ? 'Não sei informar' : displayDate(val('event_date'));
    const timeValue = checked('event_time_unknown') ? 'Não sei informar' : val('event_time');
    const addressValue = checked('event_address_unknown') ? 'Não sei informar' : [val('event_address'), val('neighborhood'), val('municipality')].filter(Boolean).join(', ');
    const description = val('event_description');
    const itemDetails = val('items');
    const additional = val('additional');
    document.querySelector('#document-preview').innerHTML = `
      <p class="document-brand">FRO · Documento auxiliar</p><h2>Relato organizado para revisão</h2><p class="document-date">Elaborado em ${new Intl.DateTimeFormat('pt-BR').format(new Date())}</p>
      <h3>Comunicante</h3>${line('Nome', val('communicator_name'))}${line('Identificação', val('communicator_id'))}${line('Contato', val('communicator_contact'))}${line('Endereço residencial', val('home_address')) || '<p>Não informado.</p>'}
      <h3>Pessoas relacionadas</h3>${peopleHtml}
      <h3>Informações do acontecimento</h3>${line('Natureza', val('event_type') || 'Não informada')}${line('Data', dateValue || 'Não informada')}${line('Horário aproximado', timeValue || 'Não informado')}${line('Local', addressValue || 'Não informado')}
      <h3>Relato</h3><p class="preview-description">${escapeHtml(description) || 'Não informado.'}</p>${line('Objetos, danos ou valores', itemDetails)}${line('Informações complementares', additional)}
      <p class="preview-source">Indicação territorial: não disponível. Não foi consultada uma base oficial validada.</p>`;
    document.querySelector('#edited-report').value = description;
  };

  document.querySelector('#print-document').addEventListener('click', () => {
    const edited = document.querySelector('#edited-report').value;
    const previewText = document.querySelector('#document-preview .preview-description');
    previewText.textContent = edited.trim() || 'Não informado.';
    window.print();
  });
  document.querySelector('#clear-form').addEventListener('click', () => {
    if (!window.confirm('Apagar todos os campos preenchidos nesta página?')) return;
    form.reset();
    personList.replaceChildren();
    addPerson();
    document.querySelector('#edited-report').value = '';
    document.querySelector('#document-preview').replaceChildren();
    showStep(0);
    document.querySelector('#form-status').textContent = 'Campos apagados.';
  });

  const dialog = document.querySelector('#settings-dialog');
  document.querySelector('[data-open-settings]').addEventListener('click', () => dialog.showModal());
  document.querySelector('[data-close-settings]').addEventListener('click', () => dialog.close());
  document.querySelector('#font-size').addEventListener('input', (event) => {
    const size = Number(event.target.value);
    document.documentElement.style.fontSize = `${size}%`;
    document.querySelector('#font-size-value').textContent = `${size}%`;
  });
  document.querySelector('#contrast-toggle').addEventListener('change', (event) => document.body.classList.toggle('high-contrast', event.target.checked));
  document.querySelector('#simple-reading').addEventListener('change', (event) => document.body.classList.toggle('simple-reading', event.target.checked));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('reduce-motion');
})();
