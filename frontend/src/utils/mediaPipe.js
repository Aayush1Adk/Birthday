import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

let faceLandmarker = null;

export async function initFaceLandmarker() {
  const vision = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
  );

  faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
      delegate: 'GPU',
    },
    runningMode: 'VIDEO',
    numFaces: 1,
    outputFaceBlendshapes: false,
  });

  return faceLandmarker;
}

export function detectFace(video, timestampMs) {
  if (!faceLandmarker) return null;
  return faceLandmarker.detectForVideo(video, timestampMs);
}

export function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/** MAR = dist(13,14) / dist(61,291) */
export function getMouthAspectRatio(landmarks) {
  const upper = landmarks[13];
  const lower = landmarks[14];
  const left = landmarks[61];
  const right = landmarks[291];

  const vertical = distance(upper, lower);
  const horizontal = distance(left, right) || 0.0001;
  return vertical / horizontal;
}

/** Landmark #10 = forehead top for hat anchor */
export function getHatTransform(landmarks, canvasWidth, canvasHeight, video) {
  const { width: displayW, height: displayH, offsetX, offsetY } =
    getVideoDisplayRect(video, canvasWidth, canvasHeight);

  const forehead = landmarks[10];
  const leftTemple = landmarks[234];
  const rightTemple = landmarks[454];

  const cx = offsetX + forehead.x * displayW;
  const cy = offsetY + forehead.y * displayH;

  const faceWidthPixels = distance(leftTemple, rightTemple) * displayW;
  const scale = faceWidthPixels * 1.4;

  const angle = Math.atan2(
    rightTemple.y - leftTemple.y,
    rightTemple.x - leftTemple.x
  );

  return { x: cx, y: cy - scale * 0.15, scale, angle };
}

// Add this function after the existing exports
export function getVideoDisplayRect(video, canvasWidth, canvasHeight) {
  const videoAspect = video.videoWidth / video.videoHeight;
  const frameAspect = canvasWidth / canvasHeight;
  let width, height;
  if (videoAspect > frameAspect) {
    width = canvasWidth;
    height = width / videoAspect;
  } else {
    height = canvasHeight;
    width = height * videoAspect;
  }
  const offsetX = (canvasWidth - width) / 2;
  const offsetY = (canvasHeight - height) / 2;
  return { width, height, offsetX, offsetY };
}