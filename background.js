importScripts('spotify-auth.js', 'spotify-api.js', 'theme-manager.js');

const spotifyAuth = new SpotifyAuth();
const spotifyAPI = new SpotifyAPI(spotifyAuth);
const themeManager = new ThemeManager();

let isProcessing = false;
const MAX_TRACK_ATTEMPTS = 10;

async function changeThemeFromSpotify() {
  if (isProcessing) {
    console.log('Already processing a theme change...');
    return { success: false, message: 'Already processing' };
  }

  isProcessing = true;

  try {
    console.log('Starting Spotify theme change workflow...');

    const playlists = await spotifyAPI.getAllPlaylists();
    if (!playlists || playlists.length === 0) {
      throw new Error('No playlists found. Please make sure you have playlists in your Spotify account.');
    }

    const randomPlaylist = spotifyAPI.getRandomPlaylist(playlists);
    console.log(`Selected playlist: "${randomPlaylist.name}"`);

    const tracks = await spotifyAPI.getPlaylistTracks(randomPlaylist.id);
    if (!tracks || tracks.length === 0) {
      throw new Error('Selected playlist has no tracks.');
    }

    console.log(`Found ${tracks.length} tracks`);
    const result = await findThemeFromTracks(tracks);

    if (result.success) {
      console.log(`✓ Successfully applied theme for artist: ${result.artistName}`);
      return {
        success: true,
        message: `Theme applied successfully!`,
        playlist: randomPlaylist.name,
        track: result.trackName,
        artist: result.artistName
      };
    } else {
      console.log('✗ Could not find a matching theme for any artist in the playlist');
      return {
        success: false,
        message: 'No matching themes found. Please install more themes from Chrome Web Store.',
        playlist: randomPlaylist.name
      };
    }

  } catch (error) {
    console.error('Error in changeThemeFromSpotify:', error);
    return {
      success: false,
      message: error.message || 'An error occurred',
      error: error.toString()
    };
  } finally {
    isProcessing = false;
  }
}

async function findThemeFromTracks(tracks) {
  const triedIndices = new Set();
  let attempts = 0;

  while (attempts < MAX_TRACK_ATTEMPTS && triedIndices.size < tracks.length) {
    // Select a random track that hasn't been tried yet
    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * tracks.length);
    } while (triedIndices.has(randomIndex));

    triedIndices.add(randomIndex);
    attempts++;

    const track = tracks[randomIndex];
    
    try {
      const trackName = spotifyAPI.getTrackName(track);
      const artistNames = spotifyAPI.getAllArtistNames(track);
      
      console.log(`Attempt ${attempts}: Trying track "${trackName}" by ${artistNames.join(', ')}`);

      // Try to find theme for any of the artists in this track
      const result = await themeManager.findAndApplyThemeFromArtists(artistNames);
      
      if (result.success) {
        return {
          success: true,
          artistName: result.artistName,
          trackName: trackName
        };
      }
    } catch (error) {
      console.error(`Error processing track at index ${randomIndex}:`, error);
      continue;
    }
  }

  return { success: false };
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) {
  console.log('Received message:', request);

  if (request.action === 'changeTheme') {
    changeThemeFromSpotify()
      .then(result => sendResponse(result))
      .catch(error => sendResponse({ 
        success: false, 
        message: error.message || 'Unknown error occurred' 
      }));
    return true;
  }

  if (request.action === 'getStatus') {
    Promise.all([
      spotifyAuth.getCredentials(),
      themeManager.getLastTheme(),
      themeManager.getInstalledThemes()
    ])
      .then(([credentials, lastTheme, installedThemes]) => {
        sendResponse({
          configured: !!(credentials.clientId && credentials.clientSecret),
          lastTheme: lastTheme,
          installedThemesCount: installedThemes.length,
          isProcessing: isProcessing
        });
      })
      .catch(error => sendResponse({ 
        error: error.message 
      }));
    
    return true;
  }

  if (request.action === 'saveCredentials') {
    spotifyAuth.saveCredentials(request.clientId, request.clientSecret)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ 
        success: false, 
        message: error.message 
      }));
    return true;
  }

  if (request.action === 'clearAuth') {
    spotifyAuth.clearAuth()
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ 
        success: false, 
        message: error.message 
      }));
    return true;
  }

  if (request.action === 'openWebStore') {
    themeManager.openChromeWebStoreThemes(request.searchTerm);
    sendResponse({ success: true });
    return true;
  }
});

console.log('Spotify Theme Changer service worker initialized');
