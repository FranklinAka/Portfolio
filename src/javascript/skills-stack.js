document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined') return;

  const container = document.querySelector('[data-skills-stack]');
  if (!container) return;

  const cards = Array.from(container.querySelectorAll('.skills-panel'));
  if (cards.length < 2) return;

  const sensitivity = Number(container.dataset.stackSensitivity || 180);
  const autoplay = container.dataset.stackAutoplay === 'true';
  const autoplayDelay = Number(container.dataset.stackAutoplayDelay || 4200);
  const breakpoint = 900;
  const prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let order = cards.map((_, i) => i);
  let active = null;
  let autoplayRef = null;
  let enabled = false;

  const getSlot = depth => ({
    x: 0,
    y: 0,
    scale: 1,
    rotateZ: 0,
    z: depth + 1
  });

  const applySlot = (card, depth, opts = {}) => {
    const slot = getSlot(depth);
    gsap.to(card, {
      x: slot.x,
      y: slot.y,
      xPercent: -50,
      yPercent: -50,
      scale: slot.scale,
      rotationX: 0,
      rotationY: 0,
      rotationZ: slot.rotateZ,
      duration: opts.immediate ? 0 : 0.55,
      ease: 'power2.out',
      zIndex: slot.z
    });
  };

  const layout = opts => {
    order.forEach((id, pos) => applySlot(cards[id], pos, opts));
  };

  const startAutoplay = () => {
    if (!autoplay || prefersReduce || !enabled) return;
    clearInterval(autoplayRef);
    autoplayRef = window.setInterval(() => {
      const frontId = order[order.length - 1];
      sendToBack(frontId, { bumpY: 36 });
    }, autoplayDelay);
  };

  const stopAutoplay = () => {
    clearInterval(autoplayRef);
  };

  const sendToBack = (id, bump = {}) => {
    const idx = order.indexOf(id);
    if (idx === -1) return;

    const card = cards[id];
    const slot = getSlot(idx);

    const tl = gsap.timeline({
      onComplete: () => {
        order.splice(idx, 1);
        order.unshift(id);
        layout();
        startAutoplay();
      }
    });

    tl.to(card, {
      x: slot.x + (bump.x || 0),
      y: slot.y + (bump.y || 30),
      rotationX: 0,
      rotationY: 0,
      duration: 0.45,
      ease: 'power1.inOut'
    });
  };

  const resetCard = (card, slot) => {
    gsap.to(card, {
      x: slot.x,
      y: slot.y,
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      duration: 0.45,
      ease: 'power2.out'
    });
  };

  const handlePointerDown = (card, id) => event => {
    if (!enabled) return;
    const idx = order.indexOf(id);
    const slot = getSlot(idx);
    active = {
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      slot
    };
    stopAutoplay();
    card.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = card => event => {
    if (!active || active.pointerId !== event.pointerId) return;
    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;

    gsap.set(card, {
      x: active.slot.x + dx,
      y: active.slot.y + dy,
      rotationY: 0,
      rotationX: 0,
      rotationZ: 0,
      zIndex: order.length + 2
    });
  };

  const handlePointerUp = card => event => {
    if (!active || active.pointerId !== event.pointerId) return;

    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;
    const distance = Math.hypot(dx, dy);
    const slot = active.slot;
    const id = active.id;

    card.releasePointerCapture(event.pointerId);
    active = null;

    if (distance > sensitivity) {
      sendToBack(id, { x: dx * 0.25, y: dy + 28 });
    } else {
      resetCard(card, slot);
      startAutoplay();
    }
  };

  const bindCard = (card, id) => {
    card.style.touchAction = 'none';
    card.addEventListener('pointerdown', handlePointerDown(card, id));
    card.addEventListener('pointermove', handlePointerMove(card));
    card.addEventListener('pointerup', handlePointerUp(card));
    card.addEventListener('pointercancel', handlePointerUp(card));
  };

  const enableStack = () => {
    if (enabled || window.innerWidth < breakpoint) return;
    enabled = true;
    cards.forEach(card => {
      card.style.touchAction = 'none';
    });
    container.classList.add('skills-panels--stack');
    layout({ immediate: true });
    startAutoplay();
  };

  const disableStack = () => {
    if (!enabled) return;
    enabled = false;
    stopAutoplay();
    container.classList.remove('skills-panels--stack');
    cards.forEach(card => {
      card.style.touchAction = 'auto';
      gsap.set(card, { clearProps: 'transform,scale,rotationX,rotationY,rotationZ,x,y,xPercent,yPercent,zIndex' });
    });
  };

  cards.forEach((card, id) => bindCard(card, id));

  enableStack();

  window.addEventListener('resize', () => {
    if (window.innerWidth < breakpoint) {
      disableStack();
    } else {
      enableStack();
    }
  });
});
