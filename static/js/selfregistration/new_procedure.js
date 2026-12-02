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
}
