'use strict';

// ================== Multi-Platform H5 Publishing SDK Adapter ==================
// Abstracts itch.io, CrazyGames SDK v3, Poki SDK, GameDistribution SDK, and Web.
// Build pipeline injects window.__GAME_BUILD__ = { platform, defaultLang, offlineOnly, gdGameId }.
(function (global) {
  const buildCfg = Object.assign(
    { platform: 'web', defaultLang: 'auto', offlineOnly: false, gdGameId: '' },
    global.__GAME_BUILD__ || {}
  );

  let initialized = false;
  let gameplayActive = false;
  let adPlaying = false;
  let prevMutedBeforeAd = false;
  const muteListeners = [];

  function notifyMute(shouldMute) {
    adPlaying = Boolean(shouldMute);
    for (const fn of muteListeners) {
      try { fn(adPlaying); } catch (e) {}
    }
  }

  function hasCrazyGames() {
    return buildCfg.platform === 'crazygames' && global.CrazyGames && global.CrazyGames.SDK;
  }

  function hasPoki() {
    return buildCfg.platform === 'poki' && global.PokiSDK;
  }

  function hasGD() {
    return buildCfg.platform === 'gamedistribution' && global.gdsdk;
  }

  const GamePlatform = {
    get platform() { return buildCfg.platform; },
    get config() { return buildCfg; },
    get isAdPlaying() { return adPlaying; },

    isOfflineOnly() {
      return Boolean(buildCfg.offlineOnly);
    },

    onAudioMuteChange(cb) {
      if (typeof cb === 'function') muteListeners.push(cb);
    },

    async init() {
      if (initialized) return;
      initialized = true;
      try {
        if (hasCrazyGames() && typeof global.CrazyGames.SDK.init === 'function') {
          await global.CrazyGames.SDK.init();
        } else if (hasPoki() && typeof global.PokiSDK.init === 'function') {
          await global.PokiSDK.init();
        }
      } catch (e) {
        // Never block gameplay if external ad SDK fails or is ad-blocked.
      }
    },

    loadingFinished() {
      try {
        if (hasPoki() && typeof global.PokiSDK.gameLoadingFinished === 'function') {
          global.PokiSDK.gameLoadingFinished();
        }
      } catch (e) {}
    },

    gameplayStart() {
      if (gameplayActive) return;
      gameplayActive = true;
      try {
        if (hasCrazyGames() && global.CrazyGames.SDK.game) {
          global.CrazyGames.SDK.game.gameplayStart();
        } else if (hasPoki() && typeof global.PokiSDK.gameplayStart === 'function') {
          global.PokiSDK.gameplayStart();
        }
      } catch (e) {}
    },

    gameplayStop() {
      if (!gameplayActive) return;
      gameplayActive = false;
      try {
        if (hasCrazyGames() && global.CrazyGames.SDK.game) {
          global.CrazyGames.SDK.game.gameplayStop();
        } else if (hasPoki() && typeof global.PokiSDK.gameplayStop === 'function') {
          global.PokiSDK.gameplayStop();
        }
      } catch (e) {}
    },

    happytime() {
      try {
        if (hasCrazyGames() && global.CrazyGames.SDK.game) {
          global.CrazyGames.SDK.game.happytime();
        }
      } catch (e) {}
    },

    async showMidgameAd() {
      this.gameplayStop();
      if (hasCrazyGames() && global.CrazyGames.SDK.ad) {
        return new Promise((resolve) => {
          notifyMute(true);
          try {
            global.CrazyGames.SDK.ad.requestAd('midgame', {
              adStarted: () => notifyMute(true),
              adFinished: () => { notifyMute(false); resolve({ shown: true }); },
              adError: () => { notifyMute(false); resolve({ shown: false }); }
            });
          } catch (e) {
            notifyMute(false);
            resolve({ shown: false });
          }
        });
      }
      if (hasPoki() && typeof global.PokiSDK.commercialBreak === 'function') {
        notifyMute(true);
        try {
          await global.PokiSDK.commercialBreak();
          notifyMute(false);
          return { shown: true };
        } catch (e) {
          notifyMute(false);
          return { shown: false };
        }
      }
      if (hasGD() && typeof global.gdsdk.showAd === 'function') {
        notifyMute(true);
        try {
          await global.gdsdk.showAd();
          notifyMute(false);
          return { shown: true };
        } catch (e) {
          notifyMute(false);
          return { shown: false };
        }
      }
      return { shown: false };
    },

    async showRewardedAd() {
      this.gameplayStop();
      if (hasCrazyGames() && global.CrazyGames.SDK.ad) {
        return new Promise((resolve) => {
          notifyMute(true);
          try {
            global.CrazyGames.SDK.ad.requestAd('rewarded', {
              adStarted: () => notifyMute(true),
              adFinished: () => { notifyMute(false); resolve({ rewarded: true }); },
              adError: () => { notifyMute(false); resolve({ rewarded: false }); }
            });
          } catch (e) {
            notifyMute(false);
            resolve({ rewarded: false });
          }
        });
      }
      if (hasPoki() && typeof global.PokiSDK.rewardedBreak === 'function') {
        notifyMute(true);
        try {
          const ok = await global.PokiSDK.rewardedBreak();
          notifyMute(false);
          return { rewarded: Boolean(ok) };
        } catch (e) {
          notifyMute(false);
          return { rewarded: false };
        }
      }
      if (hasGD() && typeof global.gdsdk.showAd === 'function') {
        notifyMute(true);
        try {
          await global.gdsdk.showAd('rewarded');
          notifyMute(false);
          return { rewarded: true };
        } catch (e) {
          notifyMute(false);
          return { rewarded: false };
        }
      }
      return { rewarded: false };
    }
  };

  // GameDistribution global event hook
  if (buildCfg.platform === 'gamedistribution' && buildCfg.gdGameId) {
    global.GD_OPTIONS = {
      gameId: buildCfg.gdGameId,
      onEvent(event) {
        if (event.name === 'SDK_GAME_PAUSE') notifyMute(true);
        if (event.name === 'SDK_GAME_START') notifyMute(false);
      }
    };
  }

  global.GamePlatform = GamePlatform;
  // Auto-init safely on load
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => GamePlatform.init());
    } else {
      GamePlatform.init();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
