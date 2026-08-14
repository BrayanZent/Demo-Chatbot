const chatFlow = {
  start: "menu",
  states: {
    menu: {
      type: "options",
      message: "¡Hola! 👋 Soy el asistente automático de Sabores del Sur.\nPuedo ayudarte con esto:",
      options: [
        { label: "Ver el menú", next: "ver_menu" },
        { label: "Horarios y ubicación", next: "horario_ubicacion" },
        { label: "Hacer una reserva", next: "reservar_nombre" },
        { label: "Hablar con una persona", next: "hablar_persona" }
      ]
    },
    ver_menu: {
      type: "options",
      message: "🍽️ Nuestro menú:\n\nParrillas\nParrillada Sureña (para 2) — $18.900\nChurrasco a lo pobre — $8.900\n\nSándwiches\nChacarero — $6.500\nBarros Luco — $6.200\n\nEnsaladas\nEnsalada César — $5.900\n\nBebestibles\nMote con huesillo — $2.500\nJugos naturales — $2.800",
      options: [{ label: "Volver al menú", next: "menu" }]
    },
    horario_ubicacion: {
      type: "options",
      message: "📍 Estamos en Av. Irarrázaval 1450, Ñuñoa.\n🕐 Martes a domingo, 12:30 a 22:30 hrs. Lunes cerrado.",
      options: [
        { label: "Cómo llegar", next: "como_llegar" },
        { label: "Volver al menú", next: "menu" }
      ]
    },
    como_llegar: {
      type: "options",
      message: "Puedes llegar por acá: https://maps.google.com/?q=Av.+Irarrazaval+1450+Nunoa (link de ejemplo, no funcional en este demo).",
      options: [{ label: "Volver", next: "horario_ubicacion" }]
    },
    reservar_nombre: {
      type: "input",
      message: "Perfecto, hagamos tu reserva. ¿Cuál es tu nombre?",
      field: "nombre",
      next: "reservar_telefono"
    },
    reservar_telefono: {
      type: "input",
      message: "Gracias, {{nombre}}. ¿A qué número de teléfono te confirmamos?",
      field: "telefono",
      next: "reservar_horario"
    },
    reservar_horario: {
      type: "input",
      message: "¿Para qué día y hora te gustaría reservar?",
      field: "horario",
      next: "reservar_confirmacion"
    },
    reservar_confirmacion: {
      type: "options",
      message: "Gracias, {{nombre}}. Tu reserva para el {{horario}} queda pendiente de confirmación — te escribiremos a {{telefono}} por este mismo WhatsApp para confirmarla.",
      options: [{ label: "Volver al menú", next: "menu" }]
    },
    hablar_persona: {
      type: "options",
      message: "Te voy a derivar con el equipo de Sabores del Sur 🙋. En breve te responden por este chat.",
      options: [{ label: "Volver al menú", next: "menu" }]
    }
  }
};

function getState(stateId) {
  const state = chatFlow.states[stateId];
  if (!state) {
    throw new Error("Estado desconocido: " + stateId);
  }
  return state;
}

function renderTemplate(text, data) {
  return text.replace(/\{\{(\w+)\}\}/g, function (match, key) {
    return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : match;
  });
}

function applyOption(stateId, optionIndex) {
  const state = getState(stateId);
  if (state.type !== "options") {
    throw new Error("El estado " + stateId + " no acepta botones");
  }
  const option = state.options[optionIndex];
  if (!option) {
    throw new Error("Opción inválida: " + optionIndex);
  }
  return option.next;
}

function applyInput(stateId, value, data) {
  const state = getState(stateId);
  if (state.type !== "input") {
    throw new Error("El estado " + stateId + " no acepta texto libre");
  }
  const updatedData = Object.assign({}, data);
  updatedData[state.field] = value;
  return { nextState: state.next, data: updatedData };
}

// Nota de arquitectura para un proyecto real: acá es donde iría la llamada
// a la API de WhatsApp Business (webhook) en vez de simular el "envío" en
// el navegador — ver documentos empresa/plantillas-base/guia-costos-chatbot-whatsapp-real.md

if (typeof module !== "undefined" && module.exports) {
  module.exports = { chatFlow, getState, renderTemplate, applyOption, applyInput };
}
