const buildEventLocalDatetime = (date, time) => {
    const normalizedTime = time.length === 5 ? `${time}:00` : time;
    return `${date} ${normalizedTime}`;
  };

  module.exports = { buildEventLocalDatetime };
