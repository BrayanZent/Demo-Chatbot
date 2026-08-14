# Chatbot demo — Sabores del Sur — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir un chatbot de WhatsApp Nivel 1 (bot de reglas) para un restaurante ficticio, como página web que simula la interfaz de WhatsApp, para aprendizaje y portafolio.

**Architecture:** Máquina de estados en JavaScript puro (`chat-flow.js`) separada de la capa de interfaz (`chat-ui.js` + `index.html` + `style.css`). Sin backend, sin dependencias externas — todo corre abriendo el HTML en el navegador. Los tests de la lógica corren en el propio navegador (no hay Node.js instalado en este equipo), usando un arnés de pruebas mínimo sin frameworks.

**Tech Stack:** HTML, CSS, JavaScript vanilla. Verificación con las herramientas `mcp__Claude_Preview__*` (servidor estático vía Python `http.server`, ya usado en `proyectos/Amalia Beauty`).

**Spec:** `proyectos/demo-restaurante-chatbot/docs/superpowers/specs/2026-08-14-chatbot-demo-restaurante-design.md`

## Global Constraints

- Stack: HTML + CSS + JS vanilla, sin backend ni dependencias externas (spec sección 4).
- El bot se identifica como asistente automático desde el primer mensaje (spec sección 3, regla del manual).
- El bot nunca confirma datos que no están en su base — la reserva queda "pendiente de confirmación", nunca confirmada (spec sección 3).
- Salida a humano siempre disponible, visible en el menú principal, no escondida (spec sección 3).
- Nivel 1: solo botones y los 3 inputs puntuales de la reserva (nombre, teléfono, horario) — nada de lenguaje natural libre (spec sección 3).
- Los datos de Sabores del Sur (menú, dirección, horario) son ficticios a propósito — ver `CLAUDE.md` del proyecto.
- No hay repositorio git en esta carpeta: los pasos de "commit" de este plan se reemplazan por una verificación de que el archivo quedó guardado.

---

### Task 1: Lógica del chatbot (`chat-flow.js`)

**Files:**
- Create: `proyectos/demo-restaurante-chatbot/tests/chat-flow.test.js`
- Create: `proyectos/demo-restaurante-chatbot/tests/test-runner.html`
- Create: `proyectos/demo-restaurante-chatbot/src/chat-flow.js`
- Modify: `.claude/launch.json` (agregar configuración de servidor para este proyecto)

**Interfaces:**
- Consumes: nada (es la base del proyecto)
- Produces (usado por Task 2): `chatFlow` (objeto con `start` y `states`), `getState(stateId)`, `renderTemplate(text, data)`, `applyOption(stateId, optionIndex)`, `applyInput(stateId, value, data)` — todas expuestas como globales en el navegador (`<script>` clásico, sin módulos).

- [ ] **Step 1: Escribir el test (todavía va a fallar — `chat-flow.js` no existe)**

Crear `proyectos/demo-restaurante-chatbot/tests/chat-flow.test.js`:

