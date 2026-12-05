import dgram from "node:dgram";

import { DnsHeader } from "./dns-header.js";

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log("Logs from your program will appear here!");

const udpSocket = dgram.createSocket("udp4");

udpSocket.bind(2053, "127.0.0.1");

udpSocket.on("message", (buf, rinfo) => {
  try {
    const dnsHeader = new DnsHeader({ id: 1234 });
    const response = dnsHeader.toBuffer();
    udpSocket.send(response, rinfo.port, rinfo.address);
  } catch (error) {
    console.log(`Error receiving data: ${error}`);
  }
});

udpSocket.on("error", (err) => {
  console.log(`Error: ${err}`);
});

udpSocket.on("listening", () => {
  const address = udpSocket.address();
  console.log(`Server listening ${address.address}:${address.port}`);
});
