// Webcam activity detection: MediaPipe FaceLandmarker + HandLandmarker (CDN).
// Strict mode (brushing) = a hand near the mouth + repetitive hand motion.
// Loose mode (chores) = any hand in frame + repetitive motion, no face needed —
// for scrubbing counters/dishes farther from the camera. Both are deliberately
// generous; the goal is stopping cheating, not lab-grade tracking.
const Detection = (() => {
  const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const FACE_MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  const HAND_MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

  let faceLandmarker = null;
  let handLandmarker = null;
  let stream = null;
  let video = null;
  let overlay = null;
  let running = false;
  let loose = false;             // chore mode: motion anywhere in frame counts
  let lastDetectTime = 0;

  // rolling detection state
  let lastMouth = null;          // {x, y, faceW, t}
  let handTrail = [];            // [{x, y, t}] centroid of the tracked hand
  let lastNearTime = 0;
  let lastMotionTime = 0;

  const NEAR_FACTOR = 1.25;      // hand counts as "near mouth" within faceWidth * this
  const MOUTH_MEMORY_MS = 2500;  // keep using last mouth position this long after face lost
  const MOTION_WINDOW_MS = 900;
  const MOTION_MIN_PATH = 0.35;  // path length within window, in normalization units
  const LOOSE_NORM = 0.17;       // loose mode: normalize motion by ~a face-width of frame
  // brief tracking dropouts don't break the state (chores get extra slack)
  const near_memory = () => loose ? 1800 : 900;
  const motion_memory = () => loose ? 2200 : 1200;

  async function loadModels(statusCb) {
    if (faceLandmarker && handLandmarker) return;
    statusCb('Loading brush-vision models...');
    const vision = await import(`${CDN}/vision_bundle.mjs`);
    const files = await vision.FilesetResolver.forVisionTasks(`${CDN}/wasm`);
    [faceLandmarker, handLandmarker] = await Promise.all([
      vision.FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'GPU' },
        runningMode: 'VIDEO', numFaces: 1,
      }),
      vision.HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: HAND_MODEL, delegate: 'GPU' },
        runningMode: 'VIDEO', numHands: 2,
      }),
    ]);
  }

  // Resolves 'camera' when the video is streaming, throws on denial/failure.
  async function init(videoEl, overlayEl, statusCb, opts = {}) {
    video = videoEl;
    overlay = overlayEl;
    loose = !!opts.loose;
    statusCb('Asking for camera...');
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      audio: false,
    });
    video.srcObject = stream;
    await new Promise((res) => { video.onloadedmetadata = res; });
    await video.play();
    await loadModels(statusCb);
    overlay.width = video.videoWidth;
    overlay.height = video.videoHeight;
    return 'camera';
  }

  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function centroid(hand, now) {
    let cx = 0, cy = 0;
    for (const p of hand) { cx += p.x; cy += p.y; }
    return { x: cx / hand.length, y: cy / hand.length, t: now };
  }

  // One detection step. Returns { brushing, handNear, faceSeen, motion }.
  function detect(now) {
    const ts = performance.now();
    let faceSeen = false;

    if (!loose) {
      try {
        const faceRes = faceLandmarker.detectForVideo(video, ts);
        if (faceRes.faceLandmarks && faceRes.faceLandmarks.length) {
          const lm = faceRes.faceLandmarks[0];
          const upperLip = lm[13], lowerLip = lm[14];
          const cheekL = lm[234], cheekR = lm[454];
          lastMouth = {
            x: (upperLip.x + lowerLip.x) / 2,
            y: (upperLip.y + lowerLip.y) / 2,
            faceW: Math.max(0.05, dist(cheekL, cheekR)),
            t: now,
          };
          faceSeen = true;
        }
      } catch (e) { /* skip frame */ }
    }

    const mouth = (lastMouth && now - lastMouth.t < MOUTH_MEMORY_MS) ? lastMouth : null;

    let handNearNow = false;
    let trackedHand = null;
    try {
      const handRes = handLandmarker.detectForVideo(video, ts + 1);
      const hands = handRes.landmarks || [];
      if (loose) {
        // any hand counts; track the one closest to the previous trail point
        if (hands.length) {
          handNearNow = true;
          const prev = handTrail[handTrail.length - 1];
          let best = hands[0];
          if (prev && hands.length > 1) {
            best = hands.reduce((a, b) =>
              dist(centroid(a, now), prev) <= dist(centroid(b, now), prev) ? a : b);
          }
          trackedHand = centroid(best, now);
        }
      } else if (mouth) {
        for (const hand of hands) {
          // wrist + a few fingertips — brushing grips vary a lot
          const probes = [hand[0], hand[4], hand[8], hand[12], hand[5], hand[9]];
          const minD = Math.min(...probes.map(p => dist(p, mouth)));
          if (minD < mouth.faceW * NEAR_FACTOR) {
            handNearNow = true;
            trackedHand = centroid(hand, now);
            break;
          }
        }
      }
    } catch (e) { /* skip frame */ }

    if (handNearNow) {
      lastNearTime = now;
      handTrail.push(trackedHand);
    }
    handTrail = handTrail.filter(p => now - p.t < MOTION_WINDOW_MS);

    // repetitive motion = enough path length traced within the window
    let motionNow = false;
    const norm = loose ? LOOSE_NORM : (mouth && mouth.faceW);
    if (norm && handTrail.length >= 4) {
      let path = 0;
      for (let i = 1; i < handTrail.length; i++) path += dist(handTrail[i], handTrail[i - 1]);
      motionNow = (path / norm) > MOTION_MIN_PATH;
    }
    if (motionNow) lastMotionTime = now;

    const handNear = now - lastNearTime < near_memory();
    const motion = now - lastMotionTime < motion_memory();
    return {
      brushing: handNear && motion,
      handNear, faceSeen, motion, mouth,
      hand: handTrail[handTrail.length - 1] || null,
    };
  }

  // Draw a friendly indicator on the camera overlay.
  function drawOverlay(res) {
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    if (loose) {
      if (res.hand) {
        ctx.strokeStyle = res.brushing ? 'rgba(93,240,134,0.9)' : 'rgba(255,204,51,0.7)';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(res.hand.x * overlay.width, res.hand.y * overlay.height, overlay.width * 0.14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      return;
    }
    if (res.mouth) {
      const x = res.mouth.x * overlay.width;
      const y = res.mouth.y * overlay.height;
      const r = res.mouth.faceW * overlay.width * NEAR_FACTOR;
      ctx.strokeStyle = res.brushing ? 'rgba(93,240,134,0.9)' : 'rgba(255,204,51,0.7)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Main loop at ~15fps; calls cb(result) each step.
  function start(cb) {
    running = true;
    const loop = () => {
      if (!running) return;
      const now = performance.now();
      if (now - lastDetectTime > 66 && video.readyState >= 2) {
        lastDetectTime = now;
        const res = detect(now);
        drawOverlay(res);
        cb(res);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    handTrail = [];
    lastMouth = null;
    lastNearTime = 0;
    lastMotionTime = 0;
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    if (video) video.srcObject = null;
  }

  return { init, start, stop };
})();
