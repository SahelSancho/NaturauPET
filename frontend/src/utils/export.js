import { jsPDF } from "jspdf"

export function exportPdf(title, lines, filename = "naturapet-documento.pdf") {
  const doc = new jsPDF()
  doc.setFillColor(86, 53, 45)
  doc.rect(0, 0, 210, 24, "F")
  doc.setTextColor(254, 184, 5)
  doc.setFontSize(18)
  doc.text("NaturauPET", 14, 16)
  doc.setTextColor(46, 37, 34)
  doc.setFontSize(16)
  doc.text(title, 14, 36)
  doc.setFontSize(10)
  let y = 48
  lines.forEach((line) => {
    const wrapped = doc.splitTextToSize(String(line), 180)
    if (y + wrapped.length * 6 > 285) {
      doc.addPage()
      y = 20
    }
    doc.text(wrapped, 14, y)
    y += wrapped.length * 6 + 2
  })
  doc.save(filename)
}

export function printHtml(title, html) {
  const win = window.open("", "_blank", "width=900,height=700")
  if (!win) throw new Error("Permita pop-ups para imprimir.")
  win.document.write(
    `<!doctype html><html><head><title>${title}</title><style>body{font-family:Arial;padding:24px;color:#2e2522}h1{color:#56352d}.label{border:1px solid #222;padding:18px;width:320px;margin:12px;display:inline-block;vertical-align:top}.line{border-top:1px dashed #777;margin:10px 0}@media print{button{display:none}}</style></head><body>${html}<script>window.onload=()=>window.print()</script></body></html>`,
  )
  win.document.close()
}
