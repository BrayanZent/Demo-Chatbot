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

  assertEqual(applyOption("horario_ubicacion", 0), "como_llegar", "la opción 0 de horario_ubicacion debe llevar a 'como_llegar'");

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
