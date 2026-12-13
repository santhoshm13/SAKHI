import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

export interface GeneratedPdf {
  blob: Blob;
  url: string;
}

/**
 * Renders the given report DOM element into a multi-page A4 PDF Blob.
 * Uses html2canvas-pro so all 9 Indian language Unicode scripts (Odia, Tamil,
 * Hindi, Telugu, Malayalam, Kannada, Bengali, Marathi, English) render accurately.
 */
export async function generateReportPdf(element: HTMLElement): Promise<GeneratedPdf> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
    windowWidth: element.scrollWidth,
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const marginX = 10;
  const marginTop = 10;
  const marginBottom = 14; // space for page number footer
  const contentWidth = pageWidth - marginX * 2; // 190mm
  const contentHeight = pageHeight - marginTop - marginBottom; // 273mm

  const pxPerMm = canvas.width / contentWidth;
  const sliceHeightPx = Math.floor(contentHeight * pxPerMm);
  const totalPages = Math.max(1, Math.ceil(canvas.height / sliceHeightPx));

  for (let page = 0; page < totalPages; page++) {
    if (page > 0) pdf.addPage();

    const sy = page * sliceHeightPx;
    const sh = Math.min(sliceHeightPx, canvas.height - sy);

    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = canvas.width;
    pageCanvas.height = sh;
    const ctx = pageCanvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);
    }

    const imgData = pageCanvas.toDataURL("image/jpeg", 0.94);
    const imgHeightMm = sh / pxPerMm;
    pdf.addImage(imgData, "JPEG", marginX, marginTop, contentWidth, imgHeightMm, undefined, "FAST");

    // Subtle A4 page number footer
    pdf.setFontSize(9);
    pdf.setTextColor(74, 42, 82); // #4a2a52
    pdf.text(`Page ${page + 1} of ${totalPages}`, pageWidth - marginX, pageHeight - 6, {
      align: "right",
    });
  }

  const blob = pdf.output("blob");
  const url = URL.createObjectURL(blob);
  return { blob, url };
}

/** Triggers a direct browser download for a generated PDF Blob URL. */
export function downloadPdfBlob(url: string, filename = "SAKHI_Health_Report.pdf") {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
