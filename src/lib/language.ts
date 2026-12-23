// The active translation lives in Google Translate's `googtrans` cookie.
export function readCurrentLang(): string {
  const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
  return match ? match[1] : "en";
}

// Cookies have no change event, so there is nothing to subscribe to.
export const noSubscribe = () => () => {};
