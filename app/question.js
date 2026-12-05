export class Question {
  constructor(questionBuffer) {
    this.questionBuffer = questionBuffer;
  }

  build() {
    // label: <length + char> + null bytes
    // position of the "length of label"
    let pos = 0;

    while (true) {
      const len = this.questionBuffer.readUInt8(pos);

      if (len === 0) {
        break;
      }

      pos += len + 1;
    }

    return Buffer.concat([
      ...this.questionBuffer.slice(0, pos + 1),
      0x00,
      0x01,
      0x00,
      0x01,
    ]);
  }
}
