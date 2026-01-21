document.addEventListener('DOMContentLoaded', async () => {
  const clientIdInput = document.getElementById('client-id');
  const clientSecretInput = document.getElementById('client-secret');
  const saveCredentialsBtn = document.getElementById('save-credentials');
  const changeThemeBtn = document.getElementById('change-theme-btn');
  const browseThemesBtn = document.getElementById('browse-themes-btn');
  const configStatus = document.getElementById('config-status');
  const themesCount = document.getElementById('themes-count');
  const lastThemeContainer = document.getElementById('last-theme-container');
  const lastTheme = document.getElementById('last-theme');
  const resultSection = document.getElementById('result-section');
  const resultMessage = document.getElementById('result-message');

  await loadStatus();

  saveCredentialsBtn.addEventListener('click', saveCredentials);
  changeThemeBtn.addEventListener('click', changeTheme);
  browseThemesBtn.addEventListener('click', browseThemes);

  async function loadStatus() {
    try {
      const response = await sendMessageToBackground({ action: 'getStatus' });
      
      if (response.configured) {
        configStatus.textContent = '✓ Configured';
        configStatus.className = 'status-value status-success';
        changeThemeBtn.disabled = false;
      } else {
        configStatus.textContent = '✗ Not configured';
        configStatus.className = 'status-value status-error';
        changeThemeBtn.disabled = true;
      }

      if (response.installedThemesCount !== undefined) {
        themesCount.textContent = response.installedThemesCount;
        
        if (response.installedThemesCount === 0) {
          showMessage('warning', 'You have no themes installed. Install some themes from the Chrome Web Store first!');
        }
      }

      if (response.lastTheme) {
        lastThemeContainer.style.display = 'flex';
        const appliedDate = new Date(response.lastTheme.appliedAt).toLocaleString();
        lastTheme.textContent = `${response.lastTheme.artistName} (${appliedDate})`;
      }

    } catch (error) {
      console.error('Error loading status:', error);
      showMessage('error', 'Failed to load status');
    }
  }

  async function saveCredentials() {
    const clientId = clientIdInput.value.trim();
    const clientSecret = clientSecretInput.value.trim();

    if (!clientId || !clientSecret) {
      showMessage('error', 'Please enter both Client ID and Client Secret');
      return;
    }

    saveCredentialsBtn.disabled = true;
    saveCredentialsBtn.textContent = 'Saving...';

    try {
      const response = await sendMessageToBackground({
        action: 'saveCredentials',
        clientId: clientId,
        clientSecret: clientSecret
      });

      if (response.success) {
        showMessage('success', 'Credentials saved successfully!');
        clientSecretInput.value = '';
        await loadStatus();
      } else {
        showMessage('error', response.message || 'Failed to save credentials');
      }
    } catch (error) {
      console.error('Error saving credentials:', error);
      showMessage('error', 'Failed to save credentials');
    } finally {
      saveCredentialsBtn.disabled = false;
      saveCredentialsBtn.textContent = 'Save Credentials';
    }
  }

  async function changeTheme() {
    changeThemeBtn.disabled = true;
    changeThemeBtn.textContent = '🔄 Changing Theme...';
    hideMessage();

    try {
      const response = await sendMessageToBackground({ action: 'changeTheme' });

      if (response.success) {
        showMessage('success', 
          `✓ Theme changed successfully!\n` +
          `Playlist: ${response.playlist}\n` +
          `Track: ${response.track}\n` +
          `Artist: ${response.artist}`
        );
        await loadStatus();
      } else {
        showMessage('error', response.message || 'Failed to change theme');
        if (response.message && response.message.includes('No matching themes')) {
          setTimeout(() => {
            if (confirm('No matching themes found. Would you like to browse the Chrome Web Store to install more themes?')) {
              browseThemes();
            }
          }, 1000);
        }
      }
    } catch (error) {
      console.error('Error changing theme:', error);
      showMessage('error', 'An error occurred while changing the theme');
    } finally {
      changeThemeBtn.disabled = false;
      changeThemeBtn.textContent = '🎨 Change Theme Now';
    }
  }

  function browseThemes() {
    sendMessageToBackground({ 
      action: 'openWebStore',
      searchTerm: ''
    });
  }

  function sendMessageToBackground(message) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(response);
        }
      });
    });
  }

  function showMessage(type, text) {
    resultMessage.textContent = text;
    resultMessage.className = `message message-${type}`;
    resultSection.style.display = 'block';
  }

  function hideMessage() {
    resultSection.style.display = 'none';
  }
});
