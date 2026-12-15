{
  const regulation = document.querySelector("select#sr-regulation");
  const procedure = document.querySelector("select#sr-procedure");
  const wizard = document.getElementById("sr-wizard");

  if (regulation && procedure) {
    const placeholder = procedure.options[0];
    const groups = new Map(Array.from(procedure.querySelectorAll("optgroup"), group => [group.dataset.regulation, group]));
    const updateProcedureChoices = (selected = "") => {
      const choices = groups.get(regulation.value);
      procedure.replaceChildren(placeholder);
      if (choices) {
        procedure.append(choices.cloneNode(true));
      }
      procedure.value = selected;
      if (!procedure.value) {
        procedure.selectedIndex = 0;
      }
      procedure.disabled = !choices;
    };
    regulation.addEventListener("change", () => updateProcedureChoices());
    updateProcedureChoices(procedure.value);
  }

  const conditionalFields = Array.from(wizard?.querySelectorAll("[data-sr-conditions]") ?? [], element => ({
    element,
    triggers: JSON.parse(element.dataset.srConditions),
  }));
  if (conditionalFields.length) {
    const updateConditionalFields = () => {
      const answers = new FormData(wizard);
      conditionalFields.forEach(({ element, triggers }) => {
        element.hidden = !triggers.some(([name, choice]) => answers.getAll(name).includes(choice));
      });
    };
    wizard.addEventListener("change", updateConditionalFields);
    updateConditionalFields();
  }

  if (wizard) {
    const questions = Array.from(wizard.querySelectorAll("[data-sr-question]"), element => ({
      element,
      input: wizard.elements.namedItem(element.dataset.srQuestion),
    }));
    const counter = wizard.querySelector("[data-sr-missing-count]");
    const repeatGroups = Array.from(wizard.querySelectorAll("[data-sr-repeat-group]"), group => ({
      counter: group.querySelector("[data-sr-repeat-count]"),
      entries: Array.from(group.querySelectorAll(":scope > [data-sr-repeat-entry]"), entry =>
        Array.from(entry.querySelectorAll("[data-sr-question]"))
      ),
    }));
    const updateIndicators = () => {
      let missing = 0;
      questions.forEach(({ element, input }) => {
        const incomplete = element.hasAttribute("data-sr-required")
        && !element.closest("[hidden]") && !input.value.trim();
        input.classList.toggle("sr-required-missing", incomplete);
        missing += Number(incomplete);
      });
      if (counter) {
        counter.hidden = missing === 0;
        counter.querySelector("[data-sr-missing-number]").textContent = missing;
      }
      if (repeatGroups.length) {
        const answers = new FormData(wizard);
        const answered = element => {
          const name = element.dataset.srQuestion;
          return !element.closest("[hidden]") && [...answers.getAll(name), ...answers.getAll(`${name}-comment`)]
            .some(value => value.trim());
        };
        repeatGroups.forEach(({ counter, entries }) => {
          const count = String(entries.filter(entry => entry.some(answered)).length);
          if (counter.textContent !== count) counter.textContent = count;
        });
      }
    };
    questions.forEach(({ element, input }) => {
      const trigger = element.querySelector("[data-sr-open-suggestions]");
      if (!trigger) return;

      const dialog = element.querySelector(".modal");
      const source = element.querySelector("[data-sr-source]");
      const provenance = element.querySelector("[data-sr-provenance]");
      const modal = bootstrap.Modal.getOrCreateInstance(dialog);
      let usedSuggestion = false;
      trigger.addEventListener("click", () => modal.show());
      // Opened from script, the modal does not give focus back on its own: the filled field takes it after a choice, the trigger otherwise.
      dialog.addEventListener("hidden.bs.modal", () => {
        (usedSuggestion ? input : trigger).focus();
        usedSuggestion = false;
      });
      element.querySelectorAll("input:not([type=hidden]), textarea, select").forEach(field => {
        field.addEventListener("input", () => {
          source.value = "";
          provenance.hidden = true;
        });
      });
      dialog.querySelectorAll("[data-sr-suggestion]").forEach(button => {
        button.addEventListener("click", () => {
          for (const [name, values] of Object.entries(JSON.parse(button.dataset.srSuggestion))) {
            const field = wizard.elements.namedItem(name);
            if (field.multiple) {
              Array.from(field.options).forEach(option => { option.selected = values.includes(option.value); });
            } else {
              field.value = values[0] ?? "";
            }
          }
          source.value = button.dataset.srReference;
          provenance.querySelector("span").textContent = `${button.dataset.srRegulation} · ${source.value}`;
          provenance.hidden = false;
          input.dispatchEvent(new Event("change", { bubbles: true }));
          usedSuggestion = true;
          modal.hide();
        });
      });
    });
    wizard.addEventListener("input", updateIndicators);
    wizard.addEventListener("change", updateIndicators);
    updateIndicators();
  }
}
