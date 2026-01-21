class SpotifyAuth {
  constructor() {
    this.TOKEN_KEY = 'spotify_access_token';
    this.TOKEN_EXPIRY_KEY = 'spotify_token_expiry';
    this.CLIENT_ID_KEY = 'spotify_client_id';
    this.CLIENT_SECRET_KEY = 'spotify_client_secret';
  }

  async getAccessToken() {
    const cachedToken = await this.getCachedToken();
    if (cachedToken) {
      return cachedToken;
    }

    // Token expired or doesn't exist, fetch new one
    return await this.fetchNewToken();
  }

  async getCachedToken() {
    const result = await chrome.storage.local.get([this.TOKEN_KEY, this.TOKEN_EXPIRY_KEY]);
    const token = result[this.TOKEN_KEY];
    const expiry = result[this.TOKEN_EXPIRY_KEY];

    if (!token || !expiry) {
      return null;
    }

    const now = Date.now();
    const bufferTime = 5 * 60 * 1000;
    if (now < expiry - bufferTime) {
      return token;
    }

    return null;
  }

  async fetchNewToken() {
    const credentials = await this.getCredentials();
    if (!credentials.clientId || !credentials.clientSecret) {
      throw new Error('Spotify credentials not configured. Please set Client ID and Client Secret in the extension settings.');
    }

    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret
    });

    try {
      const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get access token: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      await this.cacheToken(data.access_token, data.expires_in);
      
      return data.access_token;
    } catch (error) {
      console.error('Error fetching Spotify token:', error);
      throw error;
    }
  }

  async cacheToken(token, expiresIn) {
    const expiryTime = Date.now() + (expiresIn * 1000);
    await chrome.storage.local.set({
      [this.TOKEN_KEY]: token,
      [this.TOKEN_EXPIRY_KEY]: expiryTime
    });
  }

  async getCredentials() {
    const result = await chrome.storage.local.get([this.CLIENT_ID_KEY, this.CLIENT_SECRET_KEY]);
    return {
      clientId: result[this.CLIENT_ID_KEY],
      clientSecret: result[this.CLIENT_SECRET_KEY]
    };
  }

  async saveCredentials(clientId, clientSecret) {
    await chrome.storage.local.set({
      [this.CLIENT_ID_KEY]: clientId,
      [this.CLIENT_SECRET_KEY]: clientSecret
    });
    await chrome.storage.local.remove([this.TOKEN_KEY, this.TOKEN_EXPIRY_KEY]);
  }

  async clearAuth() {
    await chrome.storage.local.remove([
      this.TOKEN_KEY,
      this.TOKEN_EXPIRY_KEY,
      this.CLIENT_ID_KEY,
      this.CLIENT_SECRET_KEY
    ]);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SpotifyAuth;
}