```js
(function () {
  var results = { passed: 0, failed: 0, failures: [] };

  function assertEqual(actual, expected, message) {
    var ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (ok) {
      results.passed++;
    } else {
      results.failed++;
      results.failures.push(
        message + ": esperaba " + JSON.stringify(expected) + ", obtuve " + JSON.stringify(actual)
      );
    }
  }

  function assertThrows(fn, message) {
    var threw = false;
    try {
      fn();
    } catch (e) {
      threw = true;
    }
    assertEqual(threw, true, message);
  }

  assertEqual(chatFlow.start, "menu", "el flujo debe empezar en 'menu'");

  assertEqual(getState("menu").type, "options", "el estado 'menu' debe ser de tipo options");
  assertThrows(function () { getState("estado_que_no_existe"); }, "getState debe lanzar error con un estado inválido");

  assertEqual(
    renderTemplate("Hola {{nombre}}", { nombre: "Javiera" }),
    "Hola Javiera",
    "renderTemplate debe reemplazar {{nombre}} por el valor real"
  );
  assertEqual(
    renderTemplate("Hola {{nombre}}, tu hora es {{horario}}", { nombre: "Javiera" }),
    "Hola Javiera, tu hora es {{horario}}",
    "renderTemplate debe dejar intacto un placeholder sin dato"
  );

  assertEqual(applyOption("menu", 0), "ver_menu", "la opción 0 del menú debe llevar a 'ver_menu'");
  assertEqual(applyOption("menu", 2), "reservar_nombre", "la opción 2 del menú debe llevar a 'reservar_nombre'");
  assertThrows(function () { applyOption("menu", 99); }, "applyOption debe lanzar error con una opción inválida");
  assertThrows(function () { applyOption("reservar_nombre", 0); }, "applyOption debe lanzar error en un estado de tipo input");

  var paso1 = applyInput("reservar_nombre", "Camila", {});
  assertEqual(paso1.nextState, "reservar_telefono", "después del nombre debe seguir 'reservar_telefono'");
  assertEqual(paso1.data, { nombre: "Camila" }, "applyInput debe guardar el nombre capturado");

  var paso2 = applyInput("reservar_telefono", "+56912345678", paso1.data);
  assertEqual(paso2.data, { nombre: "Camila", telefono: "+56912345678" }, "applyInput debe acumular los datos previos");

  var paso3 = applyInput("reservar_horario", "sábado 20:00", paso2.data);
  assertEqual(paso3.nextState, "reservar_confirmacion", "después del horario debe seguir 'reservar_confirmacion'");

  var mensajeFinal = renderTemplate(getState("reservar_confirmacion").message, paso3.data);
  assertEqual(
    mensajeFinal,
    "Gracias, Camila. Tu reserva para el sábado 20:00 queda pendiente de confirmación — te escribiremos a +56912345678 por este mismo WhatsApp para confirmarla.",
    "el mensaje de confirmación debe combinar los 3 datos capturados"
  );

  window.__TEST_RESULTS__ = results;
  var resumen = results.passed + " pasaron, " + results.failed + " fallaron";
  console.log("Tests chat-flow.js: " + resumen);
  results.failures.forEach(function (f) { console.error(f); });
})();
```

- [ ] **Step 2: Crear el arnés que corre el test en el navegador**

Crear `proyectos/demo-restaurante-chatbot/tests/test-runner.html`:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Tests — chat-flow.js</title>
</head>
<body>
  <h1>Resultados de tests — revisa la consola del navegador</h1>
  <script src="../src/chat-flow.js"></script>
  <script src="chat-flow.test.js"></script>
</body>
</html>
```

- [ ] **Step 3: Agregar el servidor de este proyecto a `.claude/launch.json`**

Editar `.claude/launch.json` (raíz del repo) agregando esta configuración al arreglo `configurations` (junto a la de `amalia-beauty-static`, sin borrarla):

```json
{
  "name": "demo-restaurante-chatbot",
  "runtimeExecutable": "python",
  "runtimeArgs": ["-m", "http.server", "8421", "--directory", "proyectos/demo-restaurante-chatbot"],
  "port": 8421
}
```

- [ ] **Step 4: Levantar el servidor y confirmar que el test falla (chat-flow.js no existe todavía)**

Usar `mcp__Claude_Preview__preview_start` con `name: "demo-restaurante-chatbot"`, luego navegar (via `preview_eval` con `window.location.href = "/tests/test-runner.html"` o recargando el server URL + `/tests/test-runner.html`) y revisar con `mcp__Claude_Preview__preview_console_logs`.

Esperado: error de consola tipo "chatFlow is not defined" (falla porque `chat-flow.js` todavía no existe). Si en vez de eso ves un error distinto, detente y revisa el Step 1 y 2 antes de seguir.

- [ ] **Step 5: Implementar `chat-flow.js`**

Crear `proyectos/demo-restaurante-chatbot/src/chat-flow.js`:

```js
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
      options: [{ label: "Volver al menú", next: "menu" }]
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
```

- [ ] **Step 6: Recargar y confirmar que todos los tests pasan**

Recargar `test-runner.html` con `preview_eval` (`window.location.reload()`) y revisar `preview_console_logs`.

Esperado: `Tests chat-flow.js: 12 pasaron, 0 fallaron` y ningún `console.error`. Si algo falla, leer el mensaje del assert (dice qué esperaba vs. qué obtuvo) y corregir `chat-flow.js`, no el test.

- [ ] **Step 7: Guardar (no hay git en este proyecto)**

No hay repositorio git en `proyectos/demo-restaurante-chatbot`. Confirmar simplemente que `chat-flow.js`, `chat-flow.test.js` y `test-runner.html` quedaron guardados en disco antes de pasar a la Task 2.

---

### Task 2: Interfaz de chat en el navegador

**Files:**
- Create: `proyectos/demo-restaurante-chatbot/src/index.html`
- Create: `proyectos/demo-restaurante-chatbot/src/style.css`
- Create: `proyectos/demo-restaurante-chatbot/src/chat-ui.js`

**Interfaces:**
- Consumes (de Task 1, cargados como globales vía `<script>`): `chatFlow`, `getState(stateId)`, `renderTemplate(text, data)`, `applyOption(stateId, optionIndex)`, `applyInput(stateId, value, data)`.
- Produces: nada que otro código consuma — es la capa final de UI. Se verifica manualmente en el navegador (sin test automatizado: es manipulación de DOM, no lógica de negocio).

- [ ] **Step 1: Crear la estructura de la página**

Crear `proyectos/demo-restaurante-chatbot/src/index.html`:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sabores del Sur — Demo chatbot WhatsApp</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="phone">
    <header class="chat-header">
      <div class="avatar">SS</div>
      <div>
        <div class="chat-title">Sabores del Sur</div>
        <div class="chat-subtitle">Asistente automático</div>
      </div>
    </header>
    <main id="messages" class="messages"></main>
    <footer id="input-area" class="input-area"></footer>
  </div>
  <script src="chat-flow.js"></script>
  <script src="chat-ui.js"></script>
</body>
</html>
```

