const colorLabel = document.querySelector("#selected-color");
const sizeLabel = document.querySelector("#selected-size");
function organizeRecommendationSections() {
  const details = document.querySelector("#details");
  const creators = document.querySelector("#styled-by-creators");
  const reviews = document.querySelector("#reviews");
  const recommendations = document.querySelector("#you-may-also-like");
  const look = document.querySelector("#shop-the-look");
  const collection = document.querySelector("#dna-collection");
  if (![details, creators, reviews, recommendations, look, collection].every(Boolean)) return;

  details.after(creators);
  creators.after(reviews);
  reviews.after(recommendations);

  const similar = recommendations.querySelector(".recommendation-rows");
  if (!similar) return;
  const similarCards = [...similar.querySelectorAll(".look-product-card")];
  const firstRow = similar.querySelector(".recommendation-row");
  if (firstRow) [...similarCards].reverse().forEach(card => firstRow.append(card));
  const all = document.createElement("div");
  all.className = "recommendation-all look-products";
  all.setAttribute("aria-label", "All recommended products");
  all.tabIndex = 0;
  for (const card of [...collection.querySelectorAll(".look-product-card"), ...similarCards, ...look.querySelectorAll(".look-product-card")]) {
    all.append(card.cloneNode(true));
  }
  const tabs = document.createElement("div");
  tabs.className = "recommendation-tabs";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Browse product recommendations");
  const categories = [
    { label: "All", content: all },
    { label: "Similar", content: similar },
    { label: look.querySelector("h2")?.textContent.toLowerCase().includes("look") ? "Complete the look" : "Recommended", content: look },
    { label: collection.querySelector("h2")?.textContent.toLowerCase().includes("dna") ? "Cult DNA" : "Cult fitness", content: collection },
  ];
  const panels = categories.map((category, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = "recommendation-tab-" + index;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", "recommendation-panel-" + index);
    button.textContent = category.label;
    tabs.append(button);
    const panel = document.createElement("div");
    panel.className = "recommendation-panel";
    panel.id = "recommendation-panel-" + index;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", button.id);
    panel.append(category.content);
    recommendations.append(panel);
    return panel;
  });
  recommendations.querySelector("h2").after(tabs);
  const buttons = [...tabs.children];
  function select(index, focus = false) {
    buttons.forEach((button, position) => {
      const active = index === position;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    });
    if (focus) buttons[index].focus();
  }
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => select(index));
    button.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
      select(next, true);
    });
  });
  select(0);
}
organizeRecommendationSections();
const stickyHeader = document.querySelector("#sticky-header");

const sectionNav = stickyHeader.querySelector(".section-nav");
const sizeSection = document.querySelector(".size-section");
let stickyHeaderFrame = 0;
let sectionNavVisible = null;
const updateStickyHeader = () => {
  stickyHeaderFrame = 0;
  stickyHeader.classList.toggle("is-scrolled", window.scrollY > 0);
  const showTabs = sizeSection.getBoundingClientRect().top <= stickyHeader.getBoundingClientRect().bottom;
  if (sectionNavVisible !== showTabs) {
    sectionNavVisible = showTabs;
    stickyHeader.classList.toggle("has-section-nav", showTabs);
    if (!showTabs && sectionNav.contains(document.activeElement)) document.activeElement.blur();
    sectionNav.inert = !showTabs;
    sectionNav.setAttribute("aria-hidden", String(!showTabs));
  }
};
const scheduleStickyHeader = () => {
  if (!stickyHeaderFrame) stickyHeaderFrame = window.requestAnimationFrame(updateStickyHeader);
};
window.addEventListener("scroll", scheduleStickyHeader, { passive: true });
window.addEventListener("resize", scheduleStickyHeader, { passive: true });
window.addEventListener("load", scheduleStickyHeader);
new ResizeObserver(scheduleStickyHeader).observe(sizeSection);
document.fonts.ready.then(scheduleStickyHeader);
updateStickyHeader();

// Keep anchor scrolling smooth even when its navigation row disappears mid-scroll.
let sectionScrollFrame = 0;
const stopSectionScroll = () => window.cancelAnimationFrame(sectionScrollFrame);
const scrollToSection = (top) => {
  stopSectionScroll();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top, behavior: "instant" });
    return;
  }
  const start = window.scrollY;
  const startedAt = performance.now();
  const animate = (now) => {
    const progress = Math.min(1, (now - startedAt) / 600);
    const eased = 1 - Math.pow(1 - progress, 3);
    window.scrollTo({ top: start + (top - start) * eased, behavior: "instant" });
    if (progress < 1) sectionScrollFrame = window.requestAnimationFrame(animate);
  };
  sectionScrollFrame = window.requestAnimationFrame(animate);
};
window.addEventListener("wheel", stopSectionScroll, { passive: true });
window.addEventListener("touchstart", stopSectionScroll, { passive: true });

document.querySelectorAll(".section-nav a, .gallery-rating").forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");
    const target = document.querySelector(hash);
    if (target) {
      event.preventDefault();
      // Clear link focus before scrolling so hiding the tabs cannot interrupt it.
      link.blur();
      const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const top = hash === "#overview" ? 0 : window.scrollY + target.getBoundingClientRect().top - offset;
      window.history.pushState(null, "", hash);
      scrollToSection(top);
    }

  });
});

