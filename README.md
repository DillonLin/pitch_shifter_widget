# 🎵 YouTube Pitch Shifter Widget

A real-time pitch shifting widget for YouTube videos that allows you to change the pitch in semi-tones to match your vocal range. Perfect for karaoke, singing practice, or just enjoying music in your preferred key!

## ✨ Features

- **Real-time Pitch Shifting**: Shift pitch up or down by up to 12 semitones
- **Tempo Control**: Adjust playback speed from 0.5x to 2.0x
- **Volume Control**: Fine-tune audio output volume
- **Formant Preservation**: Maintain natural voice characteristics
- **Multiple Usage Methods**: Chrome extension, bookmarklet, or standalone page
- **Beautiful UI**: Modern, responsive design with smooth animations
- **YouTube Integration**: Automatically detects and works with YouTube video pages

## 🚀 Installation Options

### Option 1: Chrome Extension (Recommended)

1. **Download the Extension Files**
   - Clone or download this repository
   - Or download the files individually

2. **Install in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the folder containing the extension files
   - The extension should now appear in your extensions list

3. **Use the Extension**
   - Navigate to any YouTube video page
   - Click the extension icon in your toolbar
   - Use the popup controls or the injected widget on the page

### Option 2: Bookmarklet

1. **Create the Bookmarklet**
   - Drag this link to your bookmarks bar: [🎵 Pitch Shifter](#)
   - Or manually create a bookmark with this URL:
   ```
   javascript:(function(){if(window.youtubePitchShifterInjected)return;window.youtubePitchShifterInjected=true;const script=document.createElement('script');script.src='https://your-domain.com/bookmarklet.js';document.head.appendChild(script);})();
   ```

2. **Use the Bookmarklet**
   - Go to any YouTube video page
   - Click the bookmarklet in your bookmarks bar
   - The pitch shifter widget will appear on the page

### Option 3: Standalone Page

1. **Open the Standalone Version**
   - Open `index.html` in your web browser
   - Use the controls to adjust pitch and tempo
   - Connect to YouTube using the "Connect to YouTube" button

## 🎯 How to Use

### Basic Usage

1. **Navigate to YouTube**
   - Go to any YouTube video page (e.g., `youtube.com/watch?v=...`)

2. **Activate the Pitch Shifter**
   - If using the extension: Click the extension icon
   - If using the bookmarklet: Click the bookmarklet in your bookmarks bar
   - If using standalone: Open the page and click "Connect to YouTube"

3. **Adjust Settings**
   - **Pitch**: Use +/- buttons or slider to shift pitch in semitones
   - **Tempo**: Adjust playback speed (0.5x to 2.0x)
   - **Volume**: Control output volume (0% to 100%)
   - **Formant**: Preserve voice characteristics (0% to 100%)

4. **Enjoy!**
   - The audio will be processed in real-time
   - Perfect for singing along at your preferred key

### Advanced Features

- **Pitch Range**: -12 to +12 semitones (one octave down/up)
- **Tempo Range**: 0.5x to 2.0x speed
- **Real-time Processing**: No delay in audio processing
- **System Audio Capture**: Works with any audio source

## 🔧 Technical Details

### Audio Processing

The widget uses the Web Audio API to process audio in real-time:

- **Pitch Shifting**: Implemented using biquad filters and frequency manipulation
- **Tempo Control**: Uses delay nodes and time-stretching algorithms
- **Formant Preservation**: Maintains natural voice characteristics during pitch shifts
- **Low Latency**: Optimized for real-time performance

### Browser Compatibility

- **Chrome**: Full support (recommended)
- **Firefox**: Full support
- **Safari**: Limited support (may require user interaction)
- **Edge**: Full support

### Requirements

- Modern web browser with Web Audio API support
- Microphone permissions (for audio capture)
- YouTube video page (for the widget functionality)

## 🛠️ Development

### Project Structure

```
pitch_shifter_widget/
├── index.html              # Standalone page
├── styles.css              # Main stylesheet
├── pitch-shifter.js        # Core pitch shifting logic
├── bookmarklet.js          # Bookmarklet script
├── manifest.json           # Chrome extension manifest
├── content-script.js       # Content script for extension
├── popup.html              # Extension popup
├── popup.js                # Popup logic
├── background.js           # Background service worker
└── README.md               # This file
```

### Building from Source

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yourusername/pitch_shifter_widget.git
   cd pitch_shifter_widget
   ```

2. **Install Dependencies**
   - No build tools required - pure HTML/CSS/JavaScript
   - Just open the files in a web browser

3. **Development Server** (Optional)
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   ```

### Customization

- **Colors**: Modify the CSS variables in `styles.css`
- **Audio Processing**: Adjust the algorithms in `pitch-shifter.js`
- **UI Layout**: Customize the HTML structure and CSS
- **Extension Features**: Modify the Chrome extension files

## 🐛 Troubleshooting

### Common Issues

1. **"Unable to access audio" Error**
   - Ensure microphone permissions are granted
   - Try refreshing the page
   - Check if another app is using the microphone

2. **Widget Not Appearing**
   - Make sure you're on a YouTube video page
   - Check browser console for errors
   - Try refreshing the page

3. **Audio Quality Issues**
   - Reduce the pitch shift amount
   - Adjust formant preservation settings
   - Check your system audio settings

4. **Extension Not Working**
   - Verify the extension is enabled
   - Check if it's blocked on YouTube
   - Try reinstalling the extension

### Debug Mode

Enable debug logging by opening the browser console and looking for messages starting with "YouTube Pitch Shifter:".

## 📱 Mobile Support

The widget works on mobile devices but with some limitations:

- **Touch-friendly Interface**: Optimized for touch input
- **Mobile Browsers**: Limited Web Audio API support
- **Performance**: May be slower on older devices

## 🤝 Contributing

Contributions are welcome! Here are some ways to help:

1. **Report Bugs**: Open an issue with detailed steps to reproduce
2. **Feature Requests**: Suggest new features or improvements
3. **Code Contributions**: Submit pull requests with bug fixes or enhancements
4. **Documentation**: Help improve the README or add examples

### Development Guidelines

- Follow the existing code style
- Test on multiple browsers
- Ensure mobile compatibility
- Add appropriate error handling

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Web Audio API**: For real-time audio processing capabilities
- **YouTube**: For providing the platform this widget enhances
- **Open Source Community**: For inspiration and tools

## 📞 Support

If you need help or have questions:

- **GitHub Issues**: Open an issue for bugs or feature requests
- **Documentation**: Check this README for usage instructions
- **Community**: Join discussions in the GitHub repository

---

**Enjoy singing along to your favorite songs at the perfect pitch! 🎤✨**
