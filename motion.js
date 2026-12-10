// ===== Scroll reveal: cards and sections fade in as you scroll =====
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;   // content simply stays visible

  var items = document.querySelectorAll('.reveal, .card, .pkg, .quote, .studio-card');
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        el.classList.add('in-view');
        observer.unobserve(el);
        // after the fade-in, drop the helper classes so hover effects work normally
        setTimeout(function () {
          el.classList.remove('reveal', 'in-view');
          el.style.transitionDelay = '';
        }, 1000);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = ((i % 4) * 80) + 'ms';
    observer.observe(el);
  });
})();