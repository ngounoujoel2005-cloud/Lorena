const placeholder = "url('/assets/aistudio/lorena-logo-placeholder.svg')";

function enhanceImage(image: HTMLImageElement) {
  if (image.dataset.lorenaEnhanced === 'true') return;
  image.dataset.lorenaEnhanced = 'true';
  image.style.backgroundImage = placeholder;
  image.style.backgroundSize = 'contain';
  image.style.backgroundPosition = 'center';
  image.style.backgroundRepeat = 'no-repeat';

  const reveal = () => {
    image.style.backgroundImage = 'none';
  };
  const keepPlaceholder = () => {
    image.style.opacity = '0';
  };
  if (image.complete) {
    if (image.naturalWidth > 0) reveal();
    else keepPlaceholder();
  } else {
    image.addEventListener('load', () => {
      image.style.opacity = '1';
      reveal();
    }, { once: true });
    image.addEventListener('error', keepPlaceholder, { once: true });
  }
}

export function installLorenaImageLoader() {
  const enhanceAll = () => document.querySelectorAll<HTMLImageElement>('img').forEach(enhanceImage);
  enhanceAll();

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node instanceof HTMLImageElement) enhanceImage(node);
        node.querySelectorAll<HTMLImageElement>('img').forEach(enhanceImage);
      });
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}
