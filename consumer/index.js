const { Kafka } = require('kafkajs');
const log4js = require('log4js');

// log4js config
log4js.configure({
  appenders: {
    out: {
      type: 'stdout',
      layout: {
        type: 'pattern',
        pattern: '{"timestamp":"%d","level":"%p","message":"%m"}'
      }
    }
  },
  categories: { default: { appenders: ['out'], level: 'info' } }
});

const logger = log4js.getLogger();

(async () => {
  try {
    const kafka = new Kafka({
      clientId: 'cdc-consumer',
      brokers: [process.env.KAFKA_BROKER || 'kafka:9092']
    });

    const consumer = kafka.consumer({ 
      groupId: 'cdc-group',
      retry: {
        retries: 10,
        initialRetryTime: 300,
        factor: 0.2
      }
    });

    await consumer.connect();
    await consumer.subscribe({ topic: process.env.KAFKA_TOPIC || 'cdc.users', fromBeginning: true });

    logger.info(`✅ Connected to Kafka, listening on topic ${process.env.KAFKA_TOPIC || 'cdc.users'}`);

    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const event = JSON.parse(message.value.toString());
          const row = event.data ? event.data[0] : null;

          const logEntry = {
            timestamp: new Date().toISOString(),
            userId: row ? row.id : null,
            action: event.type || 'unknown',
            ip: "db-change" // כי אין כתובת IP באירועי CDC
          };

          logger.info(JSON.stringify(logEntry));
        } catch (err) {
          logger.error(`❌ Failed to parse CDC message: ${err.message}`);
        }
      }
    });
  } catch (err) {
    logger.error(`❌ Kafka consumer error: ${err.message}`);
    process.exit(1);
  }
})();
