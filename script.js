/**
 * Landing Page B2B — Serraria Souza Pinto
 * Script de Tratamento de Leads, UX, Segurança e Proteção Anti-Abuso
 * ─────────────────────────────────────────────────────────────────
 * Camadas de Segurança:
 *  - Módulo encapsulado (IIFE) sem poluição do escopo global window
 *  - Honeypot Multicamada + Time-Trap (tempo mínimo de preenchimento)
 *  - Throttling/Rate Limiting local (máx 3 envios/minuto)
 *  - Sanitização estrita contra injeção de Markdown e caracteres de controle no WhatsApp
 *  - Congelamento de estado de memória (Object.freeze)
 *  - Chamada segura via proxy serverless (/api/submit-lead)
 */

(function () {
  'use me strict';

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('b2b-form');
    const modal = document.getElementById('success-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const whatsappTestBtn = document.getElementById('whatsapp-test-btn');
    const phoneInput = document.getElementById('whatsapp');
    const backToTopBtn = document.getElementById('back-to-top-btn');
    const calendarBtn = document.getElementById('open-calendar-btn');
    const datePickerHidden = document.getElementById('date-picker-hidden');
    const dataInput = document.getElementById('data_prevista');
    const honeypotField = document.getElementById('website_hp');
    const formStartTimeField = document.getElementById('form_start_time');

    // ─── 1. Time-Trap Anti-Bot Initialization ───
    const pageLoadTime = Date.now();
    if (formStartTimeField) {
      formStartTimeField.value = pageLoadTime;
    }

    // ─── 2. Helper de Sanitização de Texto ───
    function sanitizeText(str, maxLength = 200) {
      if (!str) return '';
      return String(str)
        .replace(/[*_~`\r]/g, '') // Remove sintaxe de markdown e retornos de carro
        .replace(/\n{3,}/g, '\n\n') // Limita quebras de linha triplas
        .trim()
        .substring(0, maxLength);
    }

    // ─── 3. Throttling / Rate Limiting (Máx 3 envios por minuto) ───
    function isRateLimited() {
      const KEY = 'ssp_form_submits';
      const now = Date.now();
      let submits = JSON.parse(localStorage.getItem(KEY) || '[]');
      submits = submits.filter(t => now - t < 60000); // Mantém apenas submissões do último minuto
      if (submits.length >= 3) {
        return true;
      }
      submits.push(now);
      localStorage.setItem(KEY, JSON.stringify(submits));
      return false;
    }

    // ─── 4. Máscara de Telefone (XX) XXXXX-XXXX ───
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '');
        if (v.length > 11) v = v.slice(0, 11);
        if (v.length > 6) {
          e.target.value = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
        } else if (v.length > 2) {
          e.target.value = `(${v.slice(0, 2)}) ${v.slice(2)}`;
        } else {
          e.target.value = v;
        }
      });
    }

    // ─── 5. Seletor de Data Híbrido ───
    if (calendarBtn && datePickerHidden && dataInput) {
      calendarBtn.addEventListener('click', () => {
        try {
          datePickerHidden.showPicker();
        } catch {
          datePickerHidden.click();
        }
      });

      datePickerHidden.addEventListener('change', () => {
        if (datePickerHidden.value) {
          const [year, month, day] = datePickerHidden.value.split('-');
          dataInput.value = `${day}/${month}/${year}`;
        }
      });
    }

    // ─── 6. Botão Voltar ao Topo ───
    if (backToTopBtn) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
          backToTopBtn.classList.add('show');
        } else {
          backToTopBtn.classList.remove('show');
        }
      }, { passive: true });

      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Estado privado em memória (invisível em window)
    let lastSubmittedData = null;

    // ─── 7. Submit do Formulário B2B ───
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Check A: Honeypot (rejeita se preenchido por bot)
        if (honeypotField && honeypotField.value.trim() !== '') {
          return;
        }

        // Check B: Time-Trap (rejeita se preenchido em menos de 2.5s)
        const fillTime = Date.now() - pageLoadTime;
        if (fillTime < 2500) {
          return;
        }

        // Check C: Rate limit por navegador
        if (isRateLimited()) {
          alert('Você realizou muitas tentativas em um curto período. Por favor, aguarde um minuto.');
          return;
        }

        const descricaoEl = document.getElementById('descricao_evento');

        const formData = Object.freeze({
          ativo: 'Serraria Souza Pinto (Belo Horizonte/MG)',
          nome: sanitizeText(document.getElementById('nome').value, 100),
          empresa: sanitizeText(document.getElementById('empresa').value, 100),
          email: sanitizeText(document.getElementById('email').value, 100),
          whatsapp: sanitizeText(document.getElementById('whatsapp').value, 30),
          tipoEvento: sanitizeText(document.getElementById('tipo_evento').value, 50),
          dataPrevista: sanitizeText(document.getElementById('data_prevista').value, 50),
          publicoEstimado: sanitizeText(document.getElementById('publico_estimado').value, 50),
          descricaoEvento: descricaoEl ? sanitizeText(descricaoEl.value, 500) : '',
          timestamp: new Date().toISOString()
        });

        lastSubmittedData = formData;

        // Dispara evento de conversão para o Google Tag Manager (GTM / GA4 / Ads)
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'lead_form_submitted',
          form_name: 'Formulário B2B Serraria Souza Pinto',
          tipo_evento: formData.tipoEvento,
          publico_estimado: formData.publicoEstimado
        });

        // 1. Envio Oficial ao Salesforce Marketing Cloud (DEManager Stack 12)
        sendToSalesforce(formData);

        // 2. Dispara envio seguro para a API proxy serverless
        sendToProxyAPI(formData);

        // Abre Modal de Confirmação
        if (modal) {
          modal.classList.add('active');
        }

        // Reseta o formulário
        form.reset();
      });
    }

    // ─── 8. Fechar Modal ───
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        if (modal) modal.classList.remove('active');
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
        }
      });
    }

    // ─── 9. WhatsApp: Mensagem Humanizada em 1ª Pessoa ───
    if (whatsappTestBtn) {
      whatsappTestBtn.addEventListener('click', () => {
        if (!lastSubmittedData) return;

        const phone = '5531971004956';

        let message = `Olá, meu nome é ${lastSubmittedData.nome}`;
        message += ` e represento a empresa ${lastSubmittedData.empresa}.`;
        message += `\n\nTenho interesse em realizar um evento na Serraria Souza Pinto.`;
        message += `\n\n📋 *Detalhes do Evento:*`;
        message += `\n• *Tipo:* ${lastSubmittedData.tipoEvento}`;
        message += `\n• *Data Prevista:* ${lastSubmittedData.dataPrevista}`;
        message += `\n• *Público Estimado:* ${lastSubmittedData.publicoEstimado}`;

        if (lastSubmittedData.descricaoEvento) {
          message += `\n• *Descrição:* ${lastSubmittedData.descricaoEvento}`;
        }

        message += `\n\n📞 *Meus contatos:*`;
        message += `\n• *E-mail:* ${lastSubmittedData.email}`;
        message += `\n• *WhatsApp:* ${lastSubmittedData.whatsapp}`;
        message += `\n\nGostaria de receber a disponibilidade de agenda e condições comerciais. Obrigado!`;

        const encodedMessage = encodeURIComponent(message);

        // Dispara evento de conversão de clique no WhatsApp para o GTM
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'whatsapp_click',
          target: 'WhatsApp Comercial B2B'
        });

        window.open(`https://wa.me/${phone}?text=${encodedMessage}`, '_blank', 'noopener,noreferrer');
      });
    }
  });

  /**
   * Integração Oficial com o Salesforce Marketing Cloud (DEManager / WebCollect)
   * Grava o lead diretamente na Data Extension: Leads_Serraria_Souza_Pinto (Stack 12)
   * @param {Object} data Dados capturados no formulário B2B
   */
  function sendToSalesforce(data) {
    try {
      const emailField = document.getElementById('sfmc_EmailAddress');
      const nomeField = document.getElementById('sfmc_Nome');
      const empresaField = document.getElementById('sfmc_Empresa');
      const whatsappField = document.getElementById('sfmc_WhatsApp');
      const tipoEventoField = document.getElementById('sfmc_TipoEvento');
      const publicoEstimadoField = document.getElementById('sfmc_PublicoEstimado');
      const dataPrevistaField = document.getElementById('sfmc_DataPrevista');
      const descricaoEventoField = document.getElementById('sfmc_DescricaoEvento');
      const ativoField = document.getElementById('sfmc_Ativo');
      const dataCriacaoField = document.getElementById('sfmc_DataCriacao');
      const sfmcForm = document.getElementById('sfmc-hidden-form');

      if (sfmcForm) {
        if (emailField) emailField.value = data.email || '';
        if (nomeField) nomeField.value = data.nome || '';
        if (empresaField) empresaField.value = data.empresa || '';
        if (whatsappField) whatsappField.value = data.whatsapp || '';
        if (tipoEventoField) tipoEventoField.value = data.tipoEvento || '';
        if (publicoEstimadoField) publicoEstimadoField.value = data.publicoEstimado || '';
        if (dataPrevistaField) dataPrevistaField.value = data.dataPrevista || '';
        if (descricaoEventoField) descricaoEventoField.value = data.descricaoEvento || '';
        if (ativoField) ativoField.value = data.ativo || 'Serraria Souza Pinto (Belo Horizonte/MG)';
        if (dataCriacaoField) dataCriacaoField.value = new Date().toISOString().split('T')[0];

        sfmcForm.submit();
      }
    } catch (err) {
      // Tratamento silencioso
    }
  }

  /**
   * Envio de Lead via API Serverless Proxy (sem expor credenciais)
   */
  async function sendToProxyAPI(data) {
    try {
      await fetch('/api/submit-lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    } catch (e) {
      // Falha silenciosa para não quebrar fluxo UX em ambiente estático local
    }
  }
})();
