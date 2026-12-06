const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let observer: IntersectionObserver | undefined;
const mediaListeners: Array<{
  query: MediaQueryList;
  listener: (event: MediaQueryListEvent) => void;
}> = [];

const loadVideo = (video: HTMLVideoElement) => {
  let hasMatchingSource = false;

  if (video.dataset.deferredSrc) {
    video.src = video.dataset.deferredSrc;
    hasMatchingSource = true;
  }

  video.querySelectorAll<HTMLSourceElement>('source[data-deferred-src]').forEach((source) => {
    const media = source.dataset.deferredMedia;
    if (media && !window.matchMedia(media).matches) return;

    const sourceUrl = source.dataset.deferredSrc;
    if (!sourceUrl) return;

    source.src = sourceUrl;
    if (media) source.media = media;
    hasMatchingSource = true;
  });

  if (!hasMatchingSource) return;

  video.dataset.deferredLoaded = 'true';
  video.load();
};

const hasMatchingSource = (video: HTMLVideoElement) =>
  Boolean(video.dataset.deferredSrc) ||
  [...video.querySelectorAll<HTMLSourceElement>('source[data-deferred-src]')].some((source) => {
    const media = source.dataset.deferredMedia;
    return !media || window.matchMedia(media).matches;
  });

const loadAfterPoster = (video: HTMLVideoElement) => {
  if (
    video.dataset.deferredLoaded === 'true' ||
    video.dataset.deferredScheduled === 'true' ||
    !hasMatchingSource(video)
  ) {
    return;
  }

  video.dataset.deferredScheduled = 'true';
  const load = () => {
    if (video.isConnected) loadVideo(video);
  };

  if (!video.poster) {
    load();
    return;
  }

  const poster = new Image();
  poster.src = video.poster;
  poster.decode().then(
    load,
    (error: unknown) => {
      console.error(`Unable to load background video poster: ${video.poster}`, error);
      load();
    },
  );
};

const stopObserving = () => {
  observer?.disconnect();
  observer = undefined;
  mediaListeners.forEach(({ query, listener }) => query.removeEventListener('change', listener));
  mediaListeners.length = 0;
};

const observeDeferredVideos = () => {
  stopObserving();
  if (reducedMotion.matches) return;

  const videos = document.querySelectorAll<HTMLVideoElement>('video[data-defer-video]');
  if (!videos.length) return;

  const attachMediaListeners = (video: HTMLVideoElement) => {
    video.querySelectorAll<HTMLSourceElement>('source[data-deferred-media]').forEach((source) => {
      const media = source.dataset.deferredMedia;
      if (!media) return;

      const query = window.matchMedia(media);
      const listener = (event: MediaQueryListEvent) => {
        if (
          event.matches &&
          video.dataset.deferredVisible === 'true' &&
          video.dataset.deferredLoaded !== 'true'
        ) {
          loadVideo(video);
        }
      };

      query.addEventListener('change', listener);
      mediaListeners.push({ query, listener });
    });
  };

  if (!('IntersectionObserver' in window)) {
    videos.forEach(loadAfterPoster);
    return;
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const video = entry.target as HTMLVideoElement;
        video.dataset.deferredVisible = 'true';
        loadAfterPoster(video);
        observer?.unobserve(video);
      });
    },
    { rootMargin: '250px 0px' },
  );

  videos.forEach((video) => {
    if (video.dataset.deferredLoaded === 'true') return;
    attachMediaListeners(video);
    observer?.observe(video);
  });
};

document.addEventListener('astro:before-swap', stopObserving);
document.addEventListener('astro:page-load', observeDeferredVideos);
observeDeferredVideos();
