(() => {
  'use strict';

  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const desktop = window.matchMedia('(min-width: 931px)');
  function setMenu(open, restoreFocus = false) {
    mobileNav.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (!open && restoreFocus) menuToggle.focus();
  }
  menuToggle.addEventListener('click', () => setMenu(mobileNav.hidden));
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileNav.hidden) setMenu(false, true);
  });
  const resetMenu = event => { if (event.matches) setMenu(false); };
  if (desktop.addEventListener) desktop.addEventListener('change', resetMenu);
  else desktop.addListener(resetMenu);

  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  const status = document.getElementById('filterStatus');
  filters.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.filter;
    filters.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    cards.forEach(card => { card.hidden = category !== 'all' && !card.dataset.category.split(/\s+/).includes(category); });
    status.textContent = 'Показано работ: ' + cards.filter(card => !card.hidden).length;
  }));

  const modal = document.getElementById('lightbox');
  const photo = document.getElementById('lightboxImg');
  const caption = document.getElementById('lightboxTitle');
  const count = document.getElementById('lightboxCount');
  const prev = modal.querySelector('.lightbox-prev');
  const next = modal.querySelector('.lightbox-next');
  const close = modal.querySelector('.lightbox-close');
  let gallery = [];
  let index = 0;
  let trigger = null;
  let touchStart = null;

  function showPhoto(position) {
    if (!gallery.length) return;
    index = (position + gallery.length) % gallery.length;
    const source = gallery[index].querySelector('img');
    photo.alt = source.alt;
    photo.src = source.currentSrc || source.src;
    caption.textContent = source.alt;
    count.textContent = (index + 1) + ' / ' + gallery.length;
    prev.hidden = next.hidden = gallery.length < 2;
  }
  photo.addEventListener('error', () => { caption.textContent = 'Не удалось загрузить фото'; });
  const allPhotos = [...document.querySelectorAll('button.work-open')];
  allPhotos.forEach(button => button.addEventListener('click', () => {
    gallery = allPhotos.filter(item => !item.closest('[data-category]').hidden);
    trigger = button;
    showPhoto(gallery.indexOf(button));
    modal.showModal();
    document.body.classList.add('dialog-open');
    close.focus();
  }));
  close.addEventListener('click', () => modal.close());
  prev.addEventListener('click', () => showPhoto(index - 1));
  next.addEventListener('click', () => showPhoto(index + 1));
  modal.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    photo.removeAttribute('src');
    touchStart = null;
    if (trigger) trigger.focus();
  });
  modal.addEventListener('click', event => {
    if (event.target === modal || event.target.classList.contains('lightbox-inner') || event.target.tagName === 'FIGURE') modal.close();
  });
  modal.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(index + 1); }
  });
  modal.addEventListener('touchstart', event => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  modal.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) showPhoto(index + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });

  // The actual design cases have their own detail view, independent of production photos.
  const projectDialog = document.getElementById('projectDialog');
  const projectTitle = document.getElementById('projectTitle');
  const projectKind = document.getElementById('projectKind');
  const projectBody = document.getElementById('projectBody');
  const projectClose = projectDialog.querySelector('.project-close');
  let projectTrigger = null;
  document.querySelectorAll('button.case-open').forEach(button => button.addEventListener('click', () => {
    const template = document.getElementById('project-' + button.dataset.project);
    if (!template) return;
    projectTitle.textContent = button.dataset.title;
    projectKind.textContent = button.dataset.kind;
    projectBody.replaceChildren(template.content.cloneNode(true));
    projectTrigger = button;
    projectDialog.showModal();
    projectDialog.scrollTop = 0;
    document.body.classList.add('dialog-open');
    projectClose.focus();
  }));
  // A poster is the only resource loaded until a visitor presses Play.
  // Keep the native controls and stop other clips when the next is played.
  projectBody.addEventListener('click', event => {
    const button = event.target.closest('.video-play[data-video-src]');
    if (!button || !projectBody.contains(button)) return;
    const frame = button.closest('.video-frame');
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.muted = true;
    video.preload = 'none';
    video.poster = button.querySelector('img').src;
    video.setAttribute('aria-label', button.dataset.videoTitle);
    video.addEventListener('play', () => {
      projectBody.querySelectorAll('video').forEach(other => {
        if (other !== video) other.pause();
      });
    });
    video.addEventListener('error', () => {
      if (!frame.isConnected || !frame.contains(video)) return;
      video.pause();
      video.removeAttribute('src');
      video.load();
      frame.replaceChildren(button);
      const note = document.createElement('span');
      note.className = 'video-error';
      note.setAttribute('role', 'status');
      note.textContent = 'Видео не загрузилось. Нажмите Play, чтобы повторить.';
      frame.append(note);
      button.focus();
    }, { once: true });
    projectBody.querySelectorAll('video').forEach(other => other.pause());
    frame.replaceChildren(video);
    video.src = button.dataset.videoSrc;
    video.focus();
    video.play().catch(() => { /* Native Play remains available. */ });
  });
  function releaseProjectVideos() {
    projectBody.querySelectorAll('video').forEach(video => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    });
  }
  projectClose.addEventListener('click', () => projectDialog.close());
  projectDialog.addEventListener('click', event => {
    if (event.target === projectDialog) {
      const bounds = projectDialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) projectDialog.close();
    }
    if (event.target.closest('.project-contact')) {
      projectTrigger = null; // let navigation reach contacts, without scrolling back to the card
      projectDialog.close();
    }
  });
  projectDialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    releaseProjectVideos();
    projectBody.replaceChildren();
    if (projectTrigger) projectTrigger.focus();
  });
})();
