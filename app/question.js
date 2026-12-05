export class Question {
  constructor(questionBuffer) {
    this.questionBuffer = questionBuffer;
    // label: <length + char> + null bytes
    // position of the "length of label"
    let pos = 0;
    const labels = [];

    while (true) {
      const len = this.questionBuffer.readUInt8(pos);

      if (len === 0) {
        break;
      }

      labels.push(
        this.questionBuffer.toString("ascii", pos + 1, pos + len + 1)
      );
      pos += len + 1;
    }

    this.name = labels.join(".");
    this.qtype = questionBuffer.readUInt16BE(pos + 1);
    this.qclass = questionBuffer.readUInt16BE(pos + 3);
    this.byteLength = pos + 5;
  }

  build() {
    return this.questionBuffer.subarray(0, this.byteLength);
  }
}
