'use strict';

/**
 * navbar toggle
 */

const overlay = document.querySelector("[data-overlay]");
const navOpenBtn = document.querySelector("[data-nav-open-btn]");
const navbar = document.querySelector("[data-navbar]");
const navCloseBtn = document.querySelector("[data-nav-close-btn]");

const navElemArr = [overlay, navOpenBtn, navCloseBtn];

for (let i = 0; i < navElemArr.length; i++) {
  navElemArr[i].addEventListener("click", function () {
    navbar.classList.toggle("active");
    overlay.classList.toggle("active");
  });
}



/**
 * add active class on header when scrolled 200px from top
 */

const header = document.querySelector("[data-header]");

window.addEventListener("scroll", function () {
  window.scrollY >= 200 ? header.classList.add("active")
    : header.classList.remove("active");
})
// Responsive expanding search behaviour
(function () {
  const headerSearch = document.getElementById('header-search');
  const input = document.getElementById('site-search');
  const searchBtn = document.getElementById('search-btn');
  const clearBtn = document.getElementById('search-clear');

  // Helpers
  const isSmall = () => window.matchMedia('(max-width: 640px)').matches;

  function openSearch() {
    headerSearch.classList.add('expanded');
    headerSearch.setAttribute('aria-expanded', 'true');
    // focus input after small delay to allow CSS expansion
    setTimeout(() => input.focus(), 120);
  }

  function closeSearch() {
    headerSearch.classList.remove('expanded');
    headerSearch.setAttribute('aria-expanded', 'false');
    input.blur();
  }

  // Toggle via icon/button
  searchBtn.addEventListener('click', (e) => {
    if (isSmall()) {
      // on mobile toggle expansion
      if (headerSearch.classList.contains('expanded')) {
        // if expanded and input has value, perform search (or submit)
        if (input.value.trim()) {
          // you can replace this with real search submission logic
          console.log('Search:', input.value.trim());
          // optionally submit a form or navigate to search results
        } else {
          closeSearch();
        }
      } else {
        openSearch();
      }
    } else {
      // on desktop focusing input is enough
      input.focus();
    }
  });

  // Clear button
  clearBtn.addEventListener('click', (e) => {
    input.value = '';
    clearBtn.hidden = true;
    input.focus();
  });

  // Show/hide clear btn
  input.addEventListener('input', () => {
    clearBtn.hidden = !input.value.trim();
  });

  // Close when clicking outside (mobile)
  document.addEventListener('click', (e) => {
    if (!isSmall()) return;
    if (!headerSearch.contains(e.target)) {
      if (headerSearch.classList.contains('expanded')) closeSearch();
    }
  });

  // close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && headerSearch.classList.contains('expanded')) {
      closeSearch();
    }
  });

  // If the input loses focus on small screens and is empty, collapse
  input.addEventListener('blur', () => {
    if (isSmall() && !input.value.trim()) {
      // small timeout to allow clicking clear/search btn
      setTimeout(() => {
        if (document.activeElement !== searchBtn && document.activeElement !== clearBtn) {
          closeSearch();
        }
      }, 100);
    }
  });

  // Init clear button visibility
  clearBtn.hidden = !input.value.trim();

  // optional: expand when user taps input container (for touch)
  headerSearch.addEventListener('touchstart', (e) => {
    if (isSmall() && !headerSearch.classList.contains('expanded')) {
      openSearch();
    }
  }, {passive:true});

})();
