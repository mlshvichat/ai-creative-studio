export function initializeTelegram(onBack) {
  let app;
  const launchedByTelegram = /tgWebAppPlatform=/.test(location.hash);
  const applyInsets = () => {
    for (const edge of ['top','right','bottom','left']) {
      const inset = Number(app?.contentSafeAreaInset?.[edge]) || 0;
      const system = Number(app?.safeAreaInset?.[edge]) || 0;
      document.documentElement.style.setProperty('--tg-'+edge,Math.max(inset,system)+'px');
    }
  };
  function attach() {
    const sdk = globalThis.Telegram?.WebApp;
    if (app || !sdk || !(sdk.initData || launchedByTelegram)) return;
    app = sdk;
    app.ready();
    app.expand();
    app.setHeaderColor?.('#101013');
    app.setBackgroundColor?.('#101013');
    app.BackButton?.onClick(onBack);
    app.onEvent?.('safeAreaChanged',applyInsets);
    app.onEvent?.('contentSafeAreaChanged',applyInsets);
    applyInsets();
  }
  attach();
  document.querySelector('#telegram-sdk')?.addEventListener('load',attach,{once:true});
  return {
    back(show) {
      if (show) app?.BackButton?.show();
      else app?.BackButton?.hide();
    },
    success() { app?.HapticFeedback?.notificationOccurred('success'); }
  };
}
