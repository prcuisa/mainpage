/**
 * Minimal PDF writer for turning carousel slides into one document (a LinkedIn
 * "document" post). Each image becomes one page at its own size; images are
 * re-encoded to JPEG in the browser so they can be embedded as-is (DCTDecode).
 */

const enc = new TextEncoder();

/** PNG/any image blob → JPEG bytes and pixel size, drawn on a white background. */
async function toJpeg(blob: Blob, quality = 0.92) {
  const bmp = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0);
  bmp.close();
  const jpeg = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("JPEG encode failed"))), "image/jpeg", quality)
  );
  return { data: new Uint8Array(await jpeg.arrayBuffer()), w: canvas.width, h: canvas.height };
}

/** PDF text string: UTF-16BE with BOM, hex-encoded, so any title is safe. */
function pdfText(s: string) {
  let hex = "FEFF";
  for (const ch of s) {
    const cp = ch.codePointAt(0)!;
    const units = cp > 0xffff ? [0xd800 + ((cp - 0x10000) >> 10), 0xdc00 + ((cp - 0x10000) & 0x3ff)] : [cp];
    for (const u of units) hex += u.toString(16).padStart(4, "0").toUpperCase();
  }
  return `<${hex}>`;
}

/**
 * Build a PDF with one page per image. Pages are sized at 72 dpi of the pixel size
 * scaled by 0.75 (1080 px → 810 pt), the same physical size browsers print 96-dpi pixels at.
 */
export async function imagesToPdf(images: Blob[], { title = "", author = "" } = {}) {
  const pics = [];
  for (const img of images) pics.push(await toJpeg(img));

  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let size = 0;
  const push = (chunk: string | Uint8Array) => {
    const bytes = typeof chunk === "string" ? enc.encode(chunk) : chunk;
    parts.push(bytes);
    size += bytes.length;
  };
  const obj = (id: number, body: string | (string | Uint8Array)[]) => {
    offsets[id] = size;
    push(`${id} 0 obj\n`);
    for (const c of Array.isArray(body) ? body : [body]) push(c);
    push("\nendobj\n");
  };

  // 1 catalog, 2 pages, 3 info, then 3 objects per page: page, content, image.
  const pageId = (i: number) => 4 + i * 3;
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Count ${pics.length} /Kids [${pics.map((_, i) => `${pageId(i)} 0 R`).join(" ")}] >>`);
  obj(3, `<< /Title ${pdfText(title)} /Author ${pdfText(author)} /Producer (PRCUISA Carousel Studio) >>`);

  pics.forEach((p, i) => {
    const id = pageId(i);
    const w = +(p.w * 0.75).toFixed(2);
    const h = +(p.h * 0.75).toFixed(2);
    const draw = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
    obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    obj(id + 1, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
    obj(id + 2, [
      `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.data.length} >>\nstream\n`,
      p.data,
      "\nendstream",
    ]);
  });

  const count = 4 + pics.length * 3;
  const xref = size;
  let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let id = 1; id < count; id++) table += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  push(table);
  push(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  return new Blob(parts, { type: "application/pdf" });
}