- [ ] **Step 2: Crear el estilo (simula la interfaz de WhatsApp)**

Crear `proyectos/demo-restaurante-chatbot/src/style.css`:

```css
* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background: #e5ddd5;
  display: flex;
  justify-content: center;
  padding: 24px 0;
}

.phone {
  width: 380px;
  height: 640px;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
}

.chat-header {
  background: #075e54;
  color: #fff;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #128c7e;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 13px;
}

.chat-title { font-weight: 600; font-size: 15px; }
.chat-subtitle { font-size: 12px; opacity: 0.85; }

.messages {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #e5ddd5;
}

.bubble {
  max-width: 80%;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.4;
  white-space: pre-wrap;
}

.bubble.bot {
  background: #fff;
  align-self: flex-start;
  border-top-left-radius: 0;
}

.bubble.user {
  background: #dcf8c6;
  align-self: flex-end;
  border-top-right-radius: 0;
}

.input-area {
  padding: 10px;
  background: #f0f0f0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.option-btn {
  background: #fff;
  border: 1px solid #075e54;
  color: #075e54;
  border-radius: 16px;
  padding: 8px 14px;
  font-size: 13px;
  cursor: pointer;
}

.option-btn:hover { background: #075e54; color: #fff; }

.text-input-row {
  display: flex;
  width: 100%;
  gap: 8px;
}

.text-input-row input {
  flex: 1;
  padding: 8px 12px;
  border-radius: 16px;
  border: 1px solid #ccc;
  font-size: 13px;
}

.text-input-row button {
  background: #075e54;
  color: #fff;
  border: none;
  border-radius: 16px;
  padding: 8px 16px;
  cursor: pointer;
}
```

- [ ] **Step 3: Conectar la lógica del bot con el DOM**

Crear `proyectos/demo-restaurante-chatbot/src/chat-ui.js`:

