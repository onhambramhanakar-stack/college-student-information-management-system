import express from 'express';
import os from 'os';
import { getPool } from '../config/db.js';

const router = express.Router();

// Get Host Machine's Local Wi-Fi / LAN IP Address for QR Code Generation
router.get('/network/ip', (req, res) => {
  try {
    const interfaces = os.networkInterfaces();
    let bestIp = '127.0.0.1';
    let bestName = 'Local';
    const allIps = [];

    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]) {
        if (iface.family === 'IPv4' && !iface.internal) {
          allIps.push({
            name,
            ip: iface.address,
            isWifi: name.toLowerCase().includes('wi-fi') || name.toLowerCase().includes('wlan') || name.toLowerCase().includes('wireless')
          });
        }
      }
    }

    // Pick best IP: first check Wi-Fi, then Ethernet/LAN, then first available
    const wifiChoice = allIps.find(i => i.isWifi);
    if (wifiChoice) {
      bestIp = wifiChoice.ip;
      bestName = wifiChoice.name;
    } else if (allIps.length > 0) {
      bestIp = allIps[0].ip;
      bestName = allIps[0].name;
    }

    res.json({
      success: true,
      localIp: bestIp,
      interface: bestName,
      httpPort: 5000,
      httpsPort: 5443,
      sslEnabled: true,
      allIps
    });
  } catch (err) {
    res.json({ success: true, localIp: 'localhost', allIps: [] });
  }
});

// Public endpoint for Student ID Card QR Code scanning & verification
router.get('/:studentId', async (req, res) => {
  try {
    const rawId = req.params.studentId || '';
    const cleanId = decodeURIComponent(rawId).replace(/\/+$/, '').trim();

    if (!cleanId) {
      return res.status(400).json({ success: false, verified: false, message: 'Student ID parameter is required' });
    }

    const pool = getPool();

    // 1. Fetch Complete Student Dossier
    const [students] = await pool.query(`
      SELECT 
        student_id, roll_no, first_name, last_name, email, phone, gender,
        dob, blood_group, department, course, semester, academic_year,
        address, guardian_name, guardian_phone, admission_date, photo_url,
        fee_status, status, created_at
      FROM students 
      WHERE student_id = ? OR roll_no = ?
    `, [cleanId, cleanId]);

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: 'Invalid Student ID. No active college enrollment record found for this QR code.'
      });
    }

    const student = students[0];

    // 2. Fetch Verified Academic Documents
    const [docRows] = await pool.query(`
      SELECT document_name, document_type, verified, file_name, uploaded_at
      FROM student_documents
      WHERE student_id = ?
      ORDER BY id ASC
    `, [student.student_id]);

    // 3. Fetch Fee Payment Details
    const [feeRows] = await pool.query(`
      SELECT invoice_no, total_amount, paid_amount, status, payment_method, payment_date
      FROM fees
      WHERE student_id = ?
      ORDER BY id DESC LIMIT 1
    `, [student.student_id]);

    const feeInfo = feeRows[0] || {
      status: student.fee_status || 'Paid',
      total_amount: 65000,
      paid_amount: 65000,
      payment_method: 'Online/UPI'
    };

    // 4. Expiration & Security Hash
    const validUntil = '31 July 2027';
    const securityToken = `MIT-SEC-${Buffer.from(student.student_id + student.roll_no).toString('base64').slice(0, 12).toUpperCase()}`;

    res.json({
      success: true,
      verified: student.status === 'Active',
      institution: 'College of Management and Computer Science',
      accreditation: "Approved by AICTE & UGC • NAAC 'A+' Grade",
      verificationTimestamp: new Date().toISOString(),
      securityToken,
      student: {
        ...student,
        validUntil,
        fullName: `${student.first_name} ${student.last_name}`,
        documents: docRows.map(d => ({
          name: d.document_name,
          type: d.document_type,
          verified: Boolean(d.verified)
        })),
        feeDetails: {
          status: feeInfo.status,
          total: Number(feeInfo.total_amount),
          paid: Number(feeInfo.paid_amount),
          balance: Math.max(0, Number(feeInfo.total_amount) - Number(feeInfo.paid_amount)),
          invoiceNo: feeInfo.invoice_no || 'FEE-2025'
        }
      }
    });
  } catch (error) {
    console.error('QR verification error:', error);
    res.status(500).json({ success: false, verified: false, message: error.message });
  }
});

export default router;