document.querySelector(".section-nav-top").addEventListener("click", (event) => {
  event.currentTarget.blur();
  window.history.pushState(null, "", "#overview");
  scrollToSection(0);
});

document.querySelectorAll(".color-option").forEach((button) => {
  button.addEventListener("click", () => {
    const current = document.querySelector(".color-option.selected");
    current?.classList.remove("selected");
    current?.setAttribute("aria-pressed", "false");
    button.classList.add("selected");
    button.setAttribute("aria-pressed", "true");
    colorLabel.textContent = button.dataset.color;
  });
});

document.querySelectorAll(".size-options button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".size-options button").forEach((option) => {
      option.classList.remove("selected");
      option.setAttribute("aria-pressed", "false");
    });
    button.classList.add("selected");
    button.setAttribute("aria-pressed", "true");
    sizeLabel.textContent = button.dataset.size;
    document.querySelectorAll("[data-measure]").forEach(value => {
      value.textContent = button.dataset[value.dataset.measure] + " in";
    });
  });
});

const sellingPrice = Number(document.querySelector(".price").dataset.amount);
const listPrice = Number(document.querySelector(".old-price").dataset.amount);
const amountFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
document.querySelector(".discount-label").textContent = Math.round(100 * (1 - sellingPrice / listPrice)) + "% OFF";
document.querySelector(".cart-price-value").textContent = amountFormat.format(sellingPrice);
const checkoutPrices = {
  CULTEMPLOYEE: sellingPrice * 0.7,
  FIT10: sellingPrice * 0.9,
  PREPAIDRS25: sellingPrice - 25,
};
document.querySelectorAll("[data-offer-price]").forEach(label => {
  label.textContent = "₹" + amountFormat.format(checkoutPrices[label.dataset.offerPrice]);
});

const addToCartButton = document.querySelector("#add-to-cart");

const deliveryForm = document.querySelector("#delivery-pincode-form");
const deliveryPincode = document.querySelector("#delivery-pincode");
const deliveryCheck = document.querySelector(".delivery-check");
const deliveryFeedback = document.querySelector("#delivery-feedback");
if (deliveryForm && deliveryPincode && deliveryCheck && deliveryFeedback) {
  let pincodeCommitted = true;
  let pincodeError = false;
  let pincodeHovered = false;
  let deliveryResultShown = null;
  const deliveryEstimate = document.querySelector("#delivery-estimate");
  const deliveryEstimateTitle = document.querySelector(".delivery-estimate-title");
  const deliveryOrderWindow = document.querySelector(".delivery-estimate-order");
  const deliveryAvailableGif = document.querySelector(".delivery-available-gif");
  deliveryAvailableGif.addEventListener("load", () => {
    if (deliveryEstimate.classList.contains("is-confirmed") && deliveryAvailableGif.getAttribute("src")) {
      deliveryEstimate.classList.add("gif-ready");
    }
  });
  const validPincode = () => /^\d{6}$/.test(deliveryPincode.value);
  const syncDeliveryResult = () => {
    const ready = validPincode();
    if (ready === deliveryResultShown) return;
    deliveryResultShown = ready;
    deliveryEstimate.classList.toggle("is-confirmed", ready);
    deliveryEstimate.classList.remove("gif-ready");
    deliveryEstimateTitle.innerHTML = ready
      ? "Get it by <strong>Tomorrow, 1st November</strong>"
      : "<strong>Next day delivery</strong> might be available";
    deliveryOrderWindow.hidden = !ready;
    if (ready) deliveryAvailableGif.src = deliveryAvailableGif.dataset.src;
    else deliveryAvailableGif.removeAttribute("src");
  };
  const syncPincodeState = () => {
    const focused = deliveryForm.contains(document.activeElement);
    deliveryForm.dataset.state = deliveryPincode.disabled ? "disabled"
      : pincodeCommitted ? "filled"
      : focused ? "pressed"
      : pincodeHovered ? "hover" : "default";
    deliveryForm.dataset.type = pincodeError ? "error" : "default";
    deliveryPincode.setAttribute("aria-invalid", String(pincodeError));
    deliveryCheck.textContent = pincodeCommitted ? "Change" : "Check";
    deliveryCheck.disabled = deliveryPincode.disabled || (!pincodeCommitted && !deliveryPincode.value);
    syncDeliveryResult();
  };
  deliveryForm.addEventListener("pointerenter", (event) => { pincodeHovered = event.pointerType === "mouse"; syncPincodeState(); });
  deliveryForm.addEventListener("pointerleave", () => { pincodeHovered = false; syncPincodeState(); });
  deliveryForm.addEventListener("focusin", syncPincodeState);
  deliveryForm.addEventListener("focusout", () => window.queueMicrotask(syncPincodeState));
  deliveryPincode.addEventListener("focus", () => {
    pincodeCommitted = false;
    pincodeError = false;
    deliveryFeedback.hidden = true;
    syncPincodeState();
  });
  deliveryPincode.addEventListener("input", () => {
    deliveryPincode.value = deliveryPincode.value.replace(/\D/g, "").slice(0, 6);
    pincodeCommitted = false;
    pincodeError = false;
    deliveryFeedback.hidden = true;
    deliveryFeedback.textContent = "";
    syncPincodeState();
  });
  deliveryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (pincodeCommitted) {
      pincodeCommitted = false;
      deliveryFeedback.hidden = !pincodeError;
      syncPincodeState();
      deliveryPincode.focus();
      deliveryPincode.select();
      return;
    }
    pincodeError = !validPincode();
    pincodeCommitted = true;
    deliveryFeedback.textContent = pincodeError ? "Enter a valid 6-digit pincode." : "";
    deliveryFeedback.hidden = !pincodeError;
    syncPincodeState();
  });
  syncPincodeState();
}

