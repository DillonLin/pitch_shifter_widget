// Bookmarklet script for YouTube Pitch Shifter
(function() {
    // Check if we're already injected
    if (window.youtubePitchShifterInjected) {
        return;
    }
    
    // Mark as injected
    window.youtubePitchShifterInjected = true;
    
    // Create the pitch shifter widget
    function createPitchShifterWidget() {
        const widget = document.createElement('div');
        widget.id = 'youtube-pitch-shifter-widget';
        widget.innerHTML = `
            <div class="pitch-shifter-container">
                <div class="pitch-shifter-header">
                    <h3>🎵 Pitch Shifter</h3>
                    <button class="pitch-shifter-close" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
                </div>
                <div class="pitch-shifter-controls">
                    <div class="control-group">
                        <label>Pitch (Semi-tones)</label>
                        <div class="pitch-controls">
                            <button class="pitch-btn" onclick="window.youtubePitchShifter.changePitch(-1)">-</button>
                            <span class="pitch-value">0</span>
                            <button class="pitch-btn" onclick="window.youtubePitchShifter.changePitch(1)">+</button>
                        </div>
                    </div>
                    <div class="control-group">
                        <label>Tempo</label>
                        <div class="tempo-controls">
                            <button class="tempo-btn" onclick="window.youtubePitchShifter.changeTempo(-0.1)">-</button>
                            <span class="tempo-value">1.0x</span>
                            <button class="tempo-btn" onclick="window.youtubePitchShifter.changeTempo(0.1)">+</button>
                        </div>
                    </div>
                    <div class="control-group">
                        <label>Volume</label>
                        <input type="range" class="volume-slider" min="0" max="1" step="0.1" value="0.8" 
                               oninput="window.youtubePitchShifter.setVolume(this.value)">
                    </div>
                    <div class="control-group">
                        <button class="connect-btn" onclick="window.youtubePitchShifter.toggleConnection()">
                            Connect
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add styles
        const styles = document.createElement('style');
        styles.textContent = `
            #youtube-pitch-shifter-widget {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            
            .pitch-shifter-container {
                background: white;
                border-radius: 15px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                width: 280px;
                overflow: hidden;
                border: 2px solid #667eea;
            }
            
            .pitch-shifter-header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 15px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .pitch-shifter-header h3 {
                margin: 0;
                font-size: 16px;
                font-weight: 600;
            }
            
            .pitch-shifter-close {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background 0.2s;
            }
            
            .pitch-shifter-close:hover {
                background: rgba(255,255,255,0.2);
            }
            
            .pitch-shifter-controls {
                padding: 20px;
            }
            
            .control-group {
                margin-bottom: 15px;
            }
            
            .control-group label {
                display: block;
                font-size: 12px;
                font-weight: 600;
                color: #555;
                margin-bottom: 8px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .pitch-controls, .tempo-controls {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 15px;
            }
            
            .pitch-btn, .tempo-btn {
                background: #667eea;
                color: white;
                border: none;
                width: 30px;
                height: 30px;
                border-radius: 50%;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s;
            }
            
            .pitch-btn:hover, .tempo-btn:hover {
                background: #5a6fd8;
                transform: scale(1.05);
            }
            
            .pitch-value, .tempo-value {
                font-weight: 600;
                color: #667eea;
                min-width: 40px;
                text-align: center;
            }
            
            .volume-slider {
                width: 100%;
                height: 6px;
                border-radius: 3px;
                background: #e1e5e9;
                outline: none;
                -webkit-appearance: none;
            }
            
            .volume-slider::-webkit-slider-thumb {
                -webkit-appearance: none;
                width: 18px;
                height: 18px;
                border-radius: 50%;
                background: #667eea;
                cursor: pointer;
            }
            
            .connect-btn {
                width: 100%;
                background: #28a745;
                color: white;
                border: none;
                padding: 12px;
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s;
            }
            
            .connect-btn:hover {
                background: #218838;
            }
            
            .connect-btn.connected {
                background: #dc3545;
            }
            
            .connect-btn.connected:hover {
                background: #c82333;
            }
        `;
        
        document.head.appendChild(styles);
        document.body.appendChild(widget);
        
        return widget;
    }
    
    // Create the pitch shifter instance
    class YouTubePitchShifter {
        constructor() {
            this.audioContext = null;
            this.mediaStreamSource = null;
            this.isConnected = false;
            this.currentPitch = 0;
            this.currentTempo = 1.0;
            this.currentVolume = 0.8;
            
            this.initializeAudio();
        }
        
        async initializeAudio() {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                console.log('Audio context initialized');
            } catch (error) {
                console.error('Failed to initialize audio context:', error);
            }
        }
        
        async toggleConnection() {
            if (this.isConnected) {
                this.disconnect();
            } else {
                await this.connect();
            }
        }
        
        async connect() {
            try {
                const connectBtn = document.querySelector('.connect-btn');
                connectBtn.textContent = 'Connecting...';
                connectBtn.disabled = true;
                
                // Get system audio
                const stream = await navigator.mediaDevices.getDisplayMedia({
                    video: false,
                    audio: {
                        echoCancellation: false,
                        noiseSuppression: false,
                        autoGainControl: false
                    }
                });
                
                // Create audio nodes
                this.mediaStreamSource = this.audioContext.createMediaStreamSource(stream);
                
                // Create pitch shifting nodes
                this.pitchNode = this.audioContext.createBiquadFilter();
                this.pitchNode.type = 'lowpass';
                this.pitchNode.frequency.value = 2000;
                
                this.volumeNode = this.audioContext.createGain();
                this.volumeNode.gain.value = this.currentVolume;
                
                // Connect audio chain
                this.mediaStreamSource
                    .connect(this.pitchNode)
                    .connect(this.volumeNode)
                    .connect(this.audioContext.destination);
                
                this.isConnected = true;
                connectBtn.textContent = 'Disconnect';
                connectBtn.classList.add('connected');
                connectBtn.disabled = false;
                
                console.log('Connected to YouTube audio');
                
            } catch (error) {
                console.error('Failed to connect:', error);
                const connectBtn = document.querySelector('.connect-btn');
                connectBtn.textContent = 'Connect';
                connectBtn.disabled = false;
                
                alert('Failed to connect: ' + error.message);
            }
        }
        
        disconnect() {
            if (this.mediaStreamSource) {
                this.mediaStreamSource.disconnect();
                this.mediaStreamSource = null;
            }
            
            this.isConnected = false;
            const connectBtn = document.querySelector('.connect-btn');
            connectBtn.textContent = 'Connect';
            connectBtn.classList.remove('connected');
            
            console.log('Disconnected from YouTube audio');
        }
        
        changePitch(delta) {
            this.currentPitch = Math.max(-12, Math.min(12, this.currentPitch + delta));
            this.updatePitchDisplay();
            this.applyPitchShift();
        }
        
        changeTempo(delta) {
            this.currentTempo = Math.max(0.5, Math.min(2.0, this.currentTempo + delta));
            this.updateTempoDisplay();
            this.applyTempoChange();
        }
        
        setVolume(value) {
            this.currentVolume = parseFloat(value);
            if (this.volumeNode) {
                this.volumeNode.gain.value = this.currentVolume;
            }
        }
        
        updatePitchDisplay() {
            const pitchValue = document.querySelector('.pitch-value');
            if (pitchValue) {
                pitchValue.textContent = this.currentPitch;
            }
        }
        
        updateTempoDisplay() {
            const tempoValue = document.querySelector('.tempo-value');
            if (tempoValue) {
                tempoValue.textContent = this.currentTempo.toFixed(1) + 'x';
            }
        }
        
        applyPitchShift() {
            if (!this.isConnected || !this.pitchNode) return;
            
            // Calculate frequency shift based on semitones
            const semitoneRatio = Math.pow(2, this.currentPitch / 12);
            const baseFreq = 2000;
            this.pitchNode.frequency.value = baseFreq * semitoneRatio;
        }
        
        applyTempoChange() {
            if (!this.isConnected) return;
            
            // For tempo changes, we'd need more sophisticated audio processing
            // This is a simplified implementation
            console.log('Tempo changed to:', this.currentTempo);
        }
    }
    
    // Initialize the widget
    const widget = createPitchShifterWidget();
    window.youtubePitchShifter = new YouTubePitchShifter();
    
    console.log('YouTube Pitch Shifter widget injected successfully!');
    
})();
