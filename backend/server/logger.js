const log4js = require('log4js');

log4js.configure({
  appenders: {
    out: {
      type: 'stdout',
      layout: {
        type: 'pattern', // או json כמו בהמשך
        pattern: '{"timestamp":"%d","level":"%p","category":"%c","message":"%m"}'
      }
    }
  },
  categories: {
    default: { appenders: ['out'], level: 'info' }
  }
});

module.exports = log4js.getLogger();
