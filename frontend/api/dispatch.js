const { guard, dispatchHandler } = require('./_lib/mail');

module.exports = guard(dispatchHandler);
