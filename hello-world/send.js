const rabbit = require("rabbitmq-stream-js-client");

(async () => {
  const streamName = "hello-nodejs-stream";

  console.log("Connecting...");
  const client = await rabbit.connect({
    hostname: "localhost",
    port: 5552,
    username: "guest",
    password: "guest",
    vhost: "/",
  })

  console.log("Making sure the stream exists...");
  const streamSizeRetention = 5 * 1e9;
  await client.createStream({ stream: streamName, arguments: { "max-length-bytes": streamSizeRetention } });

  const publisher = await client.declarePublisher({ stream: streamName });

  console.log("Sending a message...");
  await publisher.send(Buffer.from("Test message"));

  console.log("Closing the connection");
  await client.close();
})()
  .then(() => console.log("done!"))
  .catch((res) => {
    console.log("Error in publishing message!", res);
    process.exit(-1);
  })
