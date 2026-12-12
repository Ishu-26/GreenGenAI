/**
 * Pure TypeScript minimal PDF generator for Demo Mode report downloads.
 * Generates a valid, spec-compliant PDF 1.4 document with Helvetica typography
 * without external dependencies or window.open popups.
 */
export function downloadSimplePdf(
  filename: string,
  title: string,
  subtitle: string,
  lines: string[]
): void {
  const escapePdfText = (text: string): string =>
    text
      .replace(/[^\x20-\x7E]/g, (ch) => {
        if (ch === "₂") return "2";
        if (ch === "—" || ch === "–") return "-";
        if (ch === "·") return "|";
        return " ";
      })
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");

  const streamCommands: string[] = [
    "BT",
    "/F2 18 Tf",
    "50 760 Td",
    `(${escapePdfText(title)}) Tj`,
    "/F1 10 Tf",
    "0 -20 Td",
    `(${escapePdfText(subtitle)}) Tj`,
    "0 -24 Td",
  ];

  lines.slice(0, 38).forEach((line) => {
    streamCommands.push(`(${escapePdfText(line)}) Tj`);
    streamCommands.push("0 -16 Td");
  });

  streamCommands.push("ET");
  const contentStream = streamCommands.join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  objects.forEach((obj) => {
    offsets.push(pdf.length);
    pdf += obj;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
