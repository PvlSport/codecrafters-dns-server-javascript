import dgram from "node:dgram";

import { Answer } from "./answer.js";
import { DnsHeader } from "./dns-header.js";
import { Question } from "./question.js";

const udpSocket = dgram.createSocket("udp4");

udpSocket.bind(2053, "127.0.0.1");

udpSocket.on("message", (buf, rinfo) => {
  try {
    const dnsHeader = new DnsHeader(buf);

    const questions = [];
    const answers = [];
    let offset = 12;

    while (questions.length < dnsHeader.qdcount) {
      const question = new Question(buf, offset);
      offset += question.byteLength;
      questions.push(question.build());

      const answer = new Answer({
        name: question.name,
        qtype: question.qtype,
        qclass: question.qclass,
        ttl: 60,
        rdlength: 4,
        rdata: Buffer.from([172, 66, 144, 113]),
      });

      answers.push(answer.build());
    }

    const response = Buffer.concat([
      dnsHeader.toBuffer(),
      ...questions,
      ...answers,
    ]);

    udpSocket.send(response, rinfo.port, rinfo.address);
  } catch (error) {
    console.error(`Error receiving data: ${error}`);
  }
});

udpSocket.on("error", (err) => {
  console.error(`Error: ${err}`);
});
