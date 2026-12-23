/* ==========================================================================
   DLG Incorporation Pvt. Ltd., Inoflex-Style Motions, Carousels & Interactions
   ========================================================================== */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    // 1. Mobile Navigation Toggle
    var toggle = document.getElementById("mobileToggle");
    var navMenu = document.getElementById("navMenu");
    if (toggle && navMenu) {
      toggle.addEventListener("click", function () {
        var open = navMenu.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
    }
    document.querySelectorAll(".nav-item--has-drop > .nav-link").forEach(function (link) {
      link.addEventListener("click", function (e) {
        if (window.innerWidth <= 960) {
          var parent = link.parentElement;
          if (!parent.classList.contains("is-open")) {
            e.preventDefault();
            parent.classList.add("is-open");
          }
        }
      });
    });

    // 2. Scroll-Triggered Motion Animations
    var animEls = document.querySelectorAll(".anim-item");
    if (animEls.length) {
      if ("IntersectionObserver" in window) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
        animEls.forEach(function (el) { obs.observe(el); });
      } else {
        animEls.forEach(function (el) { el.classList.add("is-visible"); });
      }
    }

    // 3. Animated Counters
    document.querySelectorAll("[data-count-to]").forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count-to"), 10) || 0;
      var suffix = el.getAttribute("data-count-suffix") || "";
      if ("IntersectionObserver" in window) {
        var cObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            cObs.unobserve(el);
            var cur = 0;
            var step = Math.max(1, Math.ceil(target / 25));
            var t = setInterval(function () {
              cur += step;
              if (cur >= target) {
                el.textContent = target + suffix;
                clearInterval(t);
              } else {
                el.textContent = cur + suffix;
              }
            }, 35);
          });
        }, { threshold: 0.3 });
        cObs.observe(el);
      } else {
        el.textContent = target + suffix;
      }
    });

    // 5. Interactive Industries Accordion + Image Switcher (Screenshot 4)
    var showcaseImg = document.getElementById("indShowcaseImg");
    var showcaseCap = document.getElementById("indShowcaseCap");
    document.querySelectorAll(".ind-acc-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".ind-acc-item");
        if (!item) return;
        document.querySelectorAll(".ind-acc-item").forEach(function (el) { el.classList.remove("is-active"); });
        item.classList.add("is-active");
        var imgSrc = item.getAttribute("data-ind-img");
        var cap = item.getAttribute("data-ind-cap");
        if (showcaseImg && imgSrc) {
          showcaseImg.style.opacity = "0.25";
          setTimeout(function () {
            showcaseImg.src = imgSrc;
            showcaseImg.style.opacity = "1";
          }, 140);
        }
        if (showcaseCap && cap) showcaseCap.textContent = cap;
      });
    });

    // 6. Lightbox
    var lb = document.getElementById("dlgLightbox");
    var lbImg = document.getElementById("dlgLightboxImg");
    var lbCap = document.getElementById("dlgLightboxCap");
    document.querySelectorAll("[data-lightbox]").forEach(function (el) {
      el.addEventListener("click", function () {
        if (!lb || !lbImg) return;
        lbImg.src = el.getAttribute("data-lightbox");
        if (lbCap) lbCap.textContent = el.getAttribute("data-caption") || "";
        lb.classList.add("is-open");
      });
    });
    if (lb) {
      lb.addEventListener("click", function (e) {
        if (e.target === lb || e.target.closest("[data-close-lb]")) {
          lb.classList.remove("is-open");
        }
      });
    }

    // 7. Enquiry Form Validation + Mailto
    document.querySelectorAll(".js-dlg-enquiry").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = (form.querySelector("[name='name']") || {}).value || "";
        var email = (form.querySelector("[name='email']") || {}).value || "";
        var phone = (form.querySelector("[name='phone']") || {}).value || "";
        var msg = (form.querySelector("[name='message']") || {}).value || "";
        var status = form.querySelector(".form-status");
        if (!name.trim() || !email.trim() || !phone.trim() || !msg.trim()) {
          if (status) {
            status.className = "form-status is-visible";
            status.textContent = "Please fill in all required fields.";
          }
          return;
        }
        var subject = encodeURIComponent("DLG Packaging Enquiry, " + name.trim());
        var body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\nPhone: " + phone + "\n\nRequirements:\n" + msg);
        var mailto = "mailto:dlginckatni@gmail.com?cc=productiondlginckatni@gmail.com&subject=" + subject + "&body=" + body;
        if (status) {
          status.className = "form-status is-visible";
          status.innerHTML = 'Enquiry validated. <a href="' + mailto + '" style="text-decoration:underline;font-weight:700;">Click here to send via your email client</a> or call <strong>07622 - 440999</strong>.';
        }
      });
    });
  });
})();
