import express from 'express';
import path from 'path';
import fs from 'fs';
import { getPool } from '../config/db.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// List all uploaded documents with search & filter (Clerk, Admin, Principal)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, document_type, verified, search } = req.query;
    const pool = getPool();

    let query = `
      SELECT d.*, s.first_name, s.last_name, s.roll_no, s.department, s.course
      FROM student_documents d
      LEFT JOIN students s ON d.student_id = s.student_id
      WHERE 1=1
    `;
    const params = [];

    if (student_id) {
      query += ` AND d.student_id = ?`;
      params.push(student_id);
    }

    if (document_type && document_type !== 'All') {
      query += ` AND d.document_type = ?`;
      params.push(document_type);
    }

    if (verified !== undefined && verified !== 'All') {
      query += ` AND d.verified = ?`;
      params.push(verified === 'true' || verified === '1');
    }

    if (search) {
      query += ` AND (d.document_name LIKE ? OR d.file_name LIKE ? OR s.first_name LIKE ? OR s.last_name LIKE ? OR s.roll_no LIKE ? OR d.student_id LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s, s, s, s);
    }

    query += ' ORDER BY d.id DESC';

    const [documents] = await pool.query(query, params);
    res.json({ success: true, count: documents.length, documents });
  } catch (error) {
    console.error('Fetch documents error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Upload student document (Clerk, Admin)
router.post('/upload', authenticateToken, authorizeRoles('admin', 'clerk'), upload.single('document'), async (req, res) => {
  try {
    const pool = getPool();
    const { student_id, document_name, document_type } = req.body;

    if (!student_id || !document_name || !document_type) {
      return res.status(400).json({
        success: false,
        message: 'Student ID, Document Name, and Document Type are required.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a file to upload (PDF, JPG, PNG, DOC).'
      });
    }

    // Verify student exists
    const [students] = await pool.query('SELECT * FROM students WHERE student_id = ?', [student_id]);
    if (students.length === 0) {
      return res.status(404).json({ success: false, message: `No student found with ID: ${student_id}` });
    }

    const filePath = `/uploads/documents/${req.file.filename}`;
    const uploadedBy = req.user ? `${req.user.name} (${req.user.role})` : 'Clerk Office';

    const [result] = await pool.query(`
      INSERT INTO student_documents (
        student_id, document_name, document_type, file_path, file_name,
        file_size, mime_type, uploaded_by, verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)
    `, [
      student_id,
      document_name,
      document_type,
      filePath,
      req.file.originalname,
      req.file.size,
      req.file.mimetype,
      uploadedBy
    ]);

    res.status(201).json({
      success: true,
      message: 'Student document uploaded and verified successfully',
      documentId: result.insertId,
      filePath
    });
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Toggle document verification
router.put('/:id/verify', authenticateToken, authorizeRoles('admin', 'clerk', 'principal'), async (req, res) => {
  try {
    const { id } = req.params;
    const { verified } = req.body;
    const pool = getPool();

    await pool.query('UPDATE student_documents SET verified = ? WHERE id = ?', [Boolean(verified), id]);
    res.json({ success: true, message: `Document verification status updated to ${verified}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete document
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'clerk'), async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [docs] = await pool.query('SELECT * FROM student_documents WHERE id = ?', [id]);
    if (docs.length === 0) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Delete record from database
    await pool.query('DELETE FROM student_documents WHERE id = ?', [id]);

    res.json({ success: true, message: 'Document removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
