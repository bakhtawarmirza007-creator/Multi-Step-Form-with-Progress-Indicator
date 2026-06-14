document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("multiStepForm");
  const steps = Array.from(document.querySelectorAll(".form-step"));
  const nextBtns = document.querySelectorAll(".next-btn");
  const prevBtns = document.querySelectorAll(".prev-btn");
  const dots = document.querySelectorAll(".step-dot");
  const progressBar = document.getElementById("progressBar");
  const summaryContainer = document.getElementById("summaryContainer");

  let currentStep = 0;

  // --- 1. INITIALIZE & AUTOSAVE LOAD ---
  loadSavedData();
  updateFormUI();

  // --- 2. NAVIGATION LISTENERS ---
  nextBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      if (validateStep(currentStep)) {
        currentStep++;
        if (currentStep === steps.length - 1) {
          generateSummary();
        }
        updateFormUI();
      }
    });
  });

  prevBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      currentStep--;
      updateFormUI();
    });
  });

  // Autosave tracking on user input
  form.addEventListener("input", (e) => {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    localStorage.setItem("multiStepFormProgress", JSON.stringify(data));
  });

  // --- 3. UI UPDATE LOGIC ---
  function updateFormUI() {
    steps.forEach((step, index) => {
      // Manage step visibility
      if (index === currentStep) {
        step.classList.add("active-step");
        // Minor timeout to trigger CSS transition smoothly after display block
        setTimeout(() => step.style.opacity = "1", 50);
      } else {
        step.classList.remove("active-step");
        step.style.opacity = "0";
      }

      // Update Dots indicators
      if (index <= currentStep) {
        dots[index].classList.add("active");
      } else {
        dots[index].classList.remove("active");
      }
    });

    // Calculate progress bar width
    const progressPercent = (currentStep / (steps.length - 1)) * 100;
    progressBar.style.width = `${progressPercent}%`;
  }

  // --- 4. VALIDATION LOGIC ---
  function validateStep(stepIndex) {
    const activeStepEl = steps[stepIndex];
    const inputs = activeStepEl.querySelectorAll("input[required]");
    let isValid = true;

    inputs.forEach(input => {
      const inputGroup = input.parentElement;
      // Simple custom validation checks
      if (!input.checkValidity()) {
        inputGroup.classList.add("invalid");
        isValid = false;
      } else {
        inputGroup.classList.remove("invalid");
      }
    });

    return isValid;
  }

  // --- 5. SUMMARY GENERATION ---
  function generateSummary() {
    const formData = new FormData(form);
    summaryContainer.innerHTML = ""; // Clear old summary

    for (let [key, value] of formData.entries()) {
      if(key !== "password" && value) { // Hide sensitive data
        const p = document.createElement("p");
        p.innerHTML = `<strong>${key.charAt(0).toUpperCase() + key.slice(1)}:</strong> ${value}`;
        summaryContainer.appendChild(p);
      }
    }
  }

  // --- 6. DATA RESTORATION ---
  function loadSavedData() {
    const savedData = localStorage.getItem("multiStepFormProgress");
    if (savedData) {
      const data = JSON.parse(savedData);
      Object.keys(data).forEach(key => {
        const input = form.querySelector(`[name="${key}"]`);
        if (input) {
          input.value = data[key];
        }
      });
    }
  }

  // --- 7. FINAL SUBMISSION ---
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("🎉 Form Successfully Submitted!");
    localStorage.removeItem("multiStepFormProgress"); // Clear storage on success
    form.reset();
    currentStep = 0;
    updateFormUI();
  });
});