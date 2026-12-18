// Numbers in the report use the campaign currency, including cents only where needed.
export function budgetDisplay(spent, budget, currency) {
  const paid = Math.round(Number(spent) * 100);
  const total = Math.round(Number(budget) * 100);
  const code = ['CAD','USD','EUR','GBP','BRL'].includes(currency) ? currency : 'USD';
  function amount(cents) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency: code, currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2
    }).format(cents / 100);
  }
  const fraction = total ? paid / total : (paid > 0 ? 1 : 0);
  return {
    code,
    amounts: amount(paid) + ' / ' + amount(total),
    fraction: Math.min(1, fraction),
    caption: paid > total ? amount(paid - total) + ' over budget'
      : total ? amount(total - paid) + ' remaining' : 'No budget allocated'
  };
}

export const services = {
  'TikWM': 'https://www.tikwm.com/',
  'Return YouTube Dislike': 'https://returnyoutubedislike.com/'
};

export function viewStatus(sync) {
  if (!sync?.provider) return 'Manual views';
  const time = sync.synced_at && new Date(sync.synced_at).toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
  if (sync.failures) return time ? 'Update delayed · Last checked ' + time : 'Views unavailable · Retrying automatically';
  return time ? 'Views checked ' + time : 'Checking views…';
}
