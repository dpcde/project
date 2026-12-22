(() => {
  const apiBase = document.querySelector('meta[name="fro-api-base"]')?.content || '';
  const csrfToken = document.querySelector('meta[name="fro-csrf"]')?.content || '';
  const requestJson = async (path, payload) => {
    const response = await fetch(`${apiBase}/${path}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken},
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || data.message || 'Não foi possível concluir a solicitação.');
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return data;
  };
  let formVersion = 0;
  let territoryVersion = 0;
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
    showStep(activeStep - 1);
  }));

  const personList = document.querySelector('#people-list');
  const personTemplate = document.querySelector('#person-template');
  const addPersonButton = document.querySelector('#add-person');
  const peopleStatus = document.querySelector('#people-status');
  const addPerson = () => {
    if (personList.children.length >= 20) {
      peopleStatus.textContent = 'É possível incluir até 20 pessoas relacionadas.';
      return;
    }
    const person = personTemplate.content.firstElementChild.cloneNode(true);
    person.querySelector('legend').textContent = `Pessoa relacionada ${personList.children.length + 1}`;
    person.querySelector('.remove-person').addEventListener('click', () => {
      person.remove();
      addPersonButton.disabled = false;
      peopleStatus.textContent = 'Pessoa removida.';
    });
    personList.append(person);
    addPersonButton.disabled = personList.children.length >= 20;
    peopleStatus.textContent = `${personList.children.length} pessoa${personList.children.length === 1 ? '' : 's'} no formulário.`;
  };
  addPersonButton.addEventListener('click', addPerson);
  addPerson();

  const recognitionApi = window.SpeechRecognition || window.webkitSpeechRecognition;
  const voiceButton = document.querySelector('#voice-button');
  const voiceStatus = document.querySelector('#voice-status');
  const reportText = document.querySelector('#report-text');
  let recognition = null;
  let recognitionActive = false;
  let acceptVoiceResults = true;
  let voiceInsertionStart = 0;
  let voiceInsertionEnd = 0;
  let voiceDisplayed = '';
  if (!recognitionApi) {
    voiceButton.disabled = true;
    voiceStatus.textContent = 'Ditado indisponível neste navegador. Você pode preencher o campo por texto.';
  } else {
    recognition = new recognitionApi();
    recognition.lang = 'pt-BR';
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onstart = () => {
      recognitionActive = true;
      voiceButton.textContent = 'Parar ditado';
      voiceButton.setAttribute('aria-pressed', 'true');
      voiceStatus.textContent = 'Ditado ativo. Confira o texto antes de continuar; o processamento de voz depende do navegador.';
    };
    recognition.onresult = (event) => {
      if (!acceptVoiceResults) return;
      let finalText = '';
      let interim = '';
      for (let i = 0; i < event.results.length; i += 1) {
        const phrase = event.results[i][0].transcript.trim();
        if (event.results[i].isFinal) finalText += `${phrase} `;
        else interim += `${phrase} `;
      }
      const replacement = `${finalText}${interim}`.trim();
      const currentValue = reportText.value;
      const prefix = currentValue.slice(0, voiceInsertionStart);
      const suffix = currentValue.slice(voiceInsertionEnd);
      reportText.value = `${prefix}${replacement}${suffix}`;
      voiceInsertionEnd = voiceInsertionStart + replacement.length;
      voiceDisplayed = replacement;
      reportText.setSelectionRange(voiceInsertionEnd, voiceInsertionEnd);
    };
    recognition.onerror = (event) => {
      voiceStatus.textContent = event.error === 'not-allowed' ? 'Permissão de microfone negada. Você pode continuar por texto.' : 'O ditado foi interrompido. Revise o texto e tente novamente se quiser.';
    };
    recognition.onend = () => {
      recognitionActive = false;
      voiceButton.textContent = 'Continuar ditado';
      voiceButton.setAttribute('aria-pressed', 'false');
      if (voiceStatus.textContent.startsWith('Ditado ativo')) voiceStatus.textContent = 'Ditado pausado. Você pode corrigir o texto ou continuar.';
      acceptVoiceResults = true;
    };
    voiceButton.addEventListener('click', () => {
      if (voiceButton.getAttribute('aria-pressed') === 'true') recognition.stop();
      else {
        voiceInsertionStart = reportText.selectionStart;
        voiceInsertionEnd = reportText.selectionEnd;
        voiceDisplayed = '';
        acceptVoiceResults = true;
        try { recognition.start(); } catch { voiceStatus.textContent = 'Aguarde um instante antes de reiniciar o ditado.'; }
      }
    });
    reportText.addEventListener('input', (event) => {
      if (recognitionActive && event.isTrusted) {
        acceptVoiceResults = false;
        recognition.stop();
        voiceInsertionStart = reportText.selectionStart;
        voiceInsertionEnd = reportText.selectionEnd;
        voiceDisplayed = '';
        voiceStatus.textContent = 'Ditado pausado para permitir sua edição. Seu texto digitado foi mantido.';
      }
    });
  }
  document.querySelector('#voice-clear').addEventListener('click', () => {
    if (recognition && voiceButton.getAttribute('aria-pressed') === 'true') {
      acceptVoiceResults = false;
      recognition.stop();
    }
    reportText.value = '';
    voiceDisplayed = '';
    voiceInsertionStart = 0;
    voiceInsertionEnd = 0;
    voiceStatus.textContent = 'Texto apagado.';
    reportText.focus();
  });

  const val = (name) => String(new FormData(form).get(name) || '').trim();
  const checked = (name) => form.elements.namedItem(name)?.checked;
  let reviewInitialized = false;
  let territoryConfirmation = null;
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
      <p class="document-brand">FRO · Documento auxiliar</p><h2>Documento para revisão</h2><p class="document-date">Elaborado em ${new Intl.DateTimeFormat('pt-BR').format(new Date())}</p>
      <h3>Comunicante</h3>${line('Nome', val('communicator_name'))}${line('Identificação', val('communicator_id'))}${line('Contato', val('communicator_contact'))}${line('Endereço residencial', val('home_address')) || '<p>Não informado.</p>'}
      <h3>Pessoas relacionadas</h3>${peopleHtml}
      <h3>Informações do acontecimento</h3>${line('Natureza', val('event_type') || 'Não informada')}${line('Data', dateValue || 'Não informada')}${line('Horário aproximado', timeValue || 'Não informado')}${line('Local', addressValue || 'Não informado')}
      <h3>Relato</h3><p class="preview-description">${escapeHtml(description) || 'Não informado.'}</p>${line('Objetos, danos ou valores', itemDetails)}${line('Informações complementares', additional)}
      ${territoryConfirmation ? `<p class="preview-source">Unidade indicada pela consulta: ${escapeHtml(territoryConfirmation.unit.name)}. Fonte: ${escapeHtml(territoryConfirmation.source.name)}; consultada em ${escapeHtml(territoryConfirmation.source.retrieved_at)}, fonte validada em ${escapeHtml(territoryConfirmation.source.validated_at)} e associação revisada em ${escapeHtml(territoryConfirmation.source.assignment_validated_at)}. Revisão prevista até ${escapeHtml(territoryConfirmation.source.validation_review_due)}.</p>` : '<p class="preview-source">Indicação territorial: não disponível ou não confirmada. Consulte os canais oficiais.</p>'}`;
    if (!reviewInitialized) {
      document.querySelector('#edited-report').value = description;
      reviewInitialized = true;
    }
  };

  document.querySelector('#lookup-territory').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const status = document.querySelector('#territory-status');
    const result = document.querySelector('#territory-result');
    territoryConfirmation = null;
    result.replaceChildren();
    button.disabled = true;
    const requestVersion = territoryVersion;
    status.textContent = 'Consultando somente a referência territorial…';
    try {
      const data = await requestJson('territory.php', {
        municipality: document.querySelector('#territory-municipality').value.trim(),
        locality: document.querySelector('#territory-locality').value.trim()
      });
      if (requestVersion !== territoryVersion) return;
      status.textContent = data.message || (data.status === 'confirmed' ? 'Correspondência territorial validada encontrada.' : 'Não foi possível confirmar uma unidade.');
      if (data.status === 'confirmed') {
        territoryConfirmation = data;
        const unit = document.createElement('p');
        unit.textContent = `${data.unit.name}${data.unit.address ? ` — ${data.unit.address}` : ''}${data.unit.phone ? ` — ${data.unit.phone}` : ''}`;
        const source = document.createElement('p');
        source.textContent = `Fonte: ${data.source.name}; consultada em ${data.source.retrieved_at}; fonte validada em ${data.source.validated_at}; associação revisada em ${data.source.assignment_validated_at}; revisão prevista até ${data.source.validation_review_due}.`;
        const sourceUrl = document.createElement('a');
        try {
          const parsedUrl = new URL(data.source.url);
          if (parsedUrl.protocol === 'https:') {
            sourceUrl.href = parsedUrl.toString();
            sourceUrl.textContent = 'Abrir fonte da consulta';
            sourceUrl.target = '_blank';
            sourceUrl.rel = 'noopener noreferrer';
            result.append(unit, source, sourceUrl);
          } else {
            result.append(unit, source);
          }
        } catch {
          result.append(unit, source);
        }
      }
    } catch (error) {
      if (requestVersion === territoryVersion) status.textContent = error.status ? error.message : 'Não foi possível consultar a referência agora. Tente novamente mais tarde.';
    } finally {
      button.disabled = false;
    }
  });
  ['territory-municipality', 'territory-locality'].forEach((id) => {
    document.querySelector(`#${id}`).addEventListener('input', () => {
      territoryVersion += 1;
      territoryConfirmation = null;
      document.querySelector('#territory-result').replaceChildren();
      document.querySelector('#territory-status').textContent = 'Local alterado. Faça uma nova consulta para verificar a correspondência.';
    });
  });

  const aiReview = document.querySelector('#ai-review');
  if (aiReview.dataset.enabled === 'true') {
    const panel = document.querySelector('#ai-consent-panel');
    const preview = document.querySelector('#ai-preview');
    const consent = document.querySelector('#ai-consent');
    const organize = document.querySelector('#organize-ai');
    const aiResult = document.querySelector('#ai-result');
    document.querySelector('#prepare-ai').addEventListener('click', async (event) => {
      const button = event.currentTarget;
      const requestVersion = formVersion;
      button.disabled = true;
      aiResult.textContent = 'Preparando a prévia no servidor. O provedor de IA ainda não recebeu o texto.';
      try {
        let candidate = document.querySelector('#edited-report').value;
        const privateValues = [
          'communicator_name', 'communicator_id', 'communicator_contact', 'home_address',
          'event_address', 'municipality', 'neighborhood'
        ].map((name) => val(name));
        personList.querySelectorAll('[data-field="name"]').forEach((input) => privateValues.push(input.value.trim()));
        privateValues.filter((value) => value.length >= 4).sort((a, b) => b.length - a.length).forEach((value) => {
          const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          candidate = candidate.replace(new RegExp(escaped, 'giu'), '[DADO PESSOAL REMOVIDO]');
        });
        const data = await requestJson('ai-organize.php', {action: 'preview', text: candidate});
        if (requestVersion !== formVersion) return;
        preview.value = data.safe_text;
        consent.checked = false;
        organize.disabled = true;
        panel.hidden = false;
        aiResult.textContent = 'Revise o conteúdo mostrado. Nomes e endereços podem não ser detectados automaticamente.';
        preview.focus();
      } catch (error) {
        if (requestVersion === formVersion) aiResult.textContent = error.status ? error.message : 'Não foi possível preparar a prévia. Seu texto continua nesta página.';
      } finally {
        button.disabled = false;
      }
    });
    consent.addEventListener('change', () => { organize.disabled = !consent.checked; });
    preview.addEventListener('input', () => { consent.checked = false; organize.disabled = true; });
    document.querySelector('#edited-report').addEventListener('input', () => {
      consent.checked = false;
      organize.disabled = true;
      if (!panel.hidden) aiResult.textContent = 'O relato editável mudou. Prepare e revise uma nova prévia antes de autorizar o envio.';
    });
    organize.addEventListener('click', async () => {
      if (!consent.checked) return;
      const requestVersion = formVersion;
      organize.disabled = true;
      aiResult.textContent = 'Enviando somente o texto exibido ao serviço externo de IA…';
      try {
        const data = await requestJson('ai-organize.php', {action: 'organize', consent: true, text: preview.value});
        if (requestVersion !== formVersion) return;
        if (data.needs_review) {
          preview.value = data.safe_text;
          consent.checked = false;
          aiResult.textContent = data.message;
          return;
        }
        showAiSuggestion(data.result);
      } catch (error) {
        if (requestVersion !== formVersion) return;
        if (error.status === 409 && error.data?.safe_text) preview.value = error.data.safe_text;
        consent.checked = false;
        aiResult.textContent = error.status ? error.message : 'Não foi possível acessar o serviço de IA. Seu texto continua disponível para edição.';
      } finally {
        organize.disabled = !consent.checked;
      }
    });
    const showAiSuggestion = (result) => {
      aiResult.replaceChildren();
      const heading = document.createElement('h5');
      heading.textContent = 'Sugestão da IA — revise antes de usar';
      const narrative = document.createElement('p');
      narrative.textContent = result.relato_organizado;
      aiResult.append(heading, narrative);
      for (const [label, key] of [['Cronologia', 'cronologia'], ['Informações mencionadas no relato', 'informacoes_confirmadas'], ['Informações ausentes', 'informacoes_ausentes'], ['Possíveis contradições', 'contradicoes'], ['Observações para revisão', 'observacoes_para_revisao']]) {
        if (!result[key]?.length) continue;
        const subheading = document.createElement('h6');
        subheading.textContent = label;
        const list = document.createElement('ul');
        result[key].forEach((item) => {
          const listItem = document.createElement('li');
          listItem.textContent = item;
          list.append(listItem);
        });
        aiResult.append(subheading, list);
      }
      const accept = document.createElement('button');
      accept.type = 'button';
      accept.className = 'button secondary';
      accept.textContent = 'Usar esta sugestão no documento';
      accept.addEventListener('click', () => {
        document.querySelector('#edited-report').value = result.relato_organizado;
        document.querySelector('#edited-report').focus();
        aiResult.insertAdjacentText('beforeend', ' Sugestão copiada para o campo editável; revise antes de imprimir.');
      });
      aiResult.append(accept);
    };
  }

  document.querySelector('#print-document').addEventListener('click', () => {
    const edited = document.querySelector('#edited-report').value;
    const previewText = document.querySelector('#document-preview .preview-description');
    previewText.textContent = edited.length ? edited : 'Não informado.';
    window.print();
  });
  document.querySelector('#clear-form').addEventListener('click', () => {
    if (!window.confirm('Apagar todos os campos preenchidos nesta página?')) return;
    formVersion += 1;
    territoryVersion += 1;
    if (recognition && recognitionActive) {
      acceptVoiceResults = false;
      recognition.stop();
    }
    form.reset();
    personList.replaceChildren();
    addPerson();
    peopleStatus.textContent = '';
    document.querySelector('#edited-report').value = '';
    document.querySelector('#document-preview').replaceChildren();
    document.querySelector('#ai-consent-panel')?.setAttribute('hidden', '');
    const aiPreview = document.querySelector('#ai-preview');
    if (aiPreview) aiPreview.value = '';
    const aiConsent = document.querySelector('#ai-consent');
    if (aiConsent) aiConsent.checked = false;
    const aiButton = document.querySelector('#organize-ai');
    if (aiButton) aiButton.disabled = true;
    document.querySelector('#ai-result')?.replaceChildren();
    document.querySelector('#territory-result').replaceChildren();
    document.querySelector('#territory-status').textContent = 'Se a base estiver vazia, desatualizada ou sem correspondência inequívoca, nenhuma unidade será indicada.';
    document.querySelector('#triage-message').textContent = 'Em uma emergência, ligue 190. Para urgência médica, ligue 192.';
    territoryConfirmation = null;
    reviewInitialized = false;
    voiceDisplayed = '';
    voiceInsertionStart = 0;
    voiceInsertionEnd = 0;
    voiceStatus.textContent = 'Texto apagado.';
    showStep(0);
    document.querySelector('#form-status').textContent = 'Campos apagados.';
  });

  const dialog = document.querySelector('#settings-dialog');
  const settingsOpener = document.querySelector('[data-open-settings]');
  settingsOpener.addEventListener('click', () => dialog.showModal());
  document.querySelector('[data-close-settings]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => settingsOpener.focus());
  document.querySelector('#font-size').addEventListener('input', (event) => {
    const size = Number(event.target.value);
    document.documentElement.style.fontSize = `${size}%`;
    document.querySelector('#font-size-value').textContent = `${size}%`;
  });
  document.querySelector('#contrast-toggle').addEventListener('change', (event) => document.body.classList.toggle('high-contrast', event.target.checked));
  document.querySelector('#simple-reading').addEventListener('change', (event) => document.body.classList.toggle('simple-reading', event.target.checked));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.body.classList.add('reduce-motion');
})();
