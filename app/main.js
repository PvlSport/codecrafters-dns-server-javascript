import dgram from "node:dgram";

import { Answer } from "./answer.js";
import { DnsHeader } from "./dns-header.js";
import { Question } from "./question.js";

const resolverIndex = process.argv.indexOf("--resolver");

const resolver =
  resolverIndex === -1 ? undefined : process.argv[resolverIndex + 1];

const [address, port] = resolver?.split(":") ?? [];
const UPSTREAM_TIMEOUT_MS = 5000;

const forwardQuestion = async (header, question) => {
  const upstreamSocket = dgram.createSocket("udp4");
  const queryHeader = Buffer.from(header);
  queryHeader.writeUInt16BE(1, 4);
  queryHeader.fill(0, 6);
  const query = Buffer.concat([queryHeader, question]);
  let timeout;

  try {
    // eslint-disable-next-line promise/avoid-new -- Adapt the UDP callback API to an awaited response.
    return await new Promise((resolve, reject) => {
      timeout = setTimeout(() => {
        reject(new Error("DNS resolver timed out"));
      }, UPSTREAM_TIMEOUT_MS);
      upstreamSocket.once("error", reject);
      upstreamSocket.once("message", resolve);
      upstreamSocket.send(query, Number(port), address, (error) => {
        if (error) {
          reject(error);
        }
      });
    });
  } finally {
    clearTimeout(timeout);
    upstreamSocket.close();
  }
};

const readAnswers = (packet) => {
  let offset = 12;
  const questionCount = packet.readUInt16BE(4);
  const answerCount = packet.readUInt16BE(6);
  const answers = [];

  for (let index = 0; index < questionCount; index += 1) {
    offset += new Question(packet, offset).byteLength;
  }

  for (let index = 0; index < answerCount; index += 1) {
    const record = new Question(packet, offset);
    offset += record.byteLength;
    const ttl = packet.readUInt16BE(offset);
    const rdlength = packet.readUInt16BE(offset + 4);
    offset += 6;

    if (offset + rdlength > packet.length) {
      throw new Error("Truncated DNS answer data");
    }

    const answer = new Answer({
      name: record.name,
      qtype: record.qtype,
      qclass: record.qclass,
      ttl,
      rdlength,
      rdata: packet.subarray(offset, offset + rdlength),
    });

    answers.push(answer.build());
    offset += rdlength;
  }

  return answers;
};

const udpSocket = dgram.createSocket("udp4");

udpSocket.bind(2053, "127.0.0.1");

udpSocket.on("message", async (buf, rinfo) => {
  try {
    const dnsHeader = new DnsHeader(buf);
    const questions = [];
    const answers = [];
    let offset = 12;

    while (questions.length < dnsHeader.qdcount) {
      const question = new Question(buf, offset);
      offset += question.byteLength;
      const questionBuffer = question.build();
      questions.push(questionBuffer);

      if (!resolver) {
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
    }

    if (resolver) {
      const responses = await Promise.all(
        questions.map((question) =>
          forwardQuestion(buf.subarray(0, 12), question)
        )
      );

      for (const response of responses) {
        answers.push(...readAnswers(response));
        dnsHeader.rcode = response[3] % 16;
      }
    }

    dnsHeader.ancount = answers.length;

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

udpSocket.on("error", (error) => {
  console.error(`Error: ${error}`);
});
