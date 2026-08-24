const express = require('express');
// const mongoose = require('mongoose');
const cors = require('cors');
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode');

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(cors());

// Global state for WhatsApp frontend linking
let currentQR = null;
let waStatus = 'INITIALIZING'; // INITIALIZING, QR_READY, AUTHENTICATED, CONNECTED, DISCONNECTED

// Initialize WhatsApp client
const waClient = new Client({
    authStrategy: new LocalAuth()
});

waClient.on('qr', async (qr) => {
    console.log('\n--- NEW QR CODE GENERATED ---');
    try {
        // Generate base64 data URI for the frontend
        currentQR = await qrcode.toDataURL(qr);
        waStatus = 'QR_READY';
    } catch (err) {
        console.error('Failed to generate QR base64', err);
    }
});

waClient.on('authenticated', () => {
    console.log('WhatsApp Authenticated!');
    waStatus = 'AUTHENTICATED';
    currentQR = null;
});

waClient.on('ready', () => {
    console.log('WhatsApp Client is ready! You can now send PDFs automatically.');
    waStatus = 'CONNECTED';
});

waClient.on('disconnected', (reason) => {
    console.log('WhatsApp was disconnected:', reason);
    waStatus = 'DISCONNECTED';
    currentQR = null;
});

waClient.initialize();

// Local file-based database is initialized in the models automatically.

// Routes
app.use('/api/products', require('./routes/products'));
// app.use('/api/invoices', require('./routes/invoices')); // Added as sample logic

const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend')));

// WhatsApp Status endpoint for the Frontend
app.get('/api/whatsapp/status', (req, res) => {
    res.json({
        status: waStatus,
        qr: currentQR
    });
});

// WhatsApp API endpoint
app.post('/api/whatsapp/send-pdf', async (req, res) => {
    try {
        const { phone, base64Pdf, filename, message } = req.body;
        
        if (!phone || !base64Pdf) {
            return res.status(400).json({ error: 'Phone and base64Pdf are required' });
        }

        // Clean phone number (strip anything that isn't a digit)
        const cleanNumber = phone.replace(/[^0-9]/g, '');
        
        // Check if number exists on WhatsApp and get correct ID format
        const numberDetails = await waClient.getNumberId(cleanNumber);
        
        if (!numberDetails) {
            console.error('Phone number not registered on WhatsApp:', cleanNumber);
            return res.status(400).json({ error: 'Mobile number is not registered on WhatsApp. Did you include the country code (e.g. 91)?' });
        }
        
        // Create Media object from base64 PDF
        const media = new MessageMedia('application/pdf', base64Pdf, filename);

        // Send message with media to the verified WhatsApp ID
        await waClient.sendMessage(numberDetails._serialized, media, { caption: message });
        
        res.json({ success: true });
    } catch (error) {
        console.error('Failed to send WhatsApp message:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

// WhatsApp Logout endpoint
app.post('/api/whatsapp/logout', async (req, res) => {
    try {
        if (waStatus === 'CONNECTED' || waStatus === 'AUTHENTICATED') {
            waStatus = 'DISCONNECTED';
            currentQR = null;
            await waClient.logout();
        }
        res.json({ success: true });
    } catch (err) {
        console.error('Logout error', err);
        res.status(500).json({ error: 'Failed to logout' });
    }
});

// WhatsApp Activate endpoint
app.post('/api/whatsapp/activate', async (req, res) => {
    try {
        if (waStatus === 'DISCONNECTED' || waStatus === 'INITIALIZING') {
            waStatus = 'INITIALIZING';
            try { await waClient.destroy(); } catch (e) {}
            waClient.initialize();
        }
        res.json({ success: true });
    } catch (err) {
        console.error('Activate error', err);
        res.status(500).json({ error: 'Failed to activate' });
    }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
