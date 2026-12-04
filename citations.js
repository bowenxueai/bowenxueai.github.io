async function copyBibTeX(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // The browser may still allow copying from a selected text field.
    }
  }

  const previousFocus = document.activeElement;
  const field = document.createElement("textarea");
  field.className = "clipboard-source";
  field.readOnly = true;
  field.value = text;
  document.body.append(field);
  field.focus({ preventScroll: true });
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

const citationStatus = document.getElementById("citation-status");
for (const details of document.querySelectorAll("details.bib")) {
  const trigger = details.querySelector("summary");
  const entry = details.querySelector("pre");
  const title = details.closest("article").querySelector("h3").textContent;
  let resetLabel;

  trigger.addEventListener("click", async (event) => {
    if (details.open) return;
    event.preventDefault();
    if (await copyBibTeX(entry.textContent.trim())) {
      trigger.textContent = "[copied]";
      citationStatus.textContent = "Copied BibTeX for " + title + ".";
      clearTimeout(resetLabel);
      resetLabel = setTimeout(() => { trigger.textContent = "[bib]"; }, 1800);
      return;
    }

    details.open = true;
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(entry);
    selection.removeAllRanges();
    selection.addRange(range);
    citationStatus.textContent = "BibTeX selected. Use your browser’s Copy command.";
  });
}
