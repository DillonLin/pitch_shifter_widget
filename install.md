# 🚀 Chrome Extension Installation Guide

## Quick Installation Steps

### 1. Download the Extension Files
- Download or clone this repository to your computer
- Make sure you have all the files in one folder

### 2. Open Chrome Extensions Page
- Open Google Chrome
- Type `chrome://extensions/` in the address bar
- Press Enter

### 3. Enable Developer Mode
- Look for the "Developer mode" toggle in the top-right corner
- Click it to enable (it will turn blue)

### 4. Load the Extension
- Click the "Load unpacked" button that appears
- Navigate to the folder containing the extension files
- Select the folder and click "Select Folder"

### 5. Verify Installation
- You should see "YouTube Pitch Shifter" appear in your extensions list
- The extension icon should appear in your Chrome toolbar

## Using the Extension

### First Use
1. Go to any YouTube video page (e.g., `youtube.com/watch?v=...`)
2. Click the extension icon in your toolbar
3. Click "Connect to YouTube" in the popup
4. Grant microphone permissions when prompted
5. Start adjusting pitch and tempo!

### Features
- **Pitch Control**: Shift pitch up/down by semitones
- **Tempo Control**: Adjust playback speed
- **Volume Control**: Fine-tune output volume
- **Real-time Processing**: No delay in audio

## Troubleshooting

### Extension Not Appearing
- Make sure Developer mode is enabled
- Check that all files are in the same folder
- Try refreshing the extensions page

### Permission Issues
- Click the extension icon and check for permission requests
- Ensure microphone access is granted
- Check Chrome's site settings for YouTube

### Audio Not Working
- Make sure you're on a YouTube video page
- Check that the extension is connected
- Verify your system audio is working

## File Structure
Your extension folder should contain:
```
pitch_shifter_widget/
├── manifest.json
├── content-script.js
├── popup.html
├── popup.js
├── background.js
├── bookmarklet.js
└── icons/
    └── icon.svg
```

## Need Help?
- Check the main README.md for detailed documentation
- Open an issue on GitHub if you encounter problems
- Ensure you're using a modern version of Chrome

---

**Enjoy your new pitch shifting capabilities! 🎵**
