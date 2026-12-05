import dgram from "node:dgram";

import { Answer } from "./answer.js";
import { DnsHeader } from "./dns-header.js";
import { Question } from "./question.js";

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log("Logs from your program will appear here!");

const udpSocket = dgram.createSocket("udp4");

udpSocket.bind(2053, "127.0.0.1");

udpSocket.on("message", (buf, rinfo) => {
  try {
    const dnsHeader = new DnsHeader({ id: 1234, qdcount: 1, ancount: 1 });

    const questionBuf = buf.subarray(12);
    const question = new Question(questionBuf);

    const answer = new Answer({
      name: "codecrafters.io",
      qtype: 1,
      qclass: 1,
      ttl: 60,
      rdlength: 4,
      rdata: Buffer.from([172, 66, 144, 113]),
    });

    const response = Buffer.concat([
      dnsHeader.toBuffer(),
      question.build(),
      answer.build(),
    ]);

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
