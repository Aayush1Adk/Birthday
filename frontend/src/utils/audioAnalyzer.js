export class AudioAnalyzer {
  constructor(threshold = 0.08) {
    this.threshold = threshold;
    this.audioContext = null;
    this.analyser = null;
    this.data = null;
  }

  async init(stream) {
    this.audioContext = new AudioContext();
     await this.audioContext.resume();
    const source = this.audioContext.createMediaStreamSource(stream);
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    source.connect(this.analyser);
    this.data = new Float32Array(this.analyser.fftSize);
  }

  getRMS() {
    if (!this.analyser) return 0;
    this.analyser.getFloatTimeDomainData(this.data);

    let sum = 0;
    for (let i = 0; i < this.data.length; i++) {
      sum += this.data[i] * this.data[i];
    }
    return Math.sqrt(sum / this.data.length);
  }

  isBlowing() {
    return this.getRMS() > this.threshold;
  }
}