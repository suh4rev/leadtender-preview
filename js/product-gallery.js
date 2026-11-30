/* Product photos: photographer's size-specific fronts, then reverse side. */
(function () {
  'use strict';

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function getPhotos(product) {
    if (product.gallery && product.gallery.length) return product.gallery;
    return product.image ? [{ src: product.image, label: 'Общий вид' }] : [];
  }

  function render(product, fallbackIcon) {
    var photos = getPhotos(product);
    if (!photos.length) {
      return '<div class="product-image">' + fallbackIcon + '</div>';
    }

    var first = photos[0];
    var thumbnails = photos.map(function (photo, index) {
      return '<button type="button" class="product-gallery-thumb" data-photo-index="' + index + '"' +
        ' aria-pressed="' + (index === 0 ? 'true' : 'false') + '" aria-controls="product-gallery-image"' +
        ' aria-label="Показать: ' + escapeHTML(photo.label) + '">' +
        '<img src="' + escapeHTML(photo.thumbnail || photo.src) + '" alt="" width="88" height="64" loading="lazy" decoding="async">' +
        '<span>' + escapeHTML(photo.label) + '</span>' +
        '</button>';
    }).join('');

    return '<div class="product-gallery" data-product-gallery>' +
      '<figure class="product-gallery-figure">' +
        '<div class="product-image">' +
          '<img id="product-gallery-image" class="product-gallery-main" src="' + escapeHTML(first.src) + '"' +
          ' alt="' + escapeHTML(product.name + ' — ' + first.label) + '" decoding="async" fetchpriority="high">' +
        '</div>' +
        '<figcaption class="product-gallery-meta" aria-live="polite" aria-atomic="true">' +
          '<span class="product-gallery-caption">' + escapeHTML(first.label) + '</span>' +
          '<span class="product-gallery-counter">1 / ' + photos.length + '</span>' +
        '</figcaption>' +
      '</figure>' +
      (photos.length > 1 ? '<div class="product-gallery-thumbs" role="group" aria-label="Фотографии товара">' + thumbnails + '</div>' : '') +
    '</div>';
  }

  function mount(container, product) {
    var gallery = container.querySelector('[data-product-gallery]');
    if (!gallery) return;
    var photos = getPhotos(product);
    var buttons = Array.from(gallery.querySelectorAll('.product-gallery-thumb'));
    var image = gallery.querySelector('.product-gallery-main');
    var caption = gallery.querySelector('.product-gallery-caption');
    var counter = gallery.querySelector('.product-gallery-counter');

    function selectPhoto(index) {
      var photo = photos[index];
      image.src = photo.src;
      image.alt = product.name + ' — ' + photo.label;
      caption.textContent = photo.label;
      counter.textContent = (index + 1) + ' / ' + photos.length;
      buttons.forEach(function (button, buttonIndex) {
        button.setAttribute('aria-pressed', String(buttonIndex === index));
      });
    }

    gallery.addEventListener('click', function (event) {
      var button = event.target.closest('[data-photo-index]');
      if (button && gallery.contains(button)) selectPhoto(Number(button.dataset.photoIndex));
    });

    gallery.addEventListener('keydown', function (event) {
      var button = event.target.closest('[data-photo-index]');
      if (!button) return;
      var index = Number(button.dataset.photoIndex);
      if (event.key === 'ArrowLeft') index = (index - 1 + photos.length) % photos.length;
      else if (event.key === 'ArrowRight') index = (index + 1) % photos.length;
      else if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = photos.length - 1;
      else return;
      event.preventDefault();
      selectPhoto(index);
      buttons[index].focus();
    });
  }

  window.ProductGallery = { render: render, mount: mount };
})();