let cartFeedbackTimer = 0;
addToCartButton?.addEventListener("click", () => {
  const item = { name: document.querySelector(".product-heading h1").textContent, color: colorLabel.textContent, size: sizeLabel.textContent, price: sellingPrice };
  try {
    const items = JSON.parse(window.localStorage.getItem("fp-preview-cart") || "[]");
    items.push(item);
    window.localStorage.setItem("fp-preview-cart", JSON.stringify(items));
  } catch {
    document.querySelector("#cart-status").textContent = "Cart storage is unavailable. Please enable browser storage and try again.";
    return;
  }
  document.querySelector(".add-to-cart-label").textContent = "Added to cart";
  document.querySelector("#cart-status").textContent = `${item.name}, ${item.color}, size ${item.size} added to cart.`;
  window.clearTimeout(cartFeedbackTimer);
  cartFeedbackTimer = window.setTimeout(() => {
    document.querySelector(".add-to-cart-label").textContent = "Add to cart";
  }, 2000);
});



document.querySelectorAll(".complete-look-section .look-products").forEach((lookProducts) => {
  let lookHeightFrame = 0;
  const syncLookHeight = () => {
    lookHeightFrame = 0;
    const viewport = lookProducts.getBoundingClientRect();
    const visibleCards = [...lookProducts.querySelectorAll(".look-product-card")].filter((card) => {
      const bounds = card.getBoundingClientRect();
      return bounds.right > viewport.left + 1 && bounds.left < viewport.right - 1;
    });
    const height = Math.max(354, ...visibleCards.map((card) => card.getBoundingClientRect().height));
    lookProducts.style.setProperty("--look-visible-height", `${height}px`);
  };
  const scheduleLookHeight = () => {
    if (!lookHeightFrame) lookHeightFrame = window.requestAnimationFrame(syncLookHeight);
  };
  lookProducts.addEventListener("scroll", scheduleLookHeight, { passive: true });
  window.addEventListener("resize", scheduleLookHeight, { passive: true });
  const lookCardObserver = new ResizeObserver(scheduleLookHeight);
  lookProducts.querySelectorAll(".look-product-card").forEach((card) => lookCardObserver.observe(card));
  syncLookHeight();
});
document.querySelectorAll(".look-like").forEach((button) => {
  button.addEventListener("click", () => {
    button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
  });
});

