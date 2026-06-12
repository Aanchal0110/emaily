import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function downloadQuotationPDF(element: HTMLElement, filename: string) {
  // Clone element for clean PDF rendering
  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.top = '0';
  clone.style.width = '800px';
  clone.style.backgroundColor = '#ffffff';
  clone.style.color = '#000000';
  clone.style.borderRadius = '0';
  clone.style.border = 'none';
  clone.style.boxShadow = 'none';
  clone.style.overflow = 'visible';

  // Force all text to black/dark and backgrounds to white
  const allElements = clone.querySelectorAll('*');
  allElements.forEach((el) => {
    const htmlEl = el as HTMLElement;
    const computed = window.getComputedStyle(el);
    // Force text colors to readable dark
    const color = computed.color;
    if (color) {
      // Keep blue header row colors, force everything else dark
      htmlEl.style.color = '#1a1a1a';
    }
    // Force backgrounds to white except the blue header row
    const bg = computed.backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      // Preserve the blue table header
      if (!htmlEl.style.backgroundColor?.includes('199')) {
        const bgAttr = htmlEl.getAttribute('style') || '';
        if (!bgAttr.includes('hsl(199')) {
          htmlEl.style.backgroundColor = '#ffffff';
        }
      }
    }
    // Force border colors to light grey
    if (computed.borderColor) {
      htmlEl.style.borderColor = '#e5e5e5';
    }
  });

  // Fix table header text to white
  const thElements = clone.querySelectorAll('th');
  thElements.forEach((th) => {
    (th as HTMLElement).style.color = '#ffffff';
  });

  // Fix muted text to grey
  const mutedEls = clone.querySelectorAll('[class*="text-muted"]');
  mutedEls.forEach((el) => {
    (el as HTMLElement).style.color = '#666666';
  });

  document.body.appendChild(clone);

  try {
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      width: 800,
      windowWidth: 800,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    const pdfWidth = 210;
    const pdfHeight = 297;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    const pdf = new jsPDF('p', 'mm', 'a4');
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position -= pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(filename);
  } finally {
    document.body.removeChild(clone);
  }
}
