class SpotifyAPI {
  constructor(auth) {
    this.auth = auth;
    this.baseUrl = 'https://api.spotify.com/v1';
  }

  async makeRequest(endpoint, options = {}) {
    const token = await this.auth.getAccessToken();
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Spotify API error: ${response.status} ${errorText}`);
    }

    return await response.json();
  }

  async getAllPlaylists() {
    let allPlaylists = [];
    let offset = 0;
    const limit = 50;
    let hasMore = true;

    while (hasMore) {
      const data = await this.makeRequest(`/me/playlists?limit=${limit}&offset=${offset}`);
      
      if (data.items && data.items.length > 0) {
        allPlaylists = allPlaylists.concat(data.items);
        offset += data.items.length;
        hasMore = data.next !== null;
      } else {
        hasMore = false;
      }
    }

    console.log(`Fetched ${allPlaylists.length} playlists`);
    return allPlaylists;
  }

  async getPlaylistTracks(playlistId) {
    let allTracks = [];
    let offset = 0;
    const limit = 100;
    let hasMore = true;

    while (hasMore) {
      const data = await this.makeRequest(`/playlists/${playlistId}/tracks?limit=${limit}&offset=${offset}`);
      
      if (data.items && data.items.length > 0) {
        const validTracks = data.items.filter(item => item.track && item.track.artists && item.track.artists.length > 0);
        allTracks = allTracks.concat(validTracks);
        offset += data.items.length;
        hasMore = data.next !== null;
      } else {
        hasMore = false;
      }
    }

    console.log(`Fetched ${allTracks.length} tracks from playlist ${playlistId}`);
    return allTracks;
  }

  getRandomPlaylist(playlists) {
    if (!playlists || playlists.length === 0) {
      throw new Error('No playlists available');
    }
    const randomIndex = Math.floor(Math.random() * playlists.length);
    return playlists[randomIndex];
  }

  getRandomTrack(tracks) {
    if (!tracks || tracks.length === 0) {
      throw new Error('No tracks available');
    }
    const randomIndex = Math.floor(Math.random() * tracks.length);
    return tracks[randomIndex];
  }

  getArtistName(track) {
    if (track && track.track && track.track.artists && track.track.artists.length > 0) {
      return track.track.artists[0].name;
    }
    throw new Error('Invalid track data');
  }

  getAllArtistNames(track) {
    if (track && track.track && track.track.artists && track.track.artists.length > 0) {
      return track.track.artists.map(artist => artist.name);
    }
    return [];
  }

  getTrackName(track) {
    if (track && track.track && track.track.name) {
      return track.track.name;
    }
    return 'Unknown Track';
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SpotifyAPI;
}
