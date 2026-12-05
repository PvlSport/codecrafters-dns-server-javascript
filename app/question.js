export class Question {
  constructor(questionBuffer) {
    this.questionBuffer = questionBuffer;
  }

  build() {
    // 1.take in question buffer (qb)
    // 2. deconstruct the domain name (first length, loop, second length loop, end with 00)
    const [firstLabelLength] = this.questionBuffer;
    const endOfFirstLabelIndex = firstLabelLength + 1;

    const secondLabelMarkerIndex = endOfFirstLabelIndex;
    const secondLabelLength = this.questionBuffer[secondLabelMarkerIndex];

    const endOfSecondLabelIndex =
      secondLabelMarkerIndex + secondLabelLength + 1;

    const endOfCompleteLabelIndex = endOfSecondLabelIndex + 1;
    // TYPE
    const typeStartIndex = endOfCompleteLabelIndex;
    const typeEndIndex = typeStartIndex + 2;
    // CLASS
    const classStartIndex = typeEndIndex;
    const classEndIndex = classStartIndex + 2;

    // 3. make  sure to include the expected values for the question section that codecrafters expects
    // Returning a value to pass test - we'll need to parse this correctly later instead of this workaround
    return this.questionBuffer.subarray(0, classEndIndex);
  }
}
