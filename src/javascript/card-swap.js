document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined') return;

  const container = document.querySelector('[data-card-swap]');
  if (!container) return;

  const cards = Array.from(container.querySelectorAll('.card-swap__card'));
  if (cards.length < 2) return;

  const distX = Number(container.dataset.cardDistance || 55);
  const distY = Number(container.dataset.cardVertical || 65);
  const delay = Number(container.dataset.cardDelay || 6200);
  const skew = Number(container.dataset.cardSkew || 4.5);
  const pauseOnHover = container.dataset.cardPause === 'true';

  const total = cards.length;
  const order = Array.from({ length: total }, (_, i) => i);
  let tlRef = null;
  let intervalRef = null;

  const makeSlot = i => ({
    x: i * distX,
    y: -i * distY,
    z: -i * distX * 1.35,
    zIndex: total - i
  });

  const placeNow = (el, slot) =>
    gsap.set(el, {
      x: slot.x,
      y: slot.y,
      z: slot.z,
      xPercent: -50,
      yPercent: -50,
      skewY: skew,
      transformOrigin: 'center center',
      zIndex: slot.zIndex,
      force3D: true
    });

  cards.forEach((card, i) => placeNow(card, makeSlot(i)));

  const swap = () => {
    if (order.length < 2) return;
    const [front, ...rest] = order;
    const elFront = cards[front];
    const tl = gsap.timeline();
    tlRef = tl;

    const dropOffset = Math.max(container.clientHeight * 0.7, 220);
    const config = {
      ease: 'power1.inOut',
      durDrop: 1.35,
      durMove: 1.25,
      durReturn: 1.35,
      promoteOverlap: 0.65,
      returnDelay: 0.22
    };

    tl.to(elFront, {
      y: `+=${dropOffset}`,
      duration: config.durDrop,
      ease: config.ease
    });

    tl.addLabel('promote', `-=${config.durDrop * config.promoteOverlap}`);

    rest.forEach((idx, i) => {
      const el = cards[idx];
      const slot = makeSlot(i);
      tl.set(el, { zIndex: slot.zIndex }, 'promote');
      tl.to(
        el,
        {
          x: slot.x,
          y: slot.y,
          z: slot.z,
          duration: config.durMove,
          ease: config.ease
        },
        `promote+=${i * 0.12}`
      );
    });

    const backSlot = makeSlot(total - 1);
    tl.addLabel('return', `promote+=${config.durMove * config.returnDelay}`);
    tl.call(() => {
      gsap.set(elFront, { zIndex: backSlot.zIndex });
    }, null, 'return');
    tl.to(
      elFront,
      {
        x: backSlot.x,
        y: backSlot.y,
        z: backSlot.z,
        duration: config.durReturn,
        ease: config.ease
      },
      'return'
    );

    tl.call(() => {
      order.push(order.shift());
    });
  };

  const restartInterval = () => {
    clearInterval(intervalRef);
    intervalRef = window.setInterval(swap, delay);
  };

  swap();
  restartInterval();

  if (pauseOnHover) {
    const pause = () => {
      tlRef?.pause();
      clearInterval(intervalRef);
    };
    const resume = () => {
      tlRef?.play();
      restartInterval();
    };
    container.addEventListener('mouseenter', pause);
    container.addEventListener('mouseleave', resume);
  }
});