document.querySelectorAll("#open-size-guide, #open-offers").forEach(trigger => {
  const dialog = document.getElementById(trigger.getAttribute("aria-controls"));
  trigger.addEventListener("click", () => dialog.showModal());
  dialog.querySelector(".size-guide-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
});

const productPreview = document.querySelector(".product-image-preview");
const previewPhotos = productPreview.querySelector(".product-preview-photos");
const previewStage = productPreview.querySelector(".product-preview-stage");
const previewProgress = productPreview.querySelector(".product-preview-progress");
const previewCounter = productPreview.querySelector(".product-preview-count");
const previewCurrent = productPreview.querySelector(".product-preview-current");
const previewTotal = productPreview.querySelector(".product-preview-total");
const previewThumbnails = productPreview.querySelector(".product-preview-thumbnails");
const previewReview = productPreview.querySelector(".product-preview-review");
const previewPrevious = productPreview.querySelector(".product-preview-prev");
const previewNext = productPreview.querySelector(".product-preview-next");
let previewIndex = -1;
let previewTrigger = null;
let previewItems = [];
let reviewHoldPointer = null;
let previewZoom = 1;
let previewZoomX = 0;
let previewZoomY = 0;

const selectedPreviewImage = () => previewPhotos.children[previewIndex + 1]?.querySelector("img");

function setReviewHeld(held) {
  productPreview.classList.toggle("is-review-hidden", held);
  previewReview.inert = held;
}

function setPreviewZoom(scale, x = 0, y = 0) {
  const photo = selectedPreviewImage();
  if (!photo) return;
  previewZoom = Math.max(1, Math.min(4, scale));
  const zoomed = previewZoom > 1;
  const maxX = Math.max(0, (photo.offsetWidth * previewZoom - previewPhotos.clientWidth) / 2);
  const maxY = Math.max(0, (photo.offsetHeight * previewZoom - previewPhotos.clientHeight) / 2);
  const alignTop = !previewReview.hidden;
  const topAlignedZoomInset = photo.offsetHeight * (previewZoom - 1) / 2;
  const minY = alignTop ? Math.min(0, previewPhotos.clientHeight - photo.offsetHeight - topAlignedZoomInset) : -maxY;
  previewZoomX = zoomed ? Math.max(-maxX, Math.min(maxX, x)) : 0;
  previewZoomY = zoomed ? Math.max(minY, Math.min(alignTop ? topAlignedZoomInset : maxY, y)) : 0;
  previewPhotos.classList.toggle("is-zoomed", zoomed);
  photo.style.transform = zoomed ? `translate(${previewZoomX}px, ${previewZoomY}px) scale(${previewZoom})` : "";
}

function zoomAtPoint(scale, x, y, previousX = x, previousY = y) {
  const stage = previewPhotos.getBoundingClientRect();
  const centerX = stage.left + stage.width / 2;
  const centerY = stage.top + (previewReview.hidden ? stage.height : selectedPreviewImage().offsetHeight) / 2;
  const ratio = Math.max(1, Math.min(4, scale)) / previewZoom;
  setPreviewZoom(scale,
    x - centerX - (previousX - centerX - previewZoomX) * ratio,
    y - centerY - (previousY - centerY - previewZoomY) * ratio);
}

function alignPreviewArrows() {
  const photo = selectedPreviewImage();
  if (!productPreview.open || !photo?.naturalWidth) return;
  const photoWidth = photo.offsetWidth;
  previewStage.style.setProperty("--preview-photo-inset", `${(previewStage.clientWidth - photoWidth) / 2}px`);
  previewStage.style.setProperty("--preview-arrow-top", `${Math.min(photo.offsetHeight, previewStage.clientHeight) / 2}px`);
}

function syncPreviewArrows(position, slideWidth) {
  // Follow the nearest slide and fade out before switching to the next one.
  const offset = position * slideWidth - previewPhotos.scrollLeft;
  const opacity = Math.max(0, 1 - 4 * Math.abs(offset / slideWidth));
  previewStage.style.setProperty("--preview-arrow-offset", `${offset}px`);
  previewStage.style.setProperty("--preview-arrow-opacity", opacity);
  previewStage.classList.toggle("preview-arrows-between-slides", opacity === 0);
}

function selectPreviewPhoto(index) {
  if (index === previewIndex) return;
  setPreviewZoom(1);
  previewIndex = index;
  const thumbnails = [...previewThumbnails.children];
  previewItems.forEach((item, position) => {
    const slide = previewPhotos.children[position + 1];
    slide.setAttribute("aria-hidden", String(position !== index));
    slide.querySelector("img").tabIndex = position === index ? 0 : -1;
  });
  previewPrevious.disabled = previewNext.disabled = previewItems.length < 2;
  previewCurrent.textContent = index + 1;
  alignPreviewArrows();
  if (!previewReview.hidden) {
    showPhotoReview(previewItems[index].review);
    [...previewProgress.children].forEach((segment, position) => segment.classList.toggle("is-current", position === index));
    return;
  }
  thumbnails.forEach((thumbnail, position) => {
    thumbnail.setAttribute("aria-current", String(position === index));
  });
  const selected = thumbnails[index];
  const selectedLeft = selected.offsetLeft;
  const visibleLeft = previewThumbnails.scrollLeft;
  const visibleRight = visibleLeft + previewThumbnails.clientWidth;
  if (selectedLeft < visibleLeft + 20 || selectedLeft + selected.offsetWidth > visibleRight - 20) {
    previewThumbnails.scrollTo({ left: selectedLeft - (previewThumbnails.clientWidth - selected.offsetWidth) / 2 });
  }
}

function showPreviewPhoto(index) {
  const count = previewItems.length;
  const wrappedIndex = (index + count) % count;
  const slideWidth = previewPhotos.clientWidth;
  previewPhotos.scrollTo({ left: (wrappedIndex + 1) * slideWidth, behavior: "instant" });
  selectPreviewPhoto(wrappedIndex);
  syncPreviewArrows(wrappedIndex + 1, slideWidth);
}

const previewReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function stepPreviewPhoto(direction) {
  if (previewItems.length < 2) return;
  if (previewReducedMotion.matches) {
    showPreviewPhoto(previewIndex + direction);
    return;
  }
  setPreviewZoom(1);
  const slideWidth = previewPhotos.clientWidth;
  const position = Math.round(previewPhotos.scrollLeft / slideWidth);
  // The leading and trailing clones let the arrows wrap in the same direction as swipes.
  const target = Math.max(0, Math.min(previewItems.length + 1, position + direction));
  previewPhotos.scrollTo({ left: target * slideWidth, behavior: "smooth" });
}

function showPhotoReview(review) {
  previewReview.replaceChildren();
  if (!review) {
    const message = document.createElement("p");
    message.className = "product-preview-review-empty";
    message.textContent = "Review details are unavailable for this photo.";
    previewReview.append(message);
    return;
  }
  const header = document.createElement("header");
  header.className = "customer-review-header";
  header.append(
    review.querySelector(".customer-review-byline").cloneNode(true),
    review.querySelector(".customer-review-stars").cloneNode(true),
  );
  const body = document.createElement("div");
  body.className = "customer-review-body";
  const copy = document.createElement("div");
  copy.className = "customer-review-copy";
  const title = review.querySelector(".customer-review-copy h4").cloneNode(true);
  const description = document.createElement("p");
  description.className = "review-description";
  description.textContent = review.querySelector(".review-description").textContent;
  const expand = document.createElement("button");
  expand.type = "button";
  expand.className = "review-expand";
  copy.append(title, description, expand);
  const size = review.querySelector(".customer-review-size").cloneNode(true);
  body.append(copy, size);
  previewReview.append(header, body);
  initializeReviewExpanders(previewReview);
}

function openPhotoPreview(items, initialIndex, trigger, customer = false) {
  previewTrigger = trigger;
  previewIndex = -1;
  previewItems = items;
  previewTotal.textContent = items.length;
  productPreview.classList.toggle("is-customer-preview", customer);
  setReviewHeld(false);
  productPreview.setAttribute("aria-label", customer ? "Customer photo preview" : "Product image preview");
  previewCounter.hidden = customer;
  previewProgress.hidden = !customer || items.length < 2;
  previewProgress.replaceChildren();
  if (!previewProgress.hidden) {
    previewProgress.append(...items.map(() => document.createElement("span")));
  }
  previewThumbnails.hidden = customer;
  previewReview.hidden = !customer;
  previewPhotos.replaceChildren();
  previewThumbnails.replaceChildren();

  items.forEach(({ image: source }, index) => {
    const slide = document.createElement("div");
    slide.className = "product-preview-slide";
    const photo = new Image();
    photo.addEventListener("load", alignPreviewArrows);
    photo.src = source.currentSrc || source.src;
    photo.alt = source.alt;
    photo.draggable = false;
    photo.setAttribute("aria-describedby", "product-preview-zoom-help");
    slide.append(photo);
    previewPhotos.append(slide);

    if (customer) return;
    const thumbnail = document.createElement("button");
    thumbnail.type = "button";
    thumbnail.className = "product-preview-thumbnail";
    thumbnail.setAttribute("aria-label", `Image ${index + 1} of ${items.length}: ${source.alt}`);
    const thumbnailPhoto = new Image();
    thumbnailPhoto.src = photo.src;
    thumbnailPhoto.alt = "";
    thumbnail.append(thumbnailPhoto);
    thumbnail.addEventListener("click", () => showPreviewPhoto(index));
    previewThumbnails.append(thumbnail);
  });

  // Duplicate the end photos so a swipe can continue past either boundary.
  const before = previewPhotos.lastElementChild.cloneNode(true);
  const after = previewPhotos.firstElementChild.cloneNode(true);
  before.setAttribute("aria-hidden", "true");
  after.setAttribute("aria-hidden", "true");
  previewPhotos.prepend(before);
  previewPhotos.append(after);

  productPreview.showModal();
  showPreviewPhoto(initialIndex);
}

for (const [cardSelector, photoSelector] of [
  [".gallery-track > .gallery-card", ".gallery-image-content > img[alt]:not([alt=''])"],
  [".key-features-carousel .product-feature-card", ".product-feature-image"],
]) {
  const cards = [...document.querySelectorAll(cardSelector)].filter(card => card.querySelector(photoSelector));
  const items = cards.map(card => ({ image: card.querySelector(photoSelector) }));
  cards.forEach((card, index) => {
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "product-photo-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-label", `Enlarge image: ${items[index].image.alt}`);
    trigger.addEventListener("click", () => openPhotoPreview(items, index, trigger));
    card.append(trigger);
  });
}

