// Background service worker for YouTube Pitch Shifter extension
chrome.runtime.onInstalled.addListener(function() {
    console.log('YouTube Pitch Shifter extension installed');
    
    // Set default settings
    chrome.storage.local.set({
        defaultPitch: 0,
        defaultTempo: 1.0,
        defaultVolume: 0.8,
        defaultFormant: 0.5
    });
});

// Handle extension icon click
chrome.action.onClicked.addListener(function(tab) {
    // This will only trigger if no popup is defined
    // Since we have a popup, this won't be called
    console.log('Extension icon clicked');
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    console.log('Background received message:', request);
    
    if (request.action === 'getSettings') {
        // Return stored settings
        chrome.storage.local.get([
            'defaultPitch',
            'defaultTempo', 
            'defaultVolume',
            'defaultFormant'
        ], function(result) {
            sendResponse({
                success: true,
                data: result
            });
        });
        return true; // Keep message channel open for async response
    }
    
    if (request.action === 'saveSettings') {
        // Save settings
        chrome.storage.local.set({
            defaultPitch: request.data.pitch,
            defaultTempo: request.data.tempo,
            defaultVolume: request.data.volume,
            defaultFormant: request.data.formant
        }, function() {
            sendResponse({
                success: true,
                message: 'Settings saved'
            });
        });
        return true;
    }
    
    if (request.action === 'resetSettings') {
        // Reset to defaults
        chrome.storage.local.set({
            defaultPitch: 0,
            defaultTempo: 1.0,
            defaultVolume: 0.8,
            defaultFormant: 0.5
        }, function() {
            sendResponse({
                success: true,
                message: 'Settings reset to defaults'
            });
        });
        return true;
    }
    

});

// Handle tab updates to inject content script when needed
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
    if (changeInfo.status === 'complete' && tab.url) {
        // Check if this is a YouTube page
        if (tab.url.includes('youtube.com') || tab.url.includes('youtu.be')) {
            // Inject content script if not already injected
            chrome.tabs.sendMessage(tabId, {action: 'ping'}, function(response) {
                if (chrome.runtime.lastError || !response) {
                    // Content script not loaded, inject it
                    chrome.scripting.executeScript({
                        target: {tabId: tabId},
                        files: ['content-script.js']
                    }).catch(function(error) {
                        console.log('Failed to inject content script:', error);
                    });
                }
            });
        }
    }
});

// Handle extension startup
chrome.runtime.onStartup.addListener(function() {
    console.log('YouTube Pitch Shifter extension started');
});

// Handle extension update
chrome.runtime.onUpdateAvailable.addListener(function() {
    console.log('Update available for YouTube Pitch Shifter');
    // Reload the extension to apply updates
    chrome.runtime.reload();
});
