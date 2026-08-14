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
    if (stateId === "reservar_nombre") {
      collectedData = {};
    }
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
        if (!value) {
          input.classList.add("input-error");
          setTimeout(function () {
            input.classList.remove("input-error");
          }, 400);
          return;
        }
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