function settlePreviewLoop() {
  if (!productPreview.open || !previewPhotos.clientWidth) return;
  const position = Math.round(previewPhotos.scrollLeft / previewPhotos.clientWidth);
  const count = previewItems.length;
  if (position === 0) showPreviewPhoto(count - 1);
  if (position === count + 1) showPreviewPhoto(0);
}

let previewScrollTimer;
const previewHasScrollEnd = "onscrollend" in previewPhotos;
previewPhotos.addEventListener("scroll", () => {
  const slideWidth = previewPhotos.clientWidth;
  if (!productPreview.open || !slideWidth) return;
  const count = previewItems.length;
  const position = Math.round(previewPhotos.scrollLeft / slideWidth);
  selectPreviewPhoto((position - 1 + count) % count);
  syncPreviewArrows(position, slideWidth);
  if (!previewHasScrollEnd) {
    clearTimeout(previewScrollTimer);
    previewScrollTimer = setTimeout(settlePreviewLoop, 160);
  }
}, { passive: true });
previewPhotos.addEventListener("scrollend", settlePreviewLoop);
const previewResize = new ResizeObserver(() => {
  alignPreviewArrows();
  if (previewZoom > 1) setPreviewZoom(previewZoom, previewZoomX, previewZoomY);
});
previewResize.observe(previewStage);

