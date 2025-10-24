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

  console.log("Creating the publisher...");
  const publisher = await client.declarePublisher({ stream: streamName });

  const messageCount = 100;
  console.log(`Publishing ${messageCount} messages`);
  for (let i = 0; i < messageCount; i++) {
    const body = i === messageCount - 1 ? "marker" : `hello ${i}`;
    await publisher.send(Buffer.from(body));
  }

  console.log("Closing the connection");
  await client.close();
})()
  .catch((err) => console.log(`Error sending to stream`));
