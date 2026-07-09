export function formatCurrency(value) {
    const amount = Number(value) || 0;
    return `£${amount.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`;
  }