let lastPreviewTap = null;
let previewTouch = null;
function readPreviewTouch(touches) {
  const [first, second] = touches;
  return {
    x: second ? (first.clientX + second.clientX) / 2 : first.clientX,
    y: second ? (first.clientY + second.clientY) / 2 : first.clientY,
    distance: second ? Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY) : 0,
  };
}
previewPhotos.addEventListener("touchstart", event => {
  const touch = readPreviewTouch(event.touches);
  previewTouch = { ...touch, tap: event.touches.length === 1 && event.target === selectedPreviewImage() };
  if (!previewReview.hidden && event.target === selectedPreviewImage()) setReviewHeld(true);
  if (event.touches.length > 1) lastPreviewTap = null;
}, { passive: true });
previewPhotos.addEventListener("touchmove", event => {
  if (!previewTouch) return;
  const touch = readPreviewTouch(event.touches);
  if (touch.distance || previewZoom > 1) {
    if (event.cancelable) event.preventDefault();
    const scale = touch.distance && previewTouch.distance
      ? previewZoom * touch.distance / previewTouch.distance : previewZoom;
    zoomAtPoint(scale, touch.x, touch.y, previewTouch.x, previewTouch.y);
  }
  previewTouch = { ...touch, tap: false };
  lastPreviewTap = null;
}, { passive: false });
previewPhotos.addEventListener("touchend", event => {
  if (event.touches.length) {
    previewTouch = { ...readPreviewTouch(event.touches), tap: false };
    return;
  }
  setReviewHeld(false);
  if (previewTouch?.tap) {
    const { x, y } = previewTouch;
    const time = event.timeStamp;
    if (lastPreviewTap && time - lastPreviewTap.time < 320 && Math.hypot(x - lastPreviewTap.x, y - lastPreviewTap.y) < 28) {
      if (event.cancelable) event.preventDefault();
      zoomAtPoint(previewZoom > 1 ? 1 : 2.5, x, y);
      lastPreviewTap = null;
    } else {
      lastPreviewTap = { x, y, time };
    }
  }
  previewTouch = null;
}, { passive: false });
previewPhotos.addEventListener("touchcancel", () => {
  setReviewHeld(false);
  previewTouch = null;
  lastPreviewTap = null;
});

let previewMouseDrag = null;
let previewPointerType;
previewPhotos.addEventListener("pointerdown", event => {
  previewPointerType = event.pointerType;
  if (event.pointerType !== "touch" && event.button === 0 && !previewReview.hidden && event.target === selectedPreviewImage()) {
    reviewHoldPointer = event.pointerId;
    setReviewHeld(true);
  }
  if (event.pointerType !== "mouse" || event.button !== 0 || previewZoom === 1) return;
  previewMouseDrag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  previewPhotos.setPointerCapture(event.pointerId);
});
previewPhotos.addEventListener("pointermove", event => {
  if (previewMouseDrag?.id !== event.pointerId) return;
  setPreviewZoom(previewZoom, previewZoomX + event.clientX - previewMouseDrag.x, previewZoomY + event.clientY - previewMouseDrag.y);
  previewMouseDrag.x = event.clientX;
  previewMouseDrag.y = event.clientY;
});
previewPhotos.addEventListener("lostpointercapture", () => { previewMouseDrag = null; });
function endReviewHold(event) {
  if (event.pointerId !== reviewHoldPointer) return;
  reviewHoldPointer = null;
  setReviewHeld(false);
}
window.addEventListener("pointerup", endReviewHold, true);
window.addEventListener("pointercancel", endReviewHold, true);
window.addEventListener("blur", () => {
  reviewHoldPointer = null;
  setReviewHeld(false);
});
previewPhotos.addEventListener("dblclick", event => {
  if (previewPointerType === "touch") return;
  if (previewZoom === 1 && event.target !== selectedPreviewImage()) return;
  zoomAtPoint(previewZoom > 1 ? 1 : 2.5, event.clientX, event.clientY);
});

previewPrevious.addEventListener("click", () => stepPreviewPhoto(-1));
previewNext.addEventListener("click", () => stepPreviewPhoto(1));
productPreview.querySelector(".product-preview-close").addEventListener("click", () => productPreview.close());
productPreview.addEventListener("keydown", event => {
  if (event.target === selectedPreviewImage()) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setPreviewZoom(previewZoom > 1 ? 1 : 2.5);
      return;
    }
    const directions = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] };
    if (previewZoom > 1 && directions[event.key]) {
      event.preventDefault();
      const [x, y] = directions[event.key];
      setPreviewZoom(previewZoom, previewZoomX + x, previewZoomY + y);
      return;
    }
  }
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  stepPreviewPhoto(event.key === "ArrowLeft" ? -1 : 1);
});
productPreview.addEventListener("close", () => {
  reviewHoldPointer = null;
  setReviewHeld(false);
  setPreviewZoom(1);
  lastPreviewTap = null;
  previewTrigger?.focus({ preventScroll: true });
});

// Reviews use the supplied preview content and customer photos.
const reviewsDialog = document.querySelector('#reviews-dialog');
const reviewsDialogContent = reviewsDialog.querySelector('.reviews-dialog-content');
reviewsDialog.addEventListener('scroll', () => {
  reviewsDialog.classList.toggle('is-scrolled', reviewsDialog.scrollTop > 0);
}, { passive: true });
const reviewSources = [];
const feedList = document.createElement('div');
feedList.className = 'customer-review-list';
const feedEnd = document.createElement('div');
feedEnd.setAttribute('aria-hidden', 'true');

