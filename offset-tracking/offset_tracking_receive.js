const rabbit = require("rabbitmq-stream-js-client");

(async () => {
  const client = await rabbit.connect({
    hostname: "localhost",
    port: 5552,
    username: "guest",
    password: "guest",
    vhost: "/",
  });

  console.log("Making sure the stream exists...");
  const streamSizeRetention = 5 * 1e9;
  const streamName = "stream-offset-tracking-javascript";
  await client.createStream({ stream: streamName, arguments: { "max-length-bytes": streamSizeRetention } });

  const startFrom = rabbit.Offset.next();
  let firstOffset = startFrom.value;
  let lastOffset = startFrom.value;
  let messageCount = 0;

  console.log("Creating the consumer...");
  const consumer = await client.declareConsumer({ stream: streamName, offset: startFrom }, (message) => {
    messageCount++;
    if (messageCount === 1) {
      console.log("first message received");
      firstOffset = message.offset;
    }
    if (message.content.toString() === "marker") {
      console.log("marker found");
      lastOffset = message.offset;
      console.log(`Done consuming, first offset was ${firstOffset}, last offset was ${lastOffset}`);
    }
  });

  console.log(`Start consuming...`);
  await (new Promise((resolve) => setTimeout(resolve, 2000)));
})()
  .catch((err) => console.log(`Error with stream: ${err}`));
