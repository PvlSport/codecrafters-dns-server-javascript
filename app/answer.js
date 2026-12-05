export class Answer {
  constructor({ name, qtype, qclass, ttl, rdlength, rdata }) {
    this.name = name;
    this.qclass = qclass;
    this.qtype = qtype;
    this.ttl = ttl;
    this.rdata = rdata;
    this.rdlength = rdlength;
  }

  build() {
    const buf = [];

    // Encode name
    const nameParts = this.name.split(".");
    const nameBufs = [];

    for (const part of nameParts) {
      nameBufs.push(Buffer.from([part.length]), Buffer.from(part));
    }

    nameBufs.push(Buffer.from([0]));
    buf.push(Buffer.concat(nameBufs));

    // Encode qtype
    const typeBuf = Buffer.alloc(2);
    typeBuf.writeUInt16BE(this.qtype, 0);
    buf.push(typeBuf);

    // Encode qclass
    const classBuf = Buffer.alloc(2);
    classBuf.writeUInt16BE(this.qclass, 0);
    buf.push(typeBuf);

    // Encode ttl
    const ttlBuf = Buffer.alloc(4);
    ttlBuf.writeUInt16BE(this.rdlength, 0);
    buf.push(ttlBuf);

    // Encode rdlength
    const rdlengthBuf = Buffer.alloc(4);
    rdlengthBuf.writeUInt16BE(this.rdlength, 0);

    // RDATA should already be a buffer (in theory)
    buf.push(rdlengthBuf, this.rdata);

    return Buffer.concat(buf);
  }
}
