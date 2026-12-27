import type {
  FaceLandmarker,
  FaceLandmarkerResult,
} from '@mediapipe/tasks-vision';

export type DetectorRunningMode = 'IMAGE' | 'VIDEO';

const MEDIAPIPE_WASM_BASE = '/mediapipe/wasm';
const MEDIAPIPE_MODEL_PATH = '/mediapipe/face_landmarker.task';

export class FaceLandmarkDetector {
  private landmarker: FaceLandmarker | null = null;
  private mode: DetectorRunningMode | null = null;
  private initPromise: Promise<FaceLandmarker> | null = null;
  private lastVideoTimestampMs = -1;

  async ensureInitialized(mode: DetectorRunningMode): Promise<FaceLandmarker> {
    if (this.landmarker && this.mode === mode) {
      return this.landmarker;
    }

    if (this.landmarker && this.mode !== mode) {
      await this.landmarker.setOptions({ runningMode: mode });
      this.mode = mode;
      return this.landmarker;
    }

    if (!this.initPromise) {
      this.initPromise = this.createInstance(mode);
    }

    const instance = await this.initPromise;
    if (this.mode !== mode) {
      await instance.setOptions({ runningMode: mode });
      this.mode = mode;
    }
    return instance;
  }

  private async createInstance(
    mode: DetectorRunningMode
  ): Promise<FaceLandmarker> {
    const { FaceLandmarker, FilesetResolver } = await import(
      '@mediapipe/tasks-vision'
    );

    const filesetResolver = await FilesetResolver.forVisionTasks(
      MEDIAPIPE_WASM_BASE
    );

    const createWithDelegate = (delegate: 'GPU' | 'CPU') =>
      FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath: MEDIAPIPE_MODEL_PATH,
          delegate,
        },
        runningMode: mode,
        numFaces: 2,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      });

    let landmarker: FaceLandmarker;
    try {
      landmarker = await createWithDelegate('GPU');
    } catch {
      landmarker = await createWithDelegate('CPU');
    }

    this.landmarker = landmarker;
    this.mode = mode;
    return landmarker;
  }

  async detectImage(
    source: HTMLImageElement | HTMLCanvasElement
  ): Promise<FaceLandmarkerResult> {
    const landmarker = await this.ensureInitialized('IMAGE');
    return landmarker.detect(source);
  }

  async detectVideoFrame(
    video: HTMLVideoElement,
    timestampMs: number
  ): Promise<FaceLandmarkerResult> {
    const landmarker = await this.ensureInitialized('VIDEO');
    const safeTimestamp = Math.max(
      this.lastVideoTimestampMs + 1,
      Math.round(timestampMs)
    );
    this.lastVideoTimestampMs = safeTimestamp;
    return landmarker.detectForVideo(video, safeTimestamp);
  }

  dispose() {
    this.initPromise = null;
    this.mode = null;
    this.lastVideoTimestampMs = -1;
    if (this.landmarker) {
      try {
        this.landmarker.close();
      } catch {
        // ignore double close
      }
      this.landmarker = null;
    }
  }
}
