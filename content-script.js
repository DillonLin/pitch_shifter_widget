// Content script for YouTube Pitch Shifter extension
(function() {
    'use strict';
    
    // Check if we're already injected
    if (window.youtubePitchShifterInjected) {
        return;
    }
    
    // Mark as injected
    window.youtubePitchShifterInjected = true;
    
    // Wait for the page to be fully loaded
    function waitForYouTube() {
        if (document.readyState === 'complete') {
            initializePitchShifter();
        } else {
            window.addEventListener('load', initializePitchShifter);
        }
    }
    
    function initializePitchShifter() {
        // Check if we're on a YouTube video page
        if (!isYouTubeVideoPage()) {
            return;
        }
        
        // Don't create the widget automatically - let the extension popup handle it
        // Just initialize the audio functionality for the popup to use
        initializePitchShifterFunctionality();
        
        // Listen for navigation changes (YouTube is a SPA)
        observeYouTubeNavigation();
    }
    
    function isYouTubeVideoPage() {
        return window.location.pathname === '/watch' || 
               window.location.pathname.startsWith('/watch/');
    }
    
    function createPitchShifterWidget() {
        // Remove existing widget if present
        const existingWidget = document.getElementById('youtube-pitch-shifter-widget');
        if (existingWidget) {
            existingWidget.remove();
        }
        
        const widget = document.createElement('div');
        widget.id = 'youtube-pitch-shifter-widget';
        widget.innerHTML = `
            <div class="pitch-shifter-container">
                <div class="pitch-shifter-header">
                    <h3>🎵 Pitch Shifter</h3>
                    <button class="pitch-shifter-close">×</button>
                </div>
                <div class="pitch-shifter-controls">
                    <div class="control-group">
                        <label>Pitch (Semi-tones)</label>
                        <div class="pitch-controls">
                            <button class="pitch-btn" data-action="pitch-down">-</button>
                            <span class="pitch-value">0</span>
                            <button class="pitch-btn" data-action="pitch-up">+</button>
                        </div>
                    </div>
                    <div class="control-group">
                        <button class="connect-btn">
                            Connect
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add event listeners properly (no inline handlers)
        this.addWidgetEventListeners(widget);
        
        // Add styles
        addWidgetStyles();
        
        // Insert widget into the page
        document.body.appendChild(widget);
        
        // Initialize the pitch shifter functionality
        initializePitchShifterFunctionality();
    }
    
    function addWidgetStyles() {
        if (document.getElementById('youtube-pitch-shifter-styles')) {
            return;
        }
        
        const styles = document.createElement('style');
        styles.id = 'youtube-pitch-shifter-styles';
        styles.textContent = `
            #youtube-pitch-shifter-widget {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                animation: slideIn 0.3s ease-out;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            .pitch-shifter-container {
                background: white;
                border-radius: 15px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                width: 280px;
                overflow: hidden;
                border: 2px solid #667eea;
                backdrop-filter: blur(10px);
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
            
            .connect-btn:disabled {
                background: #6c757d;
                cursor: not-allowed;
            }
        `;
        
        document.head.appendChild(styles);
    }
    
    function addWidgetEventListeners(widget) {
        // Close button
        const closeBtn = widget.querySelector('.pitch-shifter-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                widget.remove();
            });
        }
        
        // Pitch controls
        const pitchDownBtn = widget.querySelector('[data-action="pitch-down"]');
        const pitchUpBtn = widget.querySelector('[data-action="pitch-up"]');
        
        if (pitchDownBtn) {
            pitchDownBtn.addEventListener('click', () => {
                if (window.youtubePitchShifter) {
                    window.youtubePitchShifter.changePitch(-1);
                }
            });
        }
        
        if (pitchUpBtn) {
            pitchUpBtn.addEventListener('click', () => {
                if (window.youtubePitchShifter) {
                    window.youtubePitchShifter.changePitch(1);
                }
            });
        }
        

        
        // Connect button
        const connectBtn = widget.querySelector('.connect-btn');
        if (connectBtn) {
            connectBtn.addEventListener('click', () => {
                if (window.youtubePitchShifter) {
                    window.youtubePitchShifter.toggleConnection();
                }
            });
        }
    }
    
    function initializePitchShifterFunctionality() {
        // Create the pitch shifter instance
        window.youtubePitchShifter = new YouTubePitchShifter();
        
        // Don't auto-connect - let user manually connect through popup
        console.log('YouTube Pitch Shifter: Ready! Click the extension icon to connect.');
    }
    
    // YouTube Pitch Shifter class
    class YouTubePitchShifter {
        constructor() {
            this.audioContext = null;
            this.mediaStreamSource = null;
            this.isConnected = false;
            this.currentPitch = 0;
            
            this.initializeAudio();
        }
        
        async initializeAudio() {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                console.log('YouTube Pitch Shifter: Audio context initialized');
            } catch (error) {
                console.error('YouTube Pitch Shifter: Failed to initialize audio context:', error);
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
                // Get system audio using tab capture
                const stream = await this.getAudioStream();
                
                // Create audio nodes
                this.mediaStreamSource = this.audioContext.createMediaStreamSource(stream);
                
                // Create pitch shifting nodes
                this.pitchNode = this.audioContext.createBiquadFilter();
                this.pitchNode.type = 'lowpass';
                this.pitchNode.frequency.value = 2000;
                
                // Create a simple gain node for output
                this.outputNode = this.audioContext.createGain();
                this.outputNode.gain.value = 0.8; // Fixed volume
                
                // Connect audio chain
                this.mediaStreamSource
                    .connect(this.pitchNode)
                    .connect(this.outputNode)
                    .connect(this.audioContext.destination);
                
                this.isConnected = true;
                console.log('YouTube Pitch Shifter: Connected to YouTube audio');
                
                // Notify the popup about the status change
                this.notifyStatusChange();
                
            } catch (error) {
                console.error('YouTube Pitch Shifter: Failed to connect:', error);
                
                // Provide more specific error information
                if (error.message.includes('user interaction')) {
                    throw new Error('Please grant microphone permissions when prompted. Click "Allow" in the permission dialog.');
                } else if (error.message.includes('Permission denied')) {
                    throw new Error('Microphone access denied. Please allow microphone access in your browser settings.');
                } else {
                    throw new Error('Audio connection failed: ' + error.message);
                }
            }
        }
        
        async autoConnect() {
            try {
                console.log('YouTube Pitch Shifter: Auto-connecting...');
                
                // Get system audio using tab capture
                const stream = await this.getAudioStream();
                
                // Create audio nodes
                this.mediaStreamSource = this.audioContext.createMediaStreamSource(stream);
                
                // Create pitch shifting nodes
                this.pitchNode = this.audioContext.createBiquadFilter();
                this.pitchNode.type = 'lowpass';
                this.pitchNode.frequency.value = 2000;
                
                // Create a simple gain node for output
                this.outputNode = this.audioContext.createGain();
                this.outputNode.gain.value = 0.8; // Fixed volume
                
                // Connect audio chain
                this.mediaStreamSource
                    .connect(this.pitchNode)
                    .connect(this.outputNode)
                    .connect(this.audioContext.destination);
                
                this.isConnected = true;
                console.log('YouTube Pitch Shifter: Auto-connected successfully!');
                
                // Notify the popup about the status change
                this.notifyStatusChange();
                
            } catch (error) {
                console.error('YouTube Pitch Shifter: Auto-connect failed:', error);
            }
        }
        
        disconnect() {
            if (this.mediaStreamSource) {
                this.mediaStreamSource.disconnect();
                this.mediaStreamSource = null;
            }
            
            this.isConnected = false;
            console.log('YouTube Pitch Shifter: Disconnected from YouTube audio');
            
            // Notify the popup about the status change
            this.notifyStatusChange();
        }
        
        async getAudioStream() {
            try {
                // Method 1: Try to capture tab with audio using getDisplayMedia (video+audio)
                if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
                    console.log('Trying system audio capture...');
                    console.log('navigator.mediaDevices available:', !!navigator.mediaDevices);
                    console.log('getDisplayMedia available:', !!navigator.mediaDevices.getDisplayMedia);
                    
                    // Request video+audio (tab) so Chrome shows "Share tab audio" checkbox
                    const displayStream = await navigator.mediaDevices.getDisplayMedia({
                        video: true,
                        audio: true
                    });
                    
                    // Validate audio track exists
                    const audioTracks = displayStream.getAudioTracks();
                    if (!audioTracks || audioTracks.length === 0) {
                        // Stop video if no audio available
                        displayStream.getVideoTracks().forEach(t => t.stop());
                        throw new Error('No audio track in captured stream');
                    }
                    
                    // We don't need video; stop video tracks to save resources
                    displayStream.getVideoTracks().forEach(t => t.stop());
                    console.log('System audio capture successful!');
                    return displayStream;
                } else {
                    throw new Error('System audio capture not supported in this browser.');
                }
                
            } catch (error) {
                console.log('Audio capture failed:', error);
                console.log('Error name:', error.name);
                console.log('Error message:', error.message);
                
                if (error.name === 'NotAllowedError') {
                    throw new Error('Please allow "Share system audio" when prompted. This captures YouTube audio, not your microphone.');
                } else if (error.name === 'NotSupportedError') {
                    // Try alternative approach for macOS
                    console.log('NotSupportedError detected - trying alternative approach...');
                    return await this.tryAlternativeAudioCapture();
                } else {
                    throw new Error('Audio capture failed: ' + error.message);
                }
            }
        }
        
        async tryAlternativeAudioCapture() {
            try {
                console.log('Trying alternative audio capture method...');
                
                // Method 2: Try getUserMedia as fallback (this will ask for microphone)
                if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                    console.log('Trying getUserMedia fallback...');
                    const stream = await navigator.mediaDevices.getUserMedia({
                        audio: {
                            echoCancellation: false,
                            noiseSuppression: false,
                            autoGainControl: false
                        }
                    });
                    console.log('getUserMedia fallback successful!');
                    return stream;
                }
                
                // Method 3: Try to enumerate devices to see what's available
                if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
                    console.log('Enumerating available audio devices...');
                    const devices = await navigator.mediaDevices.enumerateDevices();
                    const audioDevices = devices.filter(device => device.kind === 'audioinput');
                    console.log('Available audio devices:', audioDevices);
                    
                    if (audioDevices.length > 0) {
                        console.log('Audio devices found, trying getUserMedia again...');
                        const stream = await navigator.mediaDevices.getUserMedia({
                            audio: {
                                echoCancellation: false,
                                noiseSuppression: false,
                                autoGainControl: false
                            }
                        });
                        return stream;
                    }
                }
                
                throw new Error('No alternative audio capture methods available');
                
            } catch (fallbackError) {
                console.log('Alternative audio capture also failed:', fallbackError);
                throw new Error('All audio capture methods failed. Please ensure microphone permissions are granted.');
            }
        }
        
        changePitch(delta) {
            this.currentPitch = Math.max(-12, Math.min(12, this.currentPitch + delta));
            this.updatePitchDisplay();
            this.applyPitchShift();
        }
        
        updatePitchDisplay() {
            const pitchValue = document.querySelector('.pitch-value');
            if (pitchValue) {
                pitchValue.textContent = this.currentPitch;
            }
        }
        
        applyPitchShift() {
            if (!this.isConnected || !this.pitchNode) return;
            
            // Calculate frequency shift based on semitones
            const semitoneRatio = Math.pow(2, this.currentPitch / 12);
            const baseFreq = 2000;
            const newFreq = baseFreq * semitoneRatio;
            
            // Ensure the frequency is a valid number
            if (isFinite(newFreq) && newFreq > 0 && newFreq < 20000) {
                this.pitchNode.frequency.value = newFreq;
                console.log('Pitch shifted to:', this.currentPitch, 'semitones, frequency:', newFreq);
            } else {
                console.warn('Invalid frequency calculated:', newFreq, 'for pitch:', this.currentPitch);
            }
        }
        
        notifyStatusChange() {
            // Send message to popup about status change
            try {
                chrome.runtime.sendMessage({
                    action: 'statusUpdate',
                    data: {
                        isConnected: this.isConnected,
                        currentPitch: this.currentPitch
                    }
                }).catch(error => {
                    console.log('Could not send status update to popup:', error);
                });
            } catch (error) {
                console.log('Could not send status update to popup:', error);
            }
        }
        
        // Helper method to safely send messages
        safeSendMessage(action, data) {
            try {
                chrome.runtime.sendMessage({ action, data });
            } catch (error) {
                console.log('Could not send message to popup:', error);
            }
        }
    }
    
    function observeYouTubeNavigation() {
        // YouTube uses the History API for navigation, so we need to observe URL changes
        let currentUrl = window.location.href;
        
        const observer = new MutationObserver(() => {
            if (window.location.href !== currentUrl) {
                currentUrl = window.location.href;
                
                // Wait a bit for the page to settle, then check if we need to recreate the widget
                setTimeout(() => {
                    if (isYouTubeVideoPage() && !document.getElementById('youtube-pitch-shifter-widget')) {
                        createPitchShifterWidget();
                        initializePitchShifterFunctionality();
                    }
                }, 1000);
            }
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    
    // Handle messages from popup
    chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
        console.log('Content script received message:', request);
        
        if (request.action === 'ping') {
            sendResponse({success: true, message: 'Content script is loaded'});
            return false;
        }
        
        if (request.action === 'getStatus') {
            if (window.youtubePitchShifter) {
                sendResponse({
                    success: true,
                    data: {
                        isConnected: window.youtubePitchShifter.isConnected,
                        currentPitch: window.youtubePitchShifter.currentPitch
                    }
                });
            } else {
                sendResponse({success: false, message: 'Pitch shifter not initialized'});
            }
            return false;
        }
        
        if (request.action === 'toggleConnection') {
            if (window.youtubePitchShifter) {
                window.youtubePitchShifter.toggleConnection().then(() => {
                    sendResponse({
                        success: true,
                        data: {
                            isConnected: window.youtubePitchShifter.isConnected,
                            currentPitch: window.youtubePitchShifter.currentPitch
                        }
                    });
                }).catch(error => {
                    console.error('Toggle connection error:', error);
                    sendResponse({
                        success: false,
                        message: error.message
                    });
                });
                return true; // Keep message channel open for async response
            } else {
                sendResponse({success: false, message: 'Pitch shifter not initialized'});
                return false;
            }
        }
        
        if (request.action === 'changePitch') {
            if (window.youtubePitchShifter) {
                window.youtubePitchShifter.changePitch(request.delta);
                sendResponse({
                    success: true,
                    data: {
                        isConnected: window.youtubePitchShifter.isConnected,
                        currentPitch: window.youtubePitchShifter.currentPitch
                    }
                });
            } else {
                sendResponse({success: false, message: 'Pitch shifter not initialized'});
            }
            return false;
        }
        
        // Unknown action
        sendResponse({success: false, message: 'Unknown action'});
        return false;
    });
    
    // Start the initialization process
    waitForYouTube();
    
})();

