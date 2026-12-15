export const formatChartDate = (isoDate) => {
  if (!isoDate) {
    return '';
  }

  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) {
    return isoDate;
  }

  return `${day}-${month}-${year.slice(-2)}`;
};

export const periodToDays = (period) => {
  if (period === '15 days') {
    return 15;
  }
  if (period === '30 days') {
    return 30;
  }
  return 7;
};

export const getDefaultTrendRange = () => {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 30);

  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
};
