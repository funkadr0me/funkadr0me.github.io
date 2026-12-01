// Short muted clips in a case study (`<figure class="clip"><video …></video></figure>` in the Markdown).
// They stand in for GIFs: a loop plays only while it is on screen and the tab is showing, and only with
// motion on (the `motion` class on <html>). Every clip gets a 44px button to pause it or play it, so a loop
// that runs past five seconds can be stopped (WCAG 2.2.2), and a visitor with reduced motion can still
// choose to play one. Without JavaScript the clip shows its poster, a still with the subtitle.

const PAUSE = 'Pause clip';
const PLAY = 'Play clip';

export function initClips() {
  const motion = document.documentElement.classList.contains('motion');

  document.querySelectorAll<HTMLVideoElement>('figure.clip video').forEach((video) => {
    // A visitor's choice wins over the defaults: held stays held, and a chosen play keeps playing on screen.
    let held = !motion;
    let seen = false;

    video.muted = true; // autoplay needs it, whatever the markup says
    video.loop = true;
    video.playsInline = true;
    video.removeAttribute('controls');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'clip-toggle';
    button.innerHTML =
      '<svg class="icon-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" /><rect x="9.5" y="2" width="3.5" height="12" /></svg>' +
      '<svg class="icon-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" /></svg>';
    video.after(button);

    const update = () => {
      const name = held ? PLAY : PAUSE;
      button.setAttribute('aria-label', name);
      button.title = name;
      button.toggleAttribute('data-held', held);
      if (!held && seen && !document.hidden) {
        video.play().catch(() => {
          // Autoplay refused (a browser setting): show the play button instead of a dead pause.
          held = true;
          update();
        });
      } else {
        video.pause();
      }
    };

    button.addEventListener('click', () => {
      held = !held;
      update();
    });
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      update();
    }, { threshold: 0.25 }).observe(video);
    document.addEventListener('visibilitychange', update);
    update();
  });
}
