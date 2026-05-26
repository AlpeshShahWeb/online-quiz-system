const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const db = require('../models');
const config = require('../config');

class CertificateService {
  async generateCertificate(resultId) {
    const result = await db.Result.findByPk(resultId, {
      include: [
        { model: db.Exam, as: 'exam', include: [{ model: db.Subject, as: 'subject' }] },
        { model: db.Student, as: 'student', include: [{ model: db.User, as: 'user' }, { model: db.Institute, as: 'institute' }] },
      ],
    });

    if (!result || !result.isPassed) throw new Error('Result not eligible for certificate');

    const verificationCode = uuidv4().substring(0, 12).toUpperCase();
    const certificateNumber = `CERT-${Date.now()}-${result.studentId}`;
    const verifyUrl = `${config.app.url}/verify/${verificationCode}`;

    const qrDataUrl = await QRCode.toDataURL(verifyUrl);
    const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

    const certDir = path.join(config.upload.path, 'certificates');
    if (!fs.existsSync(certDir)) fs.mkdirSync(certDir, { recursive: true });

    const fileName = `${certificateNumber}.pdf`;
    const filePath = path.join(certDir, fileName);

    await new Promise((resolve, reject) => {
      const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 50 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).stroke('#1e3a8a');
      doc.rect(35, 35, doc.page.width - 70, doc.page.height - 70).stroke('#3b82f6');

      doc.fontSize(28).fillColor('#1e3a8a').text('CERTIFICATE OF ACHIEVEMENT', { align: 'center' });
      doc.moveDown();
      doc.fontSize(14).fillColor('#64748b').text('This is to certify that', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(24).fillColor('#0f172a').text(result.student.user.getFullName(), { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(14).fillColor('#64748b').text(`has successfully completed the examination`, { align: 'center' });
      doc.fontSize(18).fillColor('#1e3a8a').text(result.exam.title, { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(14).text(`Subject: ${result.exam.subject?.name || 'N/A'} | Grade: ${result.grade} | Score: ${result.percentage}%`, { align: 'center' });

      doc.image(qrBuffer, doc.page.width - 180, doc.page.height - 150, { width: 80 });
      doc.fontSize(10).fillColor('#94a3b8').text(`Certificate No: ${certificateNumber}`, 60, doc.page.height - 100);
      doc.text(`Verification: ${verificationCode}`, 60, doc.page.height - 85);
      doc.text('Authorized Digital Signature', 60, doc.page.height - 60);

      doc.end();
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    const [certificate] = await db.Certificate.findOrCreate({
      where: { resultId },
      defaults: {
        studentId: result.studentId,
        examId: result.examId,
        certificateNumber,
        verificationCode,
        qrCode: verifyUrl,
        filePath: `/uploads/certificates/${fileName}`,
        issuedAt: new Date(),
      },
    });

    return certificate;
  }

  async verifyCertificate(code) {
    return db.Certificate.findOne({
      where: { verificationCode: code },
      include: [
        { model: db.Student, as: 'student', include: [{ model: db.User, as: 'user' }] },
        { model: db.Exam, as: 'exam' },
        { model: db.Result, as: 'result' },
      ],
    });
  }
}

module.exports = new CertificateService();
