export class DnsHeader {
  constructor({
    id,
    qr = 1,
    opcode = 0,
    aa = 0,
    tc = 0,
    rd = 0,
    ra = 0,
    z = 0,
    rcode = 0,
    qdcount = 0,
    ancount = 0,
    nscount = 0,
    arcount = 0,
  } = {}) {
    if (!Number.isInteger(id)) {
      throw new TypeError("ID must be an integer.");
    }

    // Packet Identifier (16 bits): random ID for queries; responses echo the same ID.
    this.id = id;
    // Query/Response Indicator (1 bit): 1 for a reply packet, 0 for a question.
    this.qr = qr;
    // Operation Code (4 bits): the kind of query in the message.
    this.opcode = opcode;
    // Authoritative Answer (1 bit): 1 if the responding server owns the queried domain.
    this.aa = aa;
    // Truncation (1 bit): 1 if the message is larger than 512 bytes.
    this.tc = tc;
    // Recursion Desired (1 bit): sender sets 1 if the server should resolve recursively.
    this.rd = rd;
    // Recursion Available (1 bit): server sets 1 to indicate recursion is available.
    this.ra = ra;
    // Reserved (3 bits): used by DNSSEC queries; originally reserved for future use.
    this.z = z;
    // Response Code (4 bits): status of the response (0 = no error).
    this.rcode = rcode;
    // Question Count (16 bits): number of entries in the Question section.
    this.qdcount = qdcount;
    // Answer Record Count (16 bits): number of records in the Answer section.
    this.ancount = ancount;
    // Authority Record Count (16 bits): number of records in the Authority section.
    this.nscount = nscount;
    // Additional Record Count (16 bits): number of records in the Additional section.
    this.arcount = arcount;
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