function appendReviewBatch() {
  for (const source of reviewSources) {
    const card = source.cloneNode(true);
    feedList.append(card);
    initializeReviewExpanders(card);
  }
}
const reviewFeedObserver = new IntersectionObserver(entries => {
  if (reviewsDialog.open && entries.some(entry => entry.isIntersecting)) appendReviewBatch();
}, { root: reviewsDialog, rootMargin: '0px 0px 200px' });

document.querySelector('.reviews-view-all').addEventListener('click', () => {
  const photos = document.querySelector('#reviews .reviews-customer-photos').cloneNode(true);
  const section = document.createElement('section');
  section.className = 'reviews-list-section';
  const heading = document.querySelector('#reviews .reviews-list-section > h3').cloneNode(true);
  feedList.replaceChildren();
  section.append(heading, feedList, feedEnd);
  reviewsDialogContent.replaceChildren(photos, section);
  reviewsDialog.showModal();
  reviewsDialog.scrollTop = 0;
  reviewsDialog.classList.remove('is-scrolled');
  appendReviewBatch();
  reviewFeedObserver.observe(feedEnd);
});
reviewsDialog.addEventListener('close', () => {
  reviewFeedObserver.disconnect();
  reviewsDialogContent.replaceChildren();
  feedList.replaceChildren();
});
const reviewsByPhoto = new Map(
  [...document.querySelectorAll(".customer-review-list [data-review-photo]")]
    .map(photo => [photo.dataset.reviewPhoto, photo.closest(".customer-review-card")])
);
const samplePhotoReviews = [
  { photo: "5", name: "Diya, Pune", date: "Nov 20", isoDate: "2026-11-20", size: "M", stars: 5,
    title: "Easy to wear out", text: "Wore this for lunch with friends. The shoulders sat comfortably and the sleeves stayed in place." },
  { photo: "6", name: "Naina, Mumbai", date: "Nov 19", isoDate: "2026-11-19", size: "S", stars: 4,
    title: "My weekend tee", text: "I like the regular fit with jeans. There’s enough room to move around without the hem feeling too wide." },
  { name: "Maya, Kochi", date: "Nov 18", isoDate: "2026-11-18", size: "S", stars: 5,
    title: "Sleeves stay put on walks",
    text: "Took this on a long walk with a backpack. The sleeves stayed flat under the straps, and the neckline still sat nicely when I took the bag off." },
  { name: "Tara, Jaipur", date: "Nov 15", isoDate: "2026-11-15", size: "L", stars: 4,
    title: "Just the right length with jeans",
    text: "The hem hits just below my waistband. I can wear it loose or tuck it in without a bunch of extra fabric. I’d pick a size up for a roomier fit." },
  { photo: "2", name: "Kavya, Bengaluru", date: "Nov 10", isoDate: "2026-11-10", size: "M", stars: 5,
    title: "Soft enough for all-day wear",
    text: "The fabric feels soft and the regular fit gives me room to move. I wore it for a morning walk and kept it on for the rest of the day. The medium fits the way I expected." },
  { photo: "3", name: "Isha, Hyderabad", date: "Nov 8", isoDate: "2026-11-08", size: "S", stars: 4,
    title: "A good everyday tee",
    text: "I like the sleeve length and how easily it pairs with joggers or jeans. It has a little stretch and feels comfortable even after a few hours out." },
  { photo: "4", name: "Neha, Chennai", date: "Nov 6", isoDate: "2026-11-06", size: "L", stars: 4,
    title: "Comfortable regular fit",
    text: "The large has enough room through the shoulders without looking oversized. I’ve worn it for errands and light walks, and it still looks neat after a wash." },
];
for (const sample of samplePhotoReviews) {

  const review = document.createElement("article");
  review.className = "customer-review-card";
  review.innerHTML = `
    <header class="customer-review-header"><div class="customer-review-byline"><p></p><time></time></div>
    <div class="customer-review-stars" role="img"></div></header>
    <div class="customer-review-body"><div class="customer-review-copy"><h4></h4><p class="review-description"></p><button class="review-expand" type="button" hidden>View more</button></div>
    <span class="customer-review-size"></span></div>`;
  review.querySelector(".customer-review-byline p").textContent = sample.name;
  const date = review.querySelector("time");
  date.dateTime = sample.isoDate;
  date.textContent = sample.date;
  review.querySelector("h4").textContent = sample.title;
  review.querySelector(".review-description").textContent = sample.text;
  review.querySelector(".customer-review-size").textContent = `Size bought : ${sample.size}`;
  const stars = review.querySelector(".customer-review-stars");
  stars.setAttribute("aria-label", `${sample.stars} out of 5 stars`);
  for (let position = 0; position < 5; position++) {
    const star = new Image();
    star.alt = "";
    star.src = position < sample.stars ? "assets/reviews-star-16.svg?v=yellow-orange" : "assets/reviews-star-muted-16.svg?v=yellow-orange";
    stars.append(star);
  }
  reviewSources.push(review);
  if (sample.photo) {
    const photos = document.createElement("div");
    photos.className = "customer-review-photos";
    const thumb = document.querySelector(`#reviews .reviews-photo-row [data-review-photo="${sample.photo}"]`).cloneNode(true);
    thumb.hidden = false;
    thumb.setAttribute("aria-label", `Open customer photo ${sample.photo}`);
    thumb.querySelector(".customer-photo-overlay")?.remove();
    photos.append(thumb);
    review.querySelector(".customer-review-body").append(photos);
    reviewsByPhoto.set(sample.photo, review);
  }
}
document.addEventListener('click', (event) => {
  const photo = event.target.closest('[data-review-photo]');
  if (!photo) return;
  const group = photo.closest(".reviews-photo-row, .customer-review-photos");
  const photos = [...new Map([...group.querySelectorAll("[data-review-photo]")]
    .map(button => [button.dataset.reviewPhoto, button])).values()];
  const items = photos.map(button => ({
    image: button.querySelector("img"),
    review: reviewsByPhoto.get(button.dataset.reviewPhoto),
  }));
  const index = photos.findIndex(button => button.dataset.reviewPhoto === photo.dataset.reviewPhoto);
  openPhotoPreview(items, index, photo, true);
});
reviewsDialog.querySelector('.reviews-dialog-close').addEventListener('click', () => reviewsDialog.close());
reviewsDialog.addEventListener('click', (event) => { if (event.target === reviewsDialog) { const rect = reviewsDialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) reviewsDialog.close(); } });

