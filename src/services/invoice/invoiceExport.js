import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'

async function renderCanvas(element) {
  return html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })
}

export const invoiceExport = {
  async toPdf(element, filename = 'invoice.pdf') {
    const canvas = await renderCanvas(element)
    const img = canvas.toDataURL('image/jpeg', 0.95)
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pageW = pdf.internal.pageSize.getWidth()
    const pageH = pdf.internal.pageSize.getHeight()
    const imgW = pageW
    const imgH = (canvas.height * pageW) / canvas.width
    let heightLeft = imgH
    let position = 0
    pdf.addImage(img, 'JPEG', 0, position, imgW, imgH)
    heightLeft -= pageH
    while (heightLeft > 0) {
      position = heightLeft - imgH
      pdf.addPage()
      pdf.addImage(img, 'JPEG', 0, position, imgW, imgH)
      heightLeft -= pageH
    }
    pdf.save(filename)
  },

  async toImage(element, filename, type = 'png') {
    const canvas = await renderCanvas(element)
    const mime = type === 'jpg' ? 'image/jpeg' : 'image/png'
    const data = canvas.toDataURL(mime, 0.95)
    const a = document.createElement('a')
    a.href = data
    a.download = filename
    a.click()
  },

  print(element) {
    const win = window.open('', '_blank', 'noopener,noreferrer,width=900,height=1200')
    if (!win) return
    win.document.write(`<!doctype html><html><head><title>Print</title>
      <style>
        @page { size: A4; margin: 12mm; }
        body { margin: 0; font-family: Georgia, 'Times New Roman', serif; color: #14181d; }
        img { max-width: 100%; }
      </style></head><body>${element.outerHTML}</body></html>`)
    win.document.close()
    setTimeout(() => {
      win.focus()
      win.print()
    }, 300)
  },

  whatsappShare({ phone, text }) {
    const clean = String(phone || '').replace(/[^\d+]/g, '')
    const url = `https://wa.me/${clean.replace(/^\+/, '')}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  },

  mailtoShare({ email, subject, body }) {
    window.location.href = `mailto:${email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  },

  qrUrl(data) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(data)}`
  },
}
