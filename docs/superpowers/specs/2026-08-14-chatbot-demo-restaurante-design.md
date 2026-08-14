# Diseño — Chatbot Nivel 1 para restaurante ficticio (demo/portafolio)

**Fecha:** 2026-08-14
**Estado:** aprobado en chat, pendiente de revisión final antes de implementar

## 1. Objetivo

Construir un chatbot de WhatsApp Nivel 1 (bot de reglas) para un restaurante ficticio, como:
1. Ejercicio de aprendizaje de Brayan construyendo con Claude Code.
2. Pieza de portafolio demostrable en vivo a prospectos reales del nicho gastronomía, sin depender de cuentas externas.

No es un proyecto para un cliente real. No reemplaza los 2 proyectos demo que pide la sección 11 del manual (día 1-30) — es el primero de esa lista.

## 2. Negocio ficticio

- **Nombre:** Sabores del Sur
- **Rubro:** restaurante casual de comida chilena, parrilla y sándwiches
- **Ubicación (ficticia):** Av. Irarrázaval 1450, Ñuñoa, Santiago
- **Horario (ficticio):** martes a domingo, 12:30 a 22:30 hrs (lunes cerrado)
- **Menú resumido (ficticio, para que el bot tenga contenido real que mostrar, no relleno):**
  - **Parrillas:** Parrillada Sureña (para 2) $18.900 · Churrasco a lo pobre $8.900
  - **Sándwiches:** Chacarero $6.500 · Barros Luco $6.200
  - **Ensaladas:** Ensalada César $5.900
  - **Bebestibles:** Mote con huesillo $2.500 · Jugos naturales $2.800

## 3. Alcance del chatbot (S4 Nivel 1, según manual sección 2)

Flujo de botones, sin lenguaje natural libre:

1. **Mensaje de bienvenida** — se identifica como asistente automático desde el primer mensaje (regla obligatoria del manual). Ejemplo: "¡Hola! Soy el asistente automático de Sabores del Sur 🍖. Puedo ayudarte con esto:"
2. **Menú principal (4 botones):**
   - Ver el menú
   - Horarios y ubicación
   - Hacer una reserva
   - Hablar con una persona
3. **Ver el menú:** muestra las 4 categorías del menú resumido de arriba, con un botón para volver al menú principal.
4. **Horarios y ubicación:** muestra horario, dirección y un botón "Cómo llegar" (link ficticio a Google Maps) y botón volver.
5. **Hacer una reserva:** captura nombre, teléfono y horario deseado en 3 pasos (uno a la vez, como lo haría un flujo real de WhatsApp), y cierra con: "Gracias, [nombre]. Tu reserva para las [horario] queda pendiente de confirmación — te escribiremos por este mismo WhatsApp para confirmarla." (No hay sistema de reservas real detrás — es una simulación, se declara explícitamente en el mensaje de confirmación que un humano la valida).
6. **Hablar con una persona:** mensaje de derivación simulando el traspaso a humano: "Te voy a derivar con el equipo de Sabores del Sur, en breve te responden por este chat."

Reglas del manual que el flujo debe respetar (sección 2, S4 — no negociables):
- El bot nunca da consejo médico, legal ni financiero (no aplica contenido de riesgo en este rubro, pero no debe inventar promesas del tipo "mejor parrilla de Santiago").
- El bot nunca confirma datos que no están en su base (por eso la reserva queda "pendiente de confirmación", no confirmada).
- Identificación como bot desde el primer mensaje.
- Salida a humano siempre disponible (botón en el menú principal, no escondido).

## 4. Arquitectura técnica

- **Stack:** HTML + CSS + JavaScript vanilla, sin backend ni dependencias externas (coherente con `manual-interno-agencia.md` sección 4, stack de la agencia).
- **Estructura de archivos** en `src/`:
  - `index.html` — estructura de la página y contenedor del widget de chat
  - `style.css` — estética que simula la interfaz de WhatsApp (header verde, burbujas de mensaje, input inferior)
  - `chat-flow.js` — la lógica del bot como una máquina de estados: cada estado tiene un mensaje, opciones (botones) y a qué estado lleva cada opción. El flujo completo de la sección 3 vive acá como datos, no hardcodeado en el HTML, para que sea fácil de modificar o reutilizar como plantilla en un proyecto real más adelante.
- **Sin backend:** el "envío" de datos de la reserva (nombre/teléfono/horario) no se guarda en ningún lado real — solo se muestra en el flujo de confirmación. Se deja un comentario en el código señalando dónde iría la integración real (ej. a un sistema de reservas S3 o a un webhook de WhatsApp Business API) si esto se convirtiera en un proyecto real.
- **Cómo se prueba:** abrir `index.html` en el navegador (o servirlo con un servidor de preview local). No requiere instalar dependencias.

## 5. Entregable de portafolio

Además del código, un archivo `case-study.md` en la raíz del proyecto con: el problema que resuelve (consultas fuera de horario, reservas manuales), qué se construyó, y una captura o GIF del flujo funcionando — listo para copiar/pegar en una propuesta o mostrar en una reunión de diagnóstico.

## 6. Fuera de alcance (explícito)

- Conexión real a WhatsApp Business API / Meta Cloud API / Twilio (posible paso 2, no en este proyecto).
- Nivel 2 (respuestas en lenguaje natural con IA).
- Sistema de reservas real conectado (S3) — la reserva es una simulación de flujo, no un sistema funcional.
- Menú digital con QR (S2) — queda fuera, aunque se podría enlazar más adelante como caso combinado.
