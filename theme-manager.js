class ThemeManager {
  constructor() {
    this.CHROME_WEB_STORE_SEARCH_URL = 'https://chromewebstore.google.com/search/';
    this.LAST_THEME_KEY = 'last_applied_theme';
  }

  async searchAndApplyTheme(artistName) {
    try {
      console.log(`Searching for theme: ${artistName}`);
      
      // Search Chrome Web Store for themes
      const themeId = await this.searchChromeWebStore(artistName);
      
      if (themeId) {
        await this.applyTheme(themeId, artistName);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error(`Error searching/applying theme for ${artistName}:`, error);
      return false;
    }
  }

  async searchChromeWebStore(artistName) {
    const extensions = await chrome.management.getAll();
    const themes = extensions.filter(ext => ext.type === 'theme');
    const searchTerm = artistName.toLowerCase();
    const matchingTheme = themes.find(theme => 
      theme.name.toLowerCase().includes(searchTerm) ||
      (theme.description && theme.description.toLowerCase().includes(searchTerm))
    );
    
    if (matchingTheme) {
      console.log(`Found matching theme: ${matchingTheme.name}`);
      return matchingTheme.id;
    }
    
    console.log(`No theme found for: ${artistName}`);
    return null;
  }

  async applyTheme(themeId, artistName) {
    try {
      await chrome.management.setEnabled(themeId, true);
      await chrome.storage.local.set({
        [this.LAST_THEME_KEY]: {
          themeId: themeId,
          artistName: artistName,
          appliedAt: new Date().toISOString()
        }
      });
      
      console.log(`Successfully applied theme for: ${artistName}`);
    } catch (error) {
      console.error(`Error applying theme ${themeId}:`, error);
      throw error;
    }
  }

  async getLastTheme() {
    const result = await chrome.storage.local.get([this.LAST_THEME_KEY]);
    return result[this.LAST_THEME_KEY] || null;
  }

  async findAndApplyThemeFromArtists(artistNames) {
    for (const artistName of artistNames) {
      const success = await this.searchAndApplyTheme(artistName);
      if (success) {
        return { success: true, artistName };
      }
    }
    return { success: false, artistName: null };
  }

  openChromeWebStoreThemes(searchTerm = '') {
    const url = searchTerm 
      ? `https://chromewebstore.google.com/search/${encodeURIComponent(searchTerm + ' theme')}`
      : 'https://chromewebstore.google.com/category/themes';
    chrome.tabs.create({ url });
  }

  async getInstalledThemes() {
    const extensions = await chrome.management.getAll();
    return extensions.filter(ext => ext.type === 'theme');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ThemeManager;
}
