$(function () {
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
  if (wizard) {
    initMultiselect(wizard, {
      numberDisplayed: 5,
      includeSelectAllOption: false,
      onChange() {
        this.$select[0].dispatchEvent(new Event("change", { bubbles: true }));
      },
    });
    if (wizard.querySelector(".datetimepicker-input")) initProcedureDatePickers(wizard);

    const namedFields = name => {
      const field = wizard.elements.namedItem(name);
      if (!field) return [];
      return field instanceof RadioNodeList ? Array.from(field) : [field];
    };
    const questions = Array.from(wizard.querySelectorAll("[data-sr-question]"), element => ({
      element,
      controls: namedFields(element.dataset.srQuestion).map(field =>
        field.closest(".multiselect-native-select")?.querySelector("button.multiselect") ?? field
      ),
    }));
    const counter = wizard.querySelector("[data-sr-missing-count]");
    const repeatGroups = Array.from(wizard.querySelectorAll("[data-sr-repeat-group]"), group => ({
      counter: group.querySelector("[data-sr-repeat-count]"),
      entries: Array.from(group.querySelectorAll(":scope > [data-sr-repeat-entry]"), entry =>
        Array.from(entry.querySelectorAll("[data-sr-question]"))
      ),
    }));
    const updateIndicators = () => {
      const answers = new FormData(wizard);
      conditionalFields.forEach(({ element, triggers }) => {
        element.hidden = !triggers.some(([name, choice]) => answers.getAll(name).includes(choice));
      });
      let missing = 0;
      questions.forEach(({ element, controls }) => {
        const incomplete = element.hasAttribute("data-sr-required")
        && !element.closest("[hidden]")
        && !answers.getAll(element.dataset.srQuestion).some(value => value.trim());
        controls.forEach(control => control.classList.toggle("sr-required-missing", incomplete));
        missing += Number(incomplete);
      });
      if (counter) {
        counter.hidden = missing === 0;
        counter.querySelector("[data-sr-missing-number]").textContent = missing;
      }
      if (repeatGroups.length) {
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
    questions.forEach(({ element, controls }) => {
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
        (usedSuggestion ? controls.find(control => control.checked) ?? controls[0] : trigger).focus();
        usedSuggestion = false;
      });
      const clearProvenance = event => {
        const name = element.dataset.srQuestion;
        if (event.target.name === name || event.target.name === `${name}-comment`) {
          source.value = "";
          provenance.hidden = true;
        }
      };
      element.addEventListener("input", clearProvenance);
      element.addEventListener("change", clearProvenance, true);
      dialog.querySelectorAll("[data-sr-suggestion]").forEach(button => {
        button.addEventListener("click", () => {
          for (const [name, values] of Object.entries(JSON.parse(button.dataset.srSuggestion))) {
            for (const field of namedFields(name)) {
              if (field.type === "radio" || field.type === "checkbox") {
                field.checked = values.includes(field.value);
              } else if (field.multiple) {
                $(field).val(values).multiselect("refresh");
              } else {
                field.value = values[0] ?? "";
                if (field.matches(".datetimepicker-input")) {
                  field.dispatchEvent(new Event("change"));
                }
              }
            }
          }
          source.value = button.dataset.srReference;
          provenance.querySelector("span").textContent = `${button.dataset.srRegulation} · ${source.value}`;
          provenance.hidden = false;
          updateIndicators();
          usedSuggestion = true;
          modal.hide();
        });
      });
    });
    wizard.addEventListener("input", updateIndicators);
    // Tempus Dominus dispatches a non-bubbling change on its input.
    wizard.addEventListener("change", updateIndicators, true);
    updateIndicators();
  }
});
