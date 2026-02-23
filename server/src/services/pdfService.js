const PDFDocument = require('pdfkit');

const generatePdfBuffer = (title, content) =>
  new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      doc.fontSize(18).text(title, { underline: true });
      doc.moveDown();
      doc.fontSize(11).text(content || '', { lineGap: 4 });
      doc.end();
    } catch (error) {
      reject(error);
    }
  });

module.exports = { generatePdfBuffer };