// Clamp only overflowing reviews, including copies opened in the reviews dialog.
let reviewTextId = 0;
const collapsedReviewHeight = text => parseFloat(getComputedStyle(text).lineHeight) * 2;
function initializeReviewExpanders(root) {
  root.querySelectorAll('.customer-review-copy').forEach((copy) => {
    const text = copy.querySelector('.review-description');
    const button = copy.querySelector('.review-expand');
    if (!text || !button) return;
    button.classList.add("tertiary-medium");
    text.style.height = 'auto';
    const limit = collapsedReviewHeight(text);
    const overflows = text.scrollHeight > limit + 1;
    text.style.height = overflows ? `${limit}px` : 'auto';
    text.id = `review-text-${++reviewTextId}`;
    button.hidden = !overflows;
    button.setAttribute('aria-controls', text.id);
    button.setAttribute('aria-expanded', 'false');
    button.textContent = 'View more';
  });
}
document.addEventListener('click', (event) => {
  const button = event.target.closest('.review-expand');
  if (!button) return;
  const text = button.closest('.customer-review-copy').querySelector('.review-description');
  const expand = button.getAttribute('aria-expanded') !== 'true';
  const limit = collapsedReviewHeight(text);
  text.style.height = `${expand ? text.scrollHeight : limit}px`;
  button.setAttribute('aria-expanded', String(expand));
  button.textContent = expand ? 'View less' : 'View more';
});
document.fonts.ready.then(() => initializeReviewExpanders(document.querySelector('.customer-review-list')));
window.addEventListener('resize', () => {
  document.querySelectorAll('.review-expand').forEach((button) => {
    const text = button.closest('.customer-review-copy').querySelector('.review-description');
    const limit = collapsedReviewHeight(text);
    if (button.getAttribute('aria-expanded') === 'true') text.style.height = `${text.scrollHeight}px`;
    else { text.style.height = 'auto'; const overflows = text.scrollHeight > limit + 1; button.hidden = !overflows; text.style.height = overflows ? `${limit}px` : 'auto'; }
  });
});

// Share the current product using the platform sheet, with a copy-link fallback.
document.querySelector(".product-heart").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const saved = button.getAttribute("aria-pressed") !== "true";
  button.setAttribute("aria-pressed", String(saved));
  button.setAttribute("aria-label", saved ? "Remove product from saved items" : "Save product");
  button.querySelector("img").src = saved ? "assets/ds-icon-heart-filled.svg" : "assets/ds-icon-heart.svg";
});

document.querySelector(".product-share").addEventListener("click", async () => {
  const feedback = document.querySelector(".share-feedback");
  const product = { title: document.querySelector(".product-title").textContent, url: window.location.href.split("#")[0] };
  try {
    if (navigator.share) {
      await navigator.share(product);
    } else {
      await navigator.clipboard.writeText(product.url);
      feedback.textContent = "Product link copied";
      window.setTimeout(() => { feedback.textContent = ""; }, 3000);
    }
  } catch (error) {
    if (error.name !== "AbortError") feedback.textContent = "Unable to share. Copy the page address to share this product.";
  }
});

const highlightsStrip = document.querySelector(".highlights-strip");
function updateHighlightsTitle() {
  // The Figma title moves from -11px to -85px across the first 74px of scrolling.
  const travel = Math.min(74, Math.max(0, highlightsStrip.scrollLeft));
  const progress = travel / 74;
  highlightsStrip.style.setProperty("--highlight-travel", `${travel}px`);
  highlightsStrip.style.setProperty("--highlight-text-opacity", 1 - progress * progress * (3 - 2 * progress));
}
highlightsStrip.addEventListener("scroll", updateHighlightsTitle, { passive: true });
updateHighlightsTitle();
