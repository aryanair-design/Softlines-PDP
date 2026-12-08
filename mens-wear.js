(() => {
  const header = document.querySelector('#store-header');
  const categoryNav = header.querySelector('.category-nav');
  const searchRow = header.querySelector('.search-sale-row');
  const compactSearch = header.querySelector('.compact-search');

  const distanceToCompact = 28;
  const distanceToExpand = 18;
  let previousY = window.scrollY;
  let direction = 0;
  let directionTravel = 0;
  let ignoreDirectionUntil = 0;
  let frame = 0;

  const setCompact = (compact) => {
    if (header.classList.contains('is-compact') === compact) return;
    header.classList.toggle('is-compact', compact);
    ignoreDirectionUntil = performance.now() + 430;
    direction = 0;
    directionTravel = 0;
    categoryNav.inert = false;
    categoryNav.setAttribute('aria-hidden', 'false');
    searchRow.inert = compact;
    searchRow.setAttribute('aria-hidden', String(compact));
    compactSearch.tabIndex = compact ? 0 : -1;
  };

  const update = () => {
    frame = 0;
    const currentY = Math.max(0, window.scrollY);
    const delta = currentY - previousY;
    previousY = currentY;

    if (currentY < 48) {
      direction = 0;
      directionTravel = 0;
      setCompact(false);
      return;
    }

    if (performance.now() < ignoreDirectionUntil) return;

    if (Math.abs(delta) < 3) return;
    const nextDirection = Math.sign(delta);
    if (nextDirection !== direction) {
      direction = nextDirection;
      directionTravel = 0;
    }
    directionTravel += Math.abs(delta);

    if (direction > 0 && directionTravel >= distanceToCompact) {
      setCompact(true);
      directionTravel = 0;
    } else if (direction < 0 && directionTravel >= distanceToExpand) {
      setCompact(false);
      directionTravel = 0;
    }
  };

  const scheduleUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  categoryNav.inert = false;
  categoryNav.setAttribute('aria-hidden', 'false');
  searchRow.inert = false;
  searchRow.setAttribute('aria-hidden', 'false');
  compactSearch.tabIndex = -1;
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  update();
})();
