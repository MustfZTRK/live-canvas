// Audio Recorder for Voice Notes
export interface AudioRecording {
    id: string;
    blob: Blob;
    url: string;
    duration: number;
    timestamp: string;
    transcription?: string;
}

export class AudioRecorder {
    private mediaRecorder: MediaRecorder | null = null;
    private audioChunks: Blob[] = [];
    private stream: MediaStream | null = null;
    private startTime: number = 0;
    private isRecording: boolean = false;
    private onRecordingComplete?: (recording: AudioRecording) => void;

    constructor(onRecordingComplete?: (recording: AudioRecording) => void) {
        this.onRecordingComplete = onRecordingComplete;
    }

    async start(): Promise<void> {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.mediaRecorder = new MediaRecorder(this.stream);
            this.audioChunks = [];
            this.startTime = Date.now();

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = () => {
                this.handleRecordingComplete();
            };

            this.mediaRecorder.start();
            this.isRecording = true;
        } catch (error) {
            console.error('Mikrofon erişimi reddedildi:', error);
            throw new Error('Mikrofon erişimi için izin gerekli');
        }
    }

    stop(): void {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;
            
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
                this.stream = null;
            }
        }
    }

    private handleRecordingComplete(): void {
        const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const duration = (Date.now() - this.startTime) / 1000;

        const recording: AudioRecording = {
            id: crypto.randomUUID(),
            blob,
            url,
            duration,
            timestamp: new Date().toISOString()
        };

        if (this.onRecordingComplete) {
            this.onRecordingComplete(recording);
        }
    }

    getIsRecording(): boolean {
        return this.isRecording;
    }

    cancel(): void {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;
            this.audioChunks = [];
            
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
                this.stream = null;
            }
        }
    }

    static formatDuration(seconds: number): string {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    static async checkPermission(): Promise<boolean> {
        try {
            const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
            return result.state === 'granted';
        } catch {
            return false;
        }
    }
}

// Audio Player Component
export class AudioPlayer {
    private audio: HTMLAudioElement;
    private container: HTMLElement;
    private isPlaying: boolean = false;

    constructor(url: string, duration: number) {
        this.audio = new Audio(url);
        this.container = this.createPlayer(duration);
        this.attachEvents();
    }

    private createPlayer(duration: number): HTMLElement {
        const player = document.createElement('div');
        player.className = 'audio-player';
        player.innerHTML = `
            <button class="play-pause-btn">▶️</button>
            <div class="audio-progress">
                <div class="audio-progress-bar"></div>
            </div>
            <span class="audio-time">0:00 / ${AudioRecorder.formatDuration(duration)}</span>
            <button class="download-audio-btn" title="İndir">⬇️</button>
        `;
        return player;
    }

    private attachEvents(): void {
        const playBtn = this.container.querySelector('.play-pause-btn');
        const progressBar = this.container.querySelector('.audio-progress-bar') as HTMLElement;
        const timeDisplay = this.container.querySelector('.audio-time');
        const downloadBtn = this.container.querySelector('.download-audio-btn');

        playBtn?.addEventListener('click', () => {
            if (this.isPlaying) {
                this.audio.pause();
                playBtn.textContent = '▶️';
            } else {
                this.audio.play();
                playBtn.textContent = '⏸️';
            }
            this.isPlaying = !this.isPlaying;
        });

        this.audio.addEventListener('timeupdate', () => {
            const progress = (this.audio.currentTime / this.audio.duration) * 100;
            if (progressBar) progressBar.style.width = `${progress}%`;
            
            if (timeDisplay) {
                const current = AudioRecorder.formatDuration(this.audio.currentTime);
                const total = AudioRecorder.formatDuration(this.audio.duration);
                timeDisplay.textContent = `${current} / ${total}`;
            }
        });

        this.audio.addEventListener('ended', () => {
            this.isPlaying = false;
            if (playBtn) playBtn.textContent = '▶️';
        });

        downloadBtn?.addEventListener('click', () => {
            const link = document.createElement('a');
            link.href = this.audio.src;
            link.download = `recording-${Date.now()}.webm`;
            link.click();
        });
    }

    getElement(): HTMLElement {
        return this.container;
    }

    destroy(): void {
        this.audio.pause();
        this.audio.src = '';
        this.container.remove();
    }
}
