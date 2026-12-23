/** Where the site keeps the PDF of a unit's revision sheet. scripts/make-pdfs.mjs makes the files. */
export const pdfPath = (unit: number) => `/pdf/unit-${unit}-revision-sheet.pdf`;
