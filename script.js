// Chỉnh lời chúc và chữ ký trực tiếp trong index.html.
// Mosaic 7 cột: [cột, hàng, số cột chiếm, số hàng chiếm].
// 17 ảnh tạo trái tim; 3 ảnh còn lại nằm trong dải kỷ niệm.
const tiles = [
  [2, 1, 1, 1], [3, 1, 1, 1], [5, 1, 2, 2],
  [1, 2, 1, 2], [2, 2, 2, 2], [4, 2, 1, 1], [7, 2, 1, 1],
  [4, 3, 2, 2], [6, 3, 1, 1], [7, 3, 1, 1],
  [2, 4, 1, 1], [3, 4, 1, 1], [6, 4, 1, 1],
  [3, 5, 1, 1], [4, 5, 1, 1], [5, 5, 1, 1],
  [4, 6, 1, 1]
];
const heart = document.querySelector('#heart');
function createPhoto(index, className) {
  const button = document.createElement('button');
  button.className = className;
  button.setAttribute('aria-label', `Xem ảnh kỷ niệm ${index + 1}`);
  const img = document.createElement('img');
  img.src = `${String(index + 1).padStart(2, '0')}.jpg`;
  img.alt = `Khoảnh khắc kỷ niệm ${index + 1}`;
  img.loading = 'lazy';
  img.decoding = 'async';
  button.append(img);
  button.addEventListener('click', () => openPhoto(index));
  return button;
}
tiles.forEach(([column, row, width, height], index) => {
  const button = createPhoto(index, 'photo');
  button.style.cssText = `grid-column:${column} / span ${width};grid-row:${row} / span ${height}`;
  heart.append(button);
});
document.querySelectorAll('[data-memory-index]').forEach(slot => {
  slot.append(createPhoto(Number(slot.dataset.memoryIndex), 'memory-photo'));
});
const lightbox = document.querySelector('#lightbox');
const fullPhoto = document.querySelector('#full-photo');
let activePhoto = 0;
function showPhoto(index) {
  activePhoto = (index + 20) % 20;
  fullPhoto.src = `${String(activePhoto + 1).padStart(2, '0')}.jpg`;
  fullPhoto.alt = `Khoảnh khắc kỷ niệm ${activePhoto + 1}`;
  document.querySelector('#photo-count').textContent = `${String(activePhoto + 1).padStart(2, '0')} / 20`;
  if (lightbox.open) celebrate(lightbox);
}
function openPhoto(index) {
  showPhoto(index);
  lightbox.showModal();
  document.body.style.overflow = 'hidden';
  celebrate(lightbox);
}
lightbox.addEventListener('close', () => {
  document.body.style.overflow = '';
  lightbox.querySelector('.celebration-layer')?.remove();
});
document.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
document.querySelector('.photo-prev').addEventListener('click', () => showPhoto(activePhoto - 1));
document.querySelector('.photo-next').addEventListener('click', () => showPhoto(activePhoto + 1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(activePhoto - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(activePhoto + 1); }
});
const openLetter = document.querySelector('#open-letter');
const letter = document.querySelector('#birthday-letter');
const envelope = document.querySelector('#envelope');
openLetter.addEventListener('click', () => {
  letter.hidden = false;
  envelope.hidden = true;
  envelope.style.display = 'none';
  openLetter.setAttribute('aria-expanded', 'true');
  document.querySelector('#letter-hint').hidden = true;
  document.querySelector('#close-letter').focus({ preventScroll: true });
  letter.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
  celebrate();
});
document.querySelector('#close-letter').addEventListener('click', () => {
  letter.hidden = true;
  envelope.hidden = false;
  envelope.style.display = '';
  openLetter.setAttribute('aria-expanded', 'false');
  document.querySelector('#letter-hint').hidden = false;
  openLetter.focus({ preventScroll: true });
});
function celebrate(host = document.body) {
  document.querySelectorAll('.celebration-layer').forEach(layer => layer.remove());
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Đặt hiệu ứng trong dialog để trái tim nằm trên ảnh ở lớp modal của Safari.
  const layer = document.createElement('div');
  layer.className = 'celebration-layer';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement('span');
    piece.className = 'floating-heart';
    piece.style.cssText = `--left:${Math.random() * 100}%;--color:${['#b52a43','#e69aaa','#f8dce3'][i % 3]};--size:${12 + Math.random() * 16}px;--duration:${2.4 + Math.random() * 1.2}s;--delay:${Math.random() * .4}s;--drift:${Math.random() * 160 - 80}px;--tilt:${Math.random() * 60 - 30}deg`;
    piece.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" focusable="false"><path d="M12 21s-9-5.5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.5-9 12-9 12Z"/></svg>';
    layer.append(piece);
  }
  host.append(layer);
  setTimeout(() => layer.remove(), 4200);
}

const audio = document.querySelector('#birthday-audio');
const player = document.querySelector('#record-player');
const musicToggle = document.querySelector('#music-toggle');
const musicSeek = document.querySelector('#music-seek');
const musicStatus = document.querySelector('#music-status');
function formatTime(seconds) {
  const time = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
}
function updateTimeline() {
  document.querySelector('#music-current').textContent = formatTime(audio.currentTime);
  document.querySelector('#music-duration').textContent = formatTime(audio.duration);
  musicSeek.disabled = !Number.isFinite(audio.duration) || audio.duration <= 0;
  musicSeek.value = musicSeek.disabled ? 0 : audio.currentTime / audio.duration * 100;
  musicSeek.setAttribute('aria-valuetext', `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`);
}
async function playMusic() {
  try { await audio.play(); }
  catch { musicStatus.textContent = 'Chưa phát được nhạc. Cậu chạm nút phát để thử lại nhé.'; }
}
musicToggle.addEventListener('click', () => {
  if (audio.paused) playMusic(); else audio.pause();
});
audio.addEventListener('play', () => {
  player.classList.add('is-playing');
  musicToggle.setAttribute('aria-label', 'Tạm dừng nhạc');
  musicStatus.textContent = 'Đang phát một lời chúc dành riêng cho cậu.';
});
audio.addEventListener('pause', () => {
  player.classList.remove('is-playing');
  musicToggle.setAttribute('aria-label', 'Phát nhạc sinh nhật');
  musicStatus.textContent = audio.ended ? 'Một giai điệu nhỏ, thật nhiều yêu thương.' : 'Nhạc đang tạm dừng.';
});
audio.addEventListener('ended', () => {
  player.classList.remove('is-playing');
  musicToggle.setAttribute('aria-label', 'Phát nhạc sinh nhật');
  musicStatus.textContent = 'Một giai điệu nhỏ, thật nhiều yêu thương.';
});
audio.addEventListener('error', () => {
  player.classList.remove('is-playing');
  musicStatus.textContent = 'Chưa tải được nhạc. Cậu tải lại trang rồi thử nhé.';
});
audio.addEventListener('loadedmetadata', updateTimeline);
audio.addEventListener('timeupdate', updateTimeline);
musicSeek.addEventListener('input', () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = Number(musicSeek.value) / 100 * audio.duration;
});
document.querySelector('#music-restart').addEventListener('click', () => {
  audio.currentTime = 0;
  playMusic();
});
document.querySelector('#music-repeat').addEventListener('click', event => {
  audio.loop = !audio.loop;
  event.currentTarget.setAttribute('aria-pressed', String(audio.loop));
  musicStatus.textContent = audio.loop ? 'Đã bật lặp lại bài hát.' : 'Đã tắt lặp lại bài hát.';
});
updateTimeline();
