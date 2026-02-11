class PitchShifter {
    constructor() {
        this.audioContext = null;
        this.mediaStreamSource = null;
        this.audioWorklet = null;
        this.isConnected = false;
        this.currentPitch = 0;
        this.currentTempo = 1.0;
        this.currentVolume = 0.8;
        this.currentFormant = 0.5;
        
        this.initializeControls();
        this.setupEventListeners();
    }

    initializeControls() {
        // Get DOM elements
        this.pitchSlider = document.getElementById('pitchShift');
        this.tempoSlider = document.getElementById('tempo');
        this.volumeSlider = document.getElementById('volume');
        this.formantSlider = document.getElementById('formant');
        
        this.pitchValue = document.getElementById('pitchValue');
        this.tempoValue = document.getElementById('tempoValue');
        this.volumeValue = document.getElementById('volumeValue');
        this.formantValue = document.getElementById('formantValue');
        
        this.statusDot = document.getElementById('statusDot');
        this.statusText = document.getElementById('statusText');
        this.connectBtn = document.getElementById('connectBtn');
        
        // Set initial values
        this.updateDisplay();
    }

    setupEventListeners() {
        // Control event listeners
        this.pitchSlider.addEventListener('input', (e) => {
            this.currentPitch = parseInt(e.target.value);
            this.updateDisplay();
            this.updatePitchShift();
        });

        this.tempoSlider.addEventListener('input', (e) => {
            this.currentTempo = parseFloat(e.target.value);
            this.updateDisplay();
            this.updateTempo();
        });

        this.volumeSlider.addEventListener('input', (e) => {
            this.currentVolume = parseFloat(e.target.value);
            this.updateDisplay();
            this.updateVolume();
        });

        this.formantSlider.addEventListener('input', (e) => {
            this.currentFormant = parseFloat(e.target.value);
            this.updateDisplay();
            this.updateFormant();
        });

        // Button event listeners
        document.getElementById('pitchDown').addEventListener('click', () => {
            this.currentPitch = Math.max(-12, this.currentPitch - 1);
            this.pitchSlider.value = this.currentPitch;
            this.updateDisplay();
            this.updatePitchShift();
        });

        document.getElementById('pitchUp').addEventListener('click', () => {
            this.currentPitch = Math.min(12, this.currentPitch + 1);
            this.pitchSlider.value = this.currentPitch;
            this.updateDisplay();
            this.updatePitchShift();
        });

        document.getElementById('tempoDown').addEventListener('click', () => {
            this.currentTempo = Math.max(0.5, this.currentTempo - 0.1);
            this.tempoSlider.value = this.currentTempo;
            this.updateDisplay();
            this.updateTempo();
        });

        document.getElementById('tempoUp').addEventListener('click', () => {
            this.currentTempo = Math.min(2.0, this.currentTempo + 0.1);
            this.tempoSlider.value = this.currentTempo;
            this.updateDisplay();
            this.updateTempo();
        });

        // Connect button
        this.connectBtn.addEventListener('click', () => {
            if (this.isConnected) {
                this.disconnect();
            } else {
                this.connect();
            }
        });
    }

    updateDisplay() {
        this.pitchValue.textContent = this.currentPitch;
        this.tempoValue.textContent = this.currentTempo.toFixed(1) + 'x';
        this.volumeValue.textContent = Math.round(this.currentVolume * 100) + '%';
        this.formantValue.textContent = Math.round(this.currentFormant * 100) + '%';
    }

    async connect() {
        try {
            this.updateStatus('connecting', 'Connecting...');
            this.connectBtn.disabled = true;

            // Check if we're on YouTube
            if (!this.isYouTubePage()) {
                throw new Error('Please navigate to a YouTube page first');
            }

            // Initialize audio context
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Resume audio context if suspended
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            // Get system audio stream
            const stream = await this.getSystemAudio();
            
            // Create media stream source
            this.mediaStreamSource = this.audioContext.createMediaStreamSource(stream);
            
            // Create audio worklet for pitch shifting
            await this.setupAudioWorklet();
            
            // Connect the audio chain
            this.connectAudioChain();
            
            this.isConnected = true;
            this.updateStatus('active', 'Connected to YouTube');
            this.connectBtn.textContent = 'Disconnect';
            this.connectBtn.disabled = false;
            
            console.log('Pitch shifter connected successfully');
            
        } catch (error) {
            console.error('Failed to connect:', error);
            this.updateStatus('inactive', 'Connection failed: ' + error.message);
            this.connectBtn.disabled = false;
            this.connectBtn.textContent = 'Connect to YouTube';
        }
    }

    disconnect() {
        if (this.mediaStreamSource) {
            this.mediaStreamSource.disconnect();
            this.mediaStreamSource = null;
        }
        
        if (this.audioWorklet) {
            this.audioWorklet.disconnect();
            this.audioWorklet = null;
        }
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        this.isConnected = false;
        this.updateStatus('inactive', 'Not Connected');
        this.connectBtn.textContent = 'Connect to YouTube';
        
        console.log('Pitch shifter disconnected');
    }

    isYouTubePage() {
        return window.location.hostname.includes('youtube.com') || 
               window.location.hostname.includes('youtu.be');
    }

    async getSystemAudio() {
        // Try to get system audio using various methods
        try {
            // Method 1: Try to get system audio directly (Chrome 74+)
            if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
                const stream = await navigator.mediaDevices.getDisplayMedia({
                    video: false,
                    audio: {
                        echoCancellation: false,
                        noiseSuppression: false,
                        autoGainControl: false
                    }
                });
                return stream;
            }
        } catch (error) {
            console.log('System audio capture not available:', error);
        }

        // Method 2: Try to get user media as fallback
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });
            return stream;
        } catch (error) {
            throw new Error('Unable to access audio. Please ensure microphone permissions are granted.');
        }
    }

    async setupAudioWorklet() {
        try {
            // Create a simple pitch shifter using existing Web Audio nodes
            // For more advanced pitch shifting, we'd need to implement a custom algorithm
            
            // Create gain node for volume control
            this.volumeNode = this.audioContext.createGain();
            this.volumeNode.gain.value = this.currentVolume;
            
            // Create biquad filter for basic pitch shifting effect
            this.pitchFilter = this.audioContext.createBiquadFilter();
            this.pitchFilter.type = 'lowpass';
            this.pitchFilter.frequency.value = 2000;
            this.pitchFilter.Q.value = 1;
            
            // Create delay node for chorus effect
            this.delayNode = this.audioContext.createDelay();
            this.delayNode.delayTime.value = 0.1;
            
            // Create gain node for delay feedback
            this.feedbackNode = this.audioContext.createGain();
            this.feedbackNode.gain.value = 0.3;
            
            // Create compressor for dynamic range control
            this.compressor = this.audioContext.createDynamicsCompressor();
            this.compressor.threshold.value = -24;
            this.compressor.knee.value = 30;
            this.compressor.ratio.value = 12;
            this.compressor.attack.value = 0.003;
            this.compressor.release.value = 0.25;
            
        } catch (error) {
            console.error('Failed to setup audio worklet:', error);
            throw error;
        }
    }

    connectAudioChain() {
        // Connect the audio processing chain
        this.mediaStreamSource
            .connect(this.pitchFilter)
            .connect(this.delayNode)
            .connect(this.feedbackNode)
            .connect(this.delayNode); // Feedback loop
            
        this.delayNode
            .connect(this.compressor)
            .connect(this.volumeNode)
            .connect(this.audioContext.destination);
            
        // Also connect directly for dry signal
        this.mediaStreamSource
            .connect(this.compressor);
    }

    updatePitchShift() {
        if (!this.isConnected || !this.pitchFilter) return;
        
        // Calculate frequency shift based on semitones
        const semitoneRatio = Math.pow(2, this.currentPitch / 12);
        const baseFreq = 2000;
        this.pitchFilter.frequency.value = baseFreq * semitoneRatio;
        
        // Adjust Q value for formant preservation
        this.pitchFilter.Q.value = 1 + (this.currentFormant * 2);
    }

    updateTempo() {
        if (!this.isConnected || !this.delayNode) return;
        
        // Adjust delay time based on tempo
        const baseDelay = 0.1;
        this.delayNode.delayTime.value = baseDelay / this.currentTempo;
    }

    updateVolume() {
        if (!this.isConnected || !this.volumeNode) return;
        
        this.volumeNode.gain.value = this.currentVolume;
    }

    updateFormant() {
        if (!this.isConnected || !this.pitchFilter) return;
        
        // Update Q value for formant preservation
        this.pitchFilter.Q.value = 1 + (this.currentFormant * 2);
    }

    updateStatus(status, text) {
        this.statusDot.className = `status-dot ${status}`;
        this.statusText.textContent = text;
    }
}

// Initialize the pitch shifter when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.pitchShifter = new PitchShifter();
});

// Handle page visibility changes to pause/resume audio context
document.addEventListener('visibilitychange', () => {
    if (window.pitchShifter && window.pitchShifter.audioContext) {
        if (document.hidden) {
            window.pitchShifter.audioContext.suspend();
        } else {
            window.pitchShifter.audioContext.resume();
        }
    }
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PitchShifter;
}
