(function() {
  var PRIMARY_API = 'https://open.er-api.com/v6/latest/EUR';
  var FALLBACK_API = 'https://api.frankfurter.app/latest?from=EUR&to=TRY,USD,GBP,JPY';
  var TIMEOUT_MS = 4000;

  var currencies = {
    TRY: { code: 'TRY', symbol: '₺', decimals: 2 },
    EUR: { code: 'EUR', symbol: '€', decimals: 2 },
    USD: { code: 'USD', symbol: '$', decimals: 2 },
    GBP: { code: 'GBP', symbol: '£', decimals: 2 },
    JPY: { code: 'JPY', symbol: '¥', decimals: 0 }
  };

  function formatApiDateLabel(rawDateStr) {
    if (!rawDateStr) return '';
    var d = new Date(rawDateStr);
    if (isNaN(d.getTime())) return String(rawDateStr);
    return d.toISOString().slice(0, 10);
  }

  function fetchJsonWithTimeout(url, timeoutMs) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timerId = controller ? setTimeout(function() { controller.abort(); }, timeoutMs) : null;
    var options = { cache: 'no-store' };
    if (controller) options.signal = controller.signal;

    return fetch(url, options)
      .then(function(response) {
        if (timerId) clearTimeout(timerId);
        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }
        return response.json();
      })
      .catch(function(err) {
        if (timerId) clearTimeout(timerId);
        throw err;
      });
  }

  function parsePrimaryApi(data) {
    if (!data || data.result !== 'success' || !data.rates || typeof data.rates.TRY !== 'number') {
      throw new Error('Invalid primary API payload');
    }
    return {
      rates: data.rates,
      apiDate: formatApiDateLabel(data.time_last_update_utc)
    };
  }

  function parseFallbackApi(data) {
    if (!data || !data.rates || typeof data.rates.TRY !== 'number') {
      throw new Error('Invalid fallback API payload');
    }
    var normalized = Object.assign({ EUR: 1 }, data.rates);
    return {
      rates: normalized,
      apiDate: data.date || ''
    };
  }

  function fetchRates() {
    return fetchJsonWithTimeout(PRIMARY_API, TIMEOUT_MS)
      .then(parsePrimaryApi)
      .catch(function() {
        return fetchJsonWithTimeout(FALLBACK_API, TIMEOUT_MS).then(parseFallbackApi);
      });
  }

  window.TunaFx = {
    currencies: currencies,
    fetchRates: fetchRates
  };
})();
