/**
 * RISSET STUDIO — Validación, anti-spam y envío del formulario de contacto.
 */

import { insertContactRequest, isSupabaseConfigured } from './supabase.js';

const WHATSAPP_NUMBER = '59162755177';
const COOLDOWN_MS = 15000;
const LAST_SUBMIT_KEY = 'risset-contact-last-submit';
const CONTACT_FIELD_NAMES = [
  'full_name',
  'business_name',
  'email',
  'phone',
  'service',
  'budget',
  'message',
  'privacy_accepted'
];
const STEP_FIELD_NAMES = {
  1: ['service', 'message'],
  2: ['full_name', 'email', 'phone', 'privacy_accepted']
};

function setFieldError(form, fieldName, message) {
  const input = form.elements.namedItem(fieldName);
  const errorNode = form.querySelector(`[data-error-for="${fieldName}"]`);

  if (input && 'setAttribute' in input) {
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  if (errorNode) {
    errorNode.textContent = message || '';
  }
}

function clearStatus(statusBox) {
  statusBox.className = 'form-status';
  statusBox.textContent = '';
}

function showStatus(statusBox, type, message, extraLink) {
  statusBox.className = `form-status is-visible is-${type}`;
  statusBox.textContent = '';

  const text = document.createElement('p');
  text.style.margin = '0';
  text.style.color = 'inherit';
  text.textContent = message;
  statusBox.appendChild(text);

  if (extraLink) {
    const actions = document.createElement('div');
    actions.className = 'form-status-actions';
    const anchor = document.createElement('a');
    anchor.className = 'btn btn-secondary btn-compact';
    anchor.href = extraLink.href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = extraLink.label;
    actions.appendChild(anchor);
    statusBox.appendChild(actions);
  }
}

function buildWhatsAppUrl(data) {
  const lines = [
    'Hola RISSET STUDIO, quiero iniciar un proyecto:',
    `Nombre: ${data.full_name}`,
    data.business_name ? `Negocio: ${data.business_name}` : null,
    `Servicio: ${data.service}`,
    data.budget ? `Presupuesto estimado: ${data.budget}` : null,
    `Correo: ${data.email}`,
    `WhatsApp: ${data.phone}`,
    `Detalle: ${data.message}`
  ].filter(Boolean);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function validateFormData(data, fieldNames = CONTACT_FIELD_NAMES) {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneDigits = data.phone.replace(/\D/g, '');

  if (fieldNames.includes('full_name') && (data.full_name.length < 3 || data.full_name.length > 120)) {
    errors.full_name = 'Ingresa tu nombre completo (mínimo 3 caracteres).';
  }

  if (fieldNames.includes('business_name') && data.business_name.length > 120) {
    errors.business_name = 'El nombre del negocio no debe superar 120 caracteres.';
  }

  if (fieldNames.includes('email') && (!emailRegex.test(data.email) || data.email.length > 160)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (fieldNames.includes('phone') && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
    errors.phone = 'Ingresa un número de WhatsApp válido (7 a 15 dígitos).';
  }

  if (fieldNames.includes('service') && !data.service) {
    errors.service = 'Selecciona el servicio que necesitas.';
  }

  if (fieldNames.includes('message') && (data.message.length < 15 || data.message.length > 2000)) {
    errors.message = 'Describe tu proyecto con al menos 15 caracteres.';
  }

  if (fieldNames.includes('privacy_accepted') && !data.privacy_accepted) {
    errors.privacy_accepted = 'Debes aceptar la política de privacidad para continuar.';
  }

  return errors;
}

function readContactPayload(form) {
  const formData = new FormData(form);

  return {
    full_name: String(formData.get('full_name') || '').trim(),
    business_name: String(formData.get('business_name') || '').trim(),
    email: String(formData.get('email') || '').trim().toLowerCase(),
    phone: String(formData.get('phone') || '').trim(),
    service: String(formData.get('service') || '').trim(),
    budget: String(formData.get('budget') || '').trim(),
    message: String(formData.get('message') || '').trim(),
    privacy_accepted: formData.get('privacy_accepted') === 'on'
  };
}

function prefillServiceFromQuery(form) {
  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('servicio');
  if (!serviceParam) return;

  const select = form.elements.namedItem('service');
  if (!select || !('options' in select)) return;

  const match = Array.from(select.options).find(
    (option) => option.value.toLowerCase() === serviceParam.toLowerCase()
  );
  if (match) {
    select.value = match.value;
  }
}

export function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const statusBox = form.querySelector('[data-form-status]');
  const submitBtn = form.querySelector('[data-submit-btn]');
  const nextBtn = form.querySelector('[data-step-next]');
  const backBtn = form.querySelector('[data-step-back]');
  const stepPanels = Array.from(form.querySelectorAll('[data-step-panel]'));
  const stepIndicators = Array.from(form.querySelectorAll('[data-step-indicator]'));
  const progressBar = form.querySelector('[data-step-progressbar]');
  const progressFill = form.querySelector('[data-step-progress-fill]');
  const stepLive = form.querySelector('[data-step-live]');
  const defaultBtnLabel = submitBtn ? submitBtn.textContent : 'Enviar solicitud';
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  let currentStep = 1;
  let isSubmitting = false;

  prefillServiceFromQuery(form);

  if (statusBox && !isSupabaseConfigured()) {
    showStatus(
      statusBox,
      'info',
      'El formulario está validado y listo para conectarse a Supabase. Mientras se configuran las credenciales en Vercel, puedes enviar tu consulta directamente por WhatsApp al completar los campos.'
    );
  }

  function setStep(step, shouldFocus) {
    currentStep = step;

    stepPanels.forEach((panel) => {
      panel.hidden = Number(panel.dataset.stepPanel) !== step;
    });

    stepIndicators.forEach((indicator) => {
      const indicatorStep = Number(indicator.dataset.stepIndicator);
      indicator.classList.toggle('is-current', indicatorStep === step);
      indicator.classList.toggle('is-complete', indicatorStep < step);
      if (indicatorStep === step) {
        indicator.setAttribute('aria-current', 'step');
      } else {
        indicator.removeAttribute('aria-current');
      }
    });

    if (progressBar) {
      progressBar.setAttribute('aria-valuenow', String(step));
    }

    if (progressFill) {
      progressFill.style.transform = step === 1 ? 'scaleX(0)' : 'scaleX(1)';
    }

    if (stepLive) {
      stepLive.textContent = step === 1
        ? 'Paso 1 de 2: cuéntanos qué necesitas.'
        : 'Paso 2 de 2: dinos cómo podemos contactarte.';
    }

    if (shouldFocus) {
      const activePanel = stepPanels.find(
        (panel) => Number(panel.dataset.stepPanel) === step
      );
      const heading = activePanel && activePanel.querySelector('[data-step-title]');
      if (heading) heading.focus({ preventScroll: true });
      form.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  }

  function validateStep(step) {
    const payload = readContactPayload(form);
    const fieldNames = STEP_FIELD_NAMES[step];
    fieldNames.forEach((name) => setFieldError(form, name, ''));

    const errors = validateFormData(payload, fieldNames);
    const errorKeys = Object.keys(errors);
    if (errorKeys.length === 0) return true;

    errorKeys.forEach((key) => setFieldError(form, key, errors[key]));
    const firstInvalid = form.elements.namedItem(errorKeys[0]);
    if (firstInvalid && 'focus' in firstInvalid) {
      firstInvalid.focus();
    }
    if (statusBox) {
      showStatus(
        statusBox,
        'error',
        'Revisa los campos marcados para continuar.'
      );
    }
    return false;
  }

  function advanceToContactDetails() {
    if (isSubmitting || !validateStep(1)) return;
    if (statusBox) clearStatus(statusBox);
    setStep(2, true);
  }

  setStep(1, false);

  CONTACT_FIELD_NAMES.forEach((name) => {
    const input = form.elements.namedItem(name);
    if (!input || !('addEventListener' in input)) return;
    input.addEventListener('input', () => setFieldError(form, name, ''));
    input.addEventListener('change', () => setFieldError(form, name, ''));
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', advanceToContactDetails);
  }

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (isSubmitting) return;
      if (statusBox) clearStatus(statusBox);
      setStep(1, true);
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(form);

    // Campo trampa anti-spam (honeypot)
    if (String(formData.get('website') || '').trim() !== '') {
      return;
    }

    if (currentStep === 1) {
      advanceToContactDetails();
      return;
    }

    if (statusBox) clearStatus(statusBox);

    // Límite de frecuencia para evitar envíos duplicados
    try {
      const lastSubmit = Number(window.sessionStorage.getItem(LAST_SUBMIT_KEY) || 0);
      if (Date.now() - lastSubmit < COOLDOWN_MS) {
        if (statusBox) {
          showStatus(
            statusBox,
            'error',
            'Tu solicitud ya fue procesada recientemente. Espera unos segundos antes de enviar otra.'
          );
        }
        return;
      }
    } catch {
      // sessionStorage no disponible
    }

    const payload = readContactPayload(form);

    CONTACT_FIELD_NAMES.forEach((name) => setFieldError(form, name, ''));
    const errors = validateFormData(payload);
    const errorKeys = Object.keys(errors);

    if (errorKeys.length > 0) {
      errorKeys.forEach((key) => setFieldError(form, key, errors[key]));
      const firstInvalid = form.elements.namedItem(errorKeys[0]);
      if (firstInvalid && 'focus' in firstInvalid) {
        firstInvalid.focus();
      }
      if (statusBox) {
        showStatus(
          statusBox,
          'error',
          'Por favor revisa los campos marcados antes de enviar tu solicitud.'
        );
      }
      return;
    }

    isSubmitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando solicitud...';
    }

    try {
      const result = await insertContactRequest(payload);

      if (result.ok) {
        try {
          window.sessionStorage.setItem(LAST_SUBMIT_KEY, String(Date.now()));
        } catch {
          // Ignorar
        }
        form.reset();
        CONTACT_FIELD_NAMES.forEach((name) => setFieldError(form, name, ''));
        setStep(1, false);
        if (statusBox) {
          showStatus(
            statusBox,
            'success',
            'Gracias por escribir a RISSET STUDIO. Recibimos tu solicitud correctamente y nos pondremos en contacto contigo pronto.',
            {
              href: buildWhatsAppUrl(payload),
              label: 'Continuar por WhatsApp'
            }
          );
        }
      } else if (result.reason === 'unconfigured') {
        if (statusBox) {
          showStatus(
            statusBox,
            'info',
            'Tus datos son válidos, pero las variables de Supabase aún no están configuradas en este entorno. Puedes enviar tu mensaje ahora mismo por WhatsApp con toda la información lista.',
            {
              href: buildWhatsAppUrl(payload),
              label: 'Enviar solicitud por WhatsApp'
            }
          );
        }
      } else if (statusBox) {
        showStatus(statusBox, 'error', result.message, {
          href: buildWhatsAppUrl(payload),
          label: 'Escribir por WhatsApp'
        });
      }
    } catch {
      if (statusBox) {
        showStatus(
          statusBox,
          'error',
          'Ocurrió un problema de conexión al enviar el formulario. Intenta nuevamente o escríbenos por WhatsApp.',
          {
            href: buildWhatsAppUrl(payload),
            label: 'Escribir por WhatsApp'
          }
        );
      }
    } finally {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultBtnLabel;
      }
    }
  });
}
