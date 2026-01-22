# 🎵 Spotify Theme Changer Chrome Extension

A Chrome extension that automatically sets your browser theme based on random songs from your Spotify playlists. Connect your music taste with your browsing experience!

## Features

- 🎨 **Automatic Theme Changes**: Randomly selects songs from your Spotify playlists and applies matching Chrome themes
- 🔐 **Secure Authentication**: Uses Spotify's Client Credentials flow with local storage
- 💾 **Smart Token Management**: Automatically caches and refreshes access tokens
- 📦 **Pagination Support**: Loads all your playlists and tracks, no matter how many you have
- 🎲 **Random Selection**: Picks random playlists and tracks for variety
- 🔄 **Fallback Logic**: Tries multiple artists if no theme is found for the first selection

## Prerequisites

Before you begin, you'll need:

1. **Chrome Browser** (or Chromium-based browser like Edge, Brave, etc.)
2. **Spotify Developer Account** (free)
3. **Some Chrome Themes Installed** from the [Chrome Web Store](https://chromewebstore.google.com/category/themes)

## Setup Instructions

### 1. Get Spotify API Credentials

1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account
3. Click "Create an App"
4. Fill in the app details:
   - **App name**: "Chrome Theme Changer" (or any name you prefer)
   - **App description**: "Chrome extension for theme management"
   - **Redirect URI**: Leave empty (not needed for Client Credentials flow)
5. After creating the app, you'll see your **Client ID** and **Client Secret**
6. Keep these credentials handy - you'll need them in the extension

### 2. Install the Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top-right corner)
3. Click "Load unpacked"
4. Select the `spotify_theme_extension` folder
5. The extension should now appear in your extensions list

### 3. Configure the Extension

1. Click the extension icon in your Chrome toolbar
2. Enter your **Spotify Client ID** and **Client Secret**
3. Click "Save Credentials"
4. You should see "✓ Configured" in the status section

### 4. Install Some Themes

For the extension to work, you need Chrome themes installed:

1. Visit the [Chrome Web Store Themes](https://chromewebstore.google.com/category/themes)
2. Search for themes related to your favorite artists (e.g., "Beatles", "Taylor Swift", "Drake")
3. Install several themes to increase the chances of matches
4. The extension will show how many themes you have installed

## How to Use

1. **Click the extension icon** to open the popup
2. **Click "Change Theme Now"** button
3. The extension will:
   - Fetch all your Spotify playlists
   - Select a random playlist
   - Get all tracks from that playlist
   - Pick a random track
   - Search for a Chrome theme matching the artist name
   - Apply the theme if found
   - Try another track if no theme is found

## How It Works

### Authentication Flow
```
1. User provides Client ID and Secret
2. Extension requests access token from Spotify
3. Token is cached with expiry time
4. Token automatically refreshes when expired
```

### Theme Change Workflow
```
1. Authenticate with Spotify API
   ↓
2. Fetch all user playlists (with pagination)
   ↓
3. Select random playlist
   ↓
4. Fetch all tracks from playlist (with pagination)
   ↓
5. Select random track
   ↓
6. Extract artist name(s)
   ↓
7. Search installed themes for matching artist
   ↓
8. Apply theme if found, otherwise try another track
   ↓
9. Repeat until theme found or max attempts reached
```

## File Structure

```
spotify_theme_extension/
├── manifest.json           # Extension configuration
├── background.js          # Main orchestrator service worker
├── spotify-auth.js        # Spotify authentication module
├── spotify-api.js         # Spotify API service
├── theme-manager.js       # Theme search and application
├── popup.html            # Extension popup UI
├── popup.js              # Popup interaction logic
├── popup.css             # Popup styles
├── icons/                # Extension icons (you need to add these)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## Creating Icons

You'll need to create three icon files in the `icons/` folder:
- `icon16.png` - 16x16 pixels
- `icon48.png` - 48x48 pixels  
- `icon128.png` - 128x128 pixels

You can use any image editor or online tools to create these. Simple music note or theme-related icons work well.

## Troubleshooting

### "No playlists found"
- Make sure you have playlists in your Spotify account
- Check that your Client ID and Secret are correct
- Try saving credentials again

### "No matching themes found"
- Install more Chrome themes from the Web Store
- Try installing themes with artist names
- Use the "Browse Chrome Themes" button to find relevant themes

### "Failed to get access token"
- Verify your Client ID and Secret are correct
- Check your internet connection
- Make sure the credentials are from a valid Spotify app

### Extension not working after update
- Reload the extension from `chrome://extensions/`
- Clear the extension's storage and re-enter credentials

## API Endpoints Used

- **Token Generation**: `POST https://accounts.spotify.com/api/token`
- **Get Playlists**: `GET https://api.spotify.com/v1/me/playlists`
- **Get Playlist Tracks**: `GET https://api.spotify.com/v1/playlists/{id}/tracks`

## Privacy & Security

- Your Spotify credentials are stored locally in Chrome's storage
- No data is sent to any third-party servers
- The extension only accesses Spotify's public API
- Client Credentials flow doesn't require user authorization

## Limitations

- Uses Client Credentials flow, which doesn't require user login but has some API limitations
- Theme matching is based on installed themes only - no automatic theme installation
- Maximum 10 track attempts per theme change to avoid excessive API calls
- Requires manual installation of Chrome themes

## Future Enhancements

Potential improvements:
- OAuth flow for accessing user's saved tracks
- Custom theme creation based on album artwork colors
- Scheduled automatic theme changes
- Theme history and favorites
- Integration with other music services

## Contributing

Feel free to fork this project and submit pull requests for any improvements!

## License

This project is open source and available for personal and educational use.

## Credits

- Built with Spotify Web API
- Uses Chrome Extensions Manifest V3
- Created for music and design enthusiasts

---

**Note**: This extension is not affiliated with Spotify or Google Chrome. Spotify is a trademark of Spotify AB.