```js
(function () {
  var currentState = chatFlow.start;
  var collectedData = {};

  var messagesEl = document.getElementById("messages");
  var inputAreaEl = document.getElementById("input-area");

  function addBubble(text, sender) {
    var bubble = document.createElement("div");
    bubble.className = "bubble " + sender;
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function renderState(stateId) {
    var state = getState(stateId);
    var text = renderTemplate(state.message, collectedData);
    addBubble(text, "bot");
    inputAreaEl.innerHTML = "";

    if (state.type === "options") {
      state.options.forEach(function (option, index) {
        var btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = option.label;
        btn.addEventListener("click", function () {
          addBubble(option.label, "user");
          currentState = applyOption(stateId, index);
          renderState(currentState);
        });
        inputAreaEl.appendChild(btn);
      });
    } else if (state.type === "input") {
      var row = document.createElement("div");
      row.className = "text-input-row";

      var input = document.createElement("input");
      input.type = "text";
      input.placeholder = "Escribe tu respuesta...";

      var sendBtn = document.createElement("button");
      sendBtn.textContent = "Enviar";
      sendBtn.addEventListener("click", function () {
        var value = input.value.trim();
        if (!value) return;
        addBubble(value, "user");
        var result = applyInput(stateId, value, collectedData);
        collectedData = result.data;
        currentState = result.nextState;
        renderState(currentState);
      });

      input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") sendBtn.click();
      });

      row.appendChild(input);
      row.appendChild(sendBtn);
      inputAreaEl.appendChild(row);
    }
  }

  renderState(currentState);
})();
```

- [ ] **Step 4: Verificar en el navegador con las herramientas de preview**

Con el servidor `demo-restaurante-chatbot` corriendo (Task 1, Step 4), navegar a `/src/index.html` y verificar, en este orden:

1. `mcp__Claude_Preview__preview_snapshot` — debe verse el mensaje de bienvenida y 4 botones: "Ver el menú", "Horarios y ubicación", "Hacer una reserva", "Hablar con una persona".
2. `mcp__Claude_Preview__preview_click` en el botón "Hacer una reserva" — debe aparecer la pregunta del nombre y un campo de texto con botón "Enviar".
3. `mcp__Claude_Preview__preview_fill` con un nombre de prueba + click en "Enviar" (repetir para teléfono y horario).
4. `mcp__Claude_Preview__preview_snapshot` — el mensaje final debe mostrar el nombre, teléfono y horario que se escribieron, dentro del texto de confirmación.
5. Click en "Volver al menú" — deben reaparecer los 4 botones originales.
6. `mcp__Claude_Preview__preview_console_logs` con `level: "error"` — no debe haber errores.

- [ ] **Step 5: Guardar (no hay git en este proyecto)**

Confirmar que `index.html`, `style.css` y `chat-ui.js` quedaron guardados. No hay commit — no hay repositorio git acá.

---

### Task 3: Ficha de caso para portafolio

**Files:**
- Create: `proyectos/demo-restaurante-chatbot/case-study.md`

**Interfaces:**
- Consumes: nada de código (es contenido)
- Produces: nada que otro código consuma

- [ ] **Step 1: Escribir la ficha de caso**

Crear `proyectos/demo-restaurante-chatbot/case-study.md`:

```markdown
# Caso — Chatbot WhatsApp Nivel 1 para restaurante

**Proyecto demo / portafolio — Agencia Saturno**

## El problema

Un restaurante como Sabores del Sur recibe consultas por WhatsApp fuera de su horario de atención: gente preguntando por el menú, los horarios, o pidiendo reservar una mesa a las 11 de la noche. Cada consulta sin responder es un cliente que se puede ir a la competencia.

## La solución

Un chatbot de WhatsApp Nivel 1 (bot de reglas) que responde 24/7 con un menú de opciones simple: ver el menú, conocer horarios y ubicación, hacer una reserva, o hablar con una persona en horario hábil. Toda reserva queda registrada y pendiente de confirmación humana — el bot nunca inventa disponibilidad que no tiene.

## Cómo se ve

[Espacio para GIF o captura del flujo funcionando — grabar con el prototipo en `src/index.html`]

## Qué incluye este tipo de proyecto (S4, catálogo Agencia Saturno)

- Menú de opciones a medida del negocio (horarios, ubicación, precios, cómo llegar, reservar)
- Derivación a un humano en horario hábil
- Captura de nombre y teléfono del interesado
- Identificación como asistente automático desde el primer mensaje

## Nota

Este es un proyecto de práctica con datos ficticios (Sabores del Sur no existe). Se usa como muestra de cómo se ve y se siente el chatbot antes de construirlo para un negocio real — el detalle técnico y de costos de la versión conectada a WhatsApp de verdad está en `documentos empresa/plantillas-base/guia-costos-chatbot-whatsapp-real.md`.
```

- [ ] **Step 2: Guardar (no hay git en este proyecto)**

Confirmar que `case-study.md` quedó guardado.
