// 세 캠 공통: 3·2·1 카운트다운, 홈 화면 안에서 카메라 한 번만 허용 (HysteriCam)
(() => {
  const embed = /[?&]embed/.test(location.search);
  if (embed) document.documentElement.classList.add('embed');
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // 홈 화면 안에서는 홈이 켠 카메라 영상을 받아 쓴다 → 채널 바꿀 때 다시 허용 안 해도 됨
  let feed = null, ready = null, fail = null;
  if (embed && window.parent !== window) {
    navigator.mediaDevices.getUserMedia = () => new Promise((res, rej) => {
      ready = res; fail = rej;
      parent.postMessage('hc-needcam', '*');
    });
  }
  addEventListener('message', e => {
    const d = e.data;
    if (d === 'snap') { const b = document.getElementById('snapBtn'); if (b && !b.disabled) b.click(); return; }
    if (d === 'hc-space') { if (window.__hcSpace) window.__hcSpace(); return; }
    if (d === 'hc-autostart') { const b = document.getElementById('camBtn') || document.getElementById('go'); if (b && !b.disabled) b.click(); return; }
    if (d && d.hcErr && fail) { fail(new Error(d.hcErr)); fail = ready = null; return; }
    if (d && d.hcFrame) {
      const bm = d.hcFrame;
      if (!feed) { feed = document.createElement('canvas'); feed.width = bm.width; feed.height = bm.height; feed.g = feed.getContext('2d'); }
      feed.g.drawImage(bm, 0, 0, feed.width, feed.height); bm.close && bm.close();
      if (ready) { ready(feed.captureStream(30)); ready = fail = null; }
    }
  });

  // SNAP 누르면 3·2·1 먼저
  let counting = false, passed = false;
  addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('snapBtn'), stage = document.querySelector('.stage');
    if (!btn || !stage) return;
    const cd = document.createElement('div'); cd.className = 'hc-cd'; stage.appendChild(cd);
    btn.addEventListener('click', async e => {
      if (passed) { passed = false; return; }
      e.stopImmediatePropagation(); e.preventDefault();
      if (counting) return; counting = true;
      for (const n of [3, 2, 1]) { cd.textContent = n; cd.classList.remove('go'); void cd.offsetWidth; cd.classList.add('go'); await sleep(700); }
      counting = false; passed = true; btn.click();
    }, true);
  });
})();
