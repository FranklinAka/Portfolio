document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const submitBtn = form.querySelector("[data-contact-submit]");
  const statusEl = form.querySelector("[data-contact-status]");
  const defaultStatus = statusEl?.textContent || "";
  const defaultBtn = submitBtn?.textContent || "Envoyer le message";

  const setStatus = (message, variant = "muted") => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove("text-gray-400", "text-green-400", "text-red-400");
    const color = variant === "success" ? "text-green-400" : variant === "error" ? "text-red-400" : "text-gray-400";
    statusEl.classList.add(color);
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    submitBtn?.setAttribute("disabled", "disabled");
    submitBtn?.classList.add("opacity-80", "cursor-not-allowed");
    if (submitBtn) submitBtn.textContent = "Envoi...";
    setStatus("Envoi en cours...", "muted");

    try {
      const formData = new FormData(form);
      const response = await fetch(form.action, {
        method: form.method || "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }

      form.reset();
      setStatus("Message envoy\u00e9. Les champs ont \u00e9t\u00e9 vid\u00e9s.", "success");
      if (submitBtn) submitBtn.textContent = "Envoy\u00e9 !";
    } catch (error) {
      console.error("Echec d'envoi Formspree", error);
      setStatus("Impossible d'envoyer pour le moment. Merci de r\u00e9essayer.", "error");
      if (submitBtn) submitBtn.textContent = defaultBtn;
    } finally {
      submitBtn?.removeAttribute("disabled");
      submitBtn?.classList.remove("cursor-not-allowed", "opacity-80");
      setTimeout(() => {
        setStatus(defaultStatus, "muted");
        if (submitBtn) submitBtn.textContent = defaultBtn;
      }, 2500);
    }
  });
});
