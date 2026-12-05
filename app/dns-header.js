export class DnsHeader {
  constructor(requestBuffer) {
    /* eslint-disable no-bitwise - DNS flags are packed into a 16-bit field. */
    // Packet Identifier
    this.id = requestBuffer.readUInt16BE(0);
    // Query/Response Indicator (1 = Response)
    this.qr = 1;
    // Extract OPCODE from the request
    this.opcode = (requestBuffer[2] >> 3) & 0x0f;
    // Authoritative Answer
    this.aa = 0;
    // Truncation
    this.tc = 0;
    // Mimic RD from the request
    this.rd = requestBuffer[2] & 0x01;
    // Recursion Available
    this.ra = 0;
    // Reserved
    this.z = 0;
    // Response Code: 0 (no error) if OPCODE is 0, else 4
    this.rcode = this.opcode === 0 ? 0 : 4;
    // Question Count
    this.qdcount = requestBuffer.readUInt16BE(4);
    // Answer Record Count
    this.ancount = this.qdcount;
    // Authority Record Count
    this.nscount = 0;
    // Additional Record Count
    this.arcount = 0;
    /* eslint-enable no-bitwise */
  }

  toBuffer() {
    /* STEPS:
    1. create a 12-byte buffer
    2. write the ID at offset 0
    3. build FLAGS from the shifted fields and write it at offset 2
    4. write the four counts at offsets 4, 6, 8, 10
    5. return the buffer
    */
    const headerBuffer = Buffer.alloc(12);
    headerBuffer.writeUInt16BE(this.id, 0);

    const flags = this._putFlags();
    headerBuffer.writeUInt16BE(flags, 2);
    headerBuffer.writeUInt16BE(this.qdcount, 4);
    headerBuffer.writeUInt16BE(this.ancount, 6);
    headerBuffer.writeUInt16BE(this.nscount, 8);
    headerBuffer.writeUInt16BE(this.arcount, 10);

    return headerBuffer;
  }

  _putFlags() {
    /* eslint-disable no-bitwise -- DNS flags are packed into a 16-bit field. */
    const qrBits = this.qr << 15;
    const opcodeBits = this.opcode << 11;
    const aaBits = this.aa << 10;
    const tcBits = this.tc << 9;
    const rdBits = this.rd << 8;
    const raBits = this.ra << 7;
    const zBits = this.z << 4;
    const rcodeBits = this.rcode;

    const flags =
      qrBits |
      opcodeBits |
      aaBits |
      tcBits |
      rdBits |
      raBits |
      zBits |
      rcodeBits;
    /* eslint-enable no-bitwise */

    return flags;
  }
}
