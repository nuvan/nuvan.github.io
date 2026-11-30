// Recalculate feature-image crops when the image loads or its box changes size.
document.addEventListener('DOMContentLoaded', function() {
  const featureImages = document.querySelectorAll('.feature-image');
  if (!featureImages.length) return;

  function positionImage(img) {
    if (!img.naturalWidth || !img.naturalHeight || !img.offsetWidth || !img.offsetHeight) return;

    // Preserve the homepage hero treatment used by legacy feature-image markup.
    if (img.classList.contains('home-hero')) {
      img.style.objectFit = 'cover';
      img.style.objectPosition = 'center 30%';
      img.style.transform = 'scale(0.9)';
      return;
    }

    const aspectRatio = img.naturalWidth / img.naturalHeight;
    const containerAspectRatio = img.offsetWidth / img.offsetHeight;

    if (aspectRatio > containerAspectRatio * 1.5) {
      img.style.objectPosition = 'center center';
    } else if (aspectRatio < containerAspectRatio * 0.7) {
      img.style.objectPosition = 'center 30%';
    } else {
      img.style.objectPosition = 'center 40%';
    }
  }

  // Object positioning does not change box dimensions, so these writes cannot
  // trigger another size notification. One observer handles all feature images.
  const observer = new ResizeObserver(function(entries) {
    entries.forEach(function(entry) { positionImage(entry.target); });
  });

  featureImages.forEach(function(img) {
    img.addEventListener('load', function() { positionImage(img); });
    observer.observe(img);
    if (img.complete) positionImage(img);
  });
});
