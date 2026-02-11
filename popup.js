// Popup script for YouTube Pitch Shifter extension
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    const connectBtn = document.getElementById('connectBtn');
        const pitchValue = document.getElementById('pitchValue');
    const pitchDownBtn = document.getElementById('pitchDownBtn');
    const pitchUpBtn = document.getElementById('pitchUpBtn');
    const bookmarkletLink = document.getElementById('bookmarkletLink');
    
    // Initialize popup
    initializePopup();
    
    // Event listeners
    connectBtn.addEventListener('click', toggleConnection);
    pitchDownBtn.addEventListener('click', () => changePitch(-1));
    pitchUpBtn.addEventListener('click', () => changePitch(1));
    
    // Functions
    function initializePopup() {
        // Check if we're on a YouTube page
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            const currentTab = tabs[0];
            if (isYouTubePage(currentTab.url)) {
                // Wait for content script to be ready before getting status
                waitForContentScript();
                // Set up bookmarklet
                setupBookmarklet();
            } else {
                showNotYouTubeMessage();
            }
        });
    }
    
    function waitForContentScript() {
        // Send a ping to check if content script is ready
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            chrome.tabs.sendMessage(tabs[0].id, {action: 'ping'}, function(response) {
                if (chrome.runtime.lastError) {
                    console.log('Content script not ready yet, retrying...');
                    setTimeout(waitForContentScript, 200);
                } else {
                    console.log('Content script is ready!');
                    getCurrentStatus();
                }
            });
        });
    }
    
    function isYouTubePage(url) {
        return url && (url.includes('youtube.com') || url.includes('youtu.be'));
    }
    
    function showNotYouTubeMessage() {
        statusText.textContent = 'Navigate to YouTube first';
        connectBtn.disabled = true;
        connectBtn.textContent = 'Not Available';
    }
    
    function getCurrentStatus() {
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            chrome.tabs.sendMessage(tabs[0].id, {action: 'getStatus'}, function(response) {
                if (chrome.runtime.lastError) {
                    console.log('Content script not ready yet:', chrome.runtime.lastError);
                    // Retry after a short delay
                    setTimeout(getCurrentStatus, 500);
                    return;
                }
                
                if (response && response.success) {
                    updateStatusDisplay(response.data);
                } else {
                    console.log('Failed to get status:', response);
                }
            });
        });
    }
    
    function updateStatusDisplay(data) {
        if (data.isConnected) {
            statusDot.className = 'status-dot active';
            statusText.textContent = 'Connected';
            connectBtn.textContent = 'Disconnect';
            connectBtn.classList.add('connected');
        } else {
            statusDot.className = 'status-dot';
            statusText.textContent = 'Not Connected';
            connectBtn.textContent = 'Connect to YouTube';
            connectBtn.classList.remove('connected');
        }
        
        if (data.currentPitch !== undefined) {
            pitchValue.textContent = data.currentPitch;
        }
    }
    
    function toggleConnection() {
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            chrome.tabs.sendMessage(tabs[0].id, {action: 'toggleConnection'}, function(response) {
                if (chrome.runtime.lastError) {
                    console.log('Communication error:', chrome.runtime.lastError);
                    statusText.textContent = 'Communication failed - refresh page';
                    return;
                }
                
                if (response && response.success) {
                    updateStatusDisplay(response.data);
                } else {
                    // Handle connection failure
                    console.log('Connection failed, response:', response);
                    updateStatusDisplay({
                        isConnected: false,
                        currentPitch: 0
                    });
                    
                    // Show error message to user
                    const statusText = document.getElementById('statusText');
                    if (statusText) {
                        if (response && response.message) {
                            statusText.textContent = 'Connection failed: ' + response.message;
                        } else {
                            statusText.textContent = 'Connection failed - check permissions';
                        }
                    }
                }
            });
        });
    }
    
    function changePitch(delta) {
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: 'changePitch',
                delta: delta
            }, function(response) {
                if (chrome.runtime.lastError) {
                    console.log('Communication error:', chrome.runtime.lastError);
                    return;
                }
                
                if (response && response.success) {
                    updateStatusDisplay(response.data);
                } else {
                    console.log('Failed to change pitch:', response);
                }
            });
        });
    }
    
    function setupBookmarklet() {
        // Create bookmarklet code
        const bookmarkletCode = `
            javascript:(function(){
                if(window.youtubePitchShifterInjected)return;
                window.youtubePitchShifterInjected=true;
                const script=document.createElement('script');
                script.src='${chrome.runtime.getURL('bookmarklet.js')}';
                document.head.appendChild(script);
            })();
        `;
        
        bookmarkletLink.href = bookmarkletCode;
        bookmarkletLink.onclick = function(e) {
            e.preventDefault();
            // Copy bookmarklet to clipboard
            navigator.clipboard.writeText(bookmarkletCode.trim()).then(function() {
                alert('Bookmarklet code copied to clipboard! Drag it to your bookmarks bar.');
            });
        };
    }
    

    
    // Listen for messages from content script
    chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
        if (request.action === 'statusUpdate') {
            updateStatusDisplay(request.data);
        }
    });
});
