// Project card videos: show a light poster first, load the video only when someone presses play.
(function () {
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[data-video]');
    if (!link) return;
    e.preventDefault();
    var img = link.querySelector('img');
    var video = document.createElement('video');
    video.src = link.getAttribute('data-video');
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.width = 1280;
    video.height = 720;
    if (img) video.poster = img.currentSrc || img.src;
    video.setAttribute('aria-label', link.getAttribute('aria-label').replace(/^Play the /, ''));
    link.replaceWith(video);
    video.focus();
  });
})();
