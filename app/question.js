const COMPRESSION_PREFIX = 0xc0;
const POINTER_OFFSET_RANGE = 0x40_00;

export class Question {
  constructor(packetBuffer, offset = 12) {
    let position = offset;
    let questionEnd;
    const labels = [];
    const visited = new Set();

    while (true) {
      if (visited.has(position)) {
        throw new Error("DNS compression pointer cycle");
      }

      visited.add(position);
      const length = packetBuffer.readUInt8(position);

      if (length >= COMPRESSION_PREFIX) {
        questionEnd ??= position + 2;
        position = packetBuffer.readUInt16BE(position) % POINTER_OFFSET_RANGE;
        continue;
      }

      if (length === 0) {
        questionEnd ??= position + 1;
        break;
      }

      if (length > 63 || position + length + 1 > packetBuffer.length) {
        throw new Error("Invalid DNS label length");
      }

      labels.push(packetBuffer.subarray(position + 1, position + length + 1));
      position += length + 1;
    }

    this.labels = labels;
    this.name = labels.map((label) => label.toString("ascii")).join(".");
    this.qtype = packetBuffer.readUInt16BE(questionEnd);
    this.qclass = packetBuffer.readUInt16BE(questionEnd + 2);
    this.byteLength = questionEnd + 4 - offset;
  }

  build() {
    const buffers = [];

    for (const label of this.labels) {
      buffers.push(Buffer.from([label.length]), label);
    }

    const tail = Buffer.alloc(5);
    tail.writeUInt16BE(this.qtype, 1);
    tail.writeUInt16BE(this.qclass, 3);
    buffers.push(tail);

    return Buffer.concat(buffers);
  }
}
