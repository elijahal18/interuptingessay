(() => {
  const toggle = document.getElementById("modeToggle");
  const essay = document.getElementById("essay");
  if (!toggle || !essay) return;

  let interrupting = false;

  //reset a quote to its short form and stop typing
  function reset(quote) {
    if (quote._frame) cancelAnimationFrame(quote._frame); //cancels animation
    quote._frame = null;
    quote.classList.remove("is-typing");

    if (quote.dataset.short) { //tries to reset the quote to its shorten versioned
      quote.textContent = quote.dataset.short;
    }
  }

  // type out a quote
  function type(quote) {
    //check that quote is properly matching and exists
    const short = quote.dataset.short || "";
    const long = quote.dataset.long || "";
    if (!long || quote.textContent === long) return;
    reset(quote);
    quote.classList.add("is-typing");
    let base = "";
    let rest = long;

    //sets up part to type
    if (long.startsWith(short)) {
      base = short;
      rest = long.slice(short.length);
    }

    //animation variables
    let i = 0; 
    let last = performance.now(); //time when the last character was typed
    const speed = 12; // minimum ms between characters
    quote.textContent = base;

    //function for typing charecter
    function step(t) {
      if (!interrupting) {
        reset(quote);
        return;
      }
      // Only type a new character if enough time has passed
      if (t - last > speed) {
        if (i < rest.length) { //if there is more
          // Add the next character
          quote.textContent = base + rest.slice(0, i + 1);
          i += 1;
          last = t;
        } else {
          // Finished typing
          quote.textContent = long;
          quote.classList.remove("is-typing");
          quote._frame = null;
          return;
        }
      }
      //schedule the next animation
      quote._frame = requestAnimationFrame(step);
    }
    //start the loop
    quote._frame = requestAnimationFrame(step);
  }

  //watch for quotes and trigger typing when they enter frame
  const observer = new IntersectionObserver(
    entries => {
      if (!interrupting) return;
      entries.forEach(e => {
        if (e.isIntersecting) {
          type(e.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  // enable interrupting typing
  function enable() {
    interrupting = true;
    essay.querySelectorAll(".quote").forEach(q => observer.observe(q));
  }

  // disable interrupting typing and reset all quotes
  function disable() {
    interrupting = false;
    observer.disconnect();
    essay.querySelectorAll(".quote").forEach(reset);
  }

  // add listener for toggle
  toggle.addEventListener("change", () => {
    if (toggle.checked) {
      enable();
    } else {
      disable();
    }
  });

  disable();
})();
