/** True for an MP3 file: an ID3 tag, or an MPEG Layer III frame header at the start. */
export function isMp3(bytes: Uint8Array): boolean {
  const [b0 = 0, b1 = 0, b2 = 0] = bytes;
  const hasId3Tag = b0 === 0x49 && b1 === 0x44 && b2 === 0x33;
  const hasLayer3Frame = b0 === 0xff && (b1 & 0xe0) === 0xe0 && (b1 & 0x06) === 0x02;
  return hasId3Tag || hasLayer3Frame;
}
