const Jimp = require('jimp');
const path = require('path');

async function removeBg() {
    try {
        console.log("Reading image...");
        const image = await Jimp.read('C:\\Users\\kiran\\.gemini\\antigravity\\brain\\d0e089f8-ce15-4d15-87ea-1c9d387dc824\\media__1776577940380.jpg');
        
        console.log("Processing pixels...");
        image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, idx) {
            const r = this.bitmap.data[idx + 0];
            const g = this.bitmap.data[idx + 1];
            const b = this.bitmap.data[idx + 2];
            
            // Convert anything close to white into transparent background
            if (r > 230 && g > 230 && b > 230) {
                this.bitmap.data[idx + 3] = 0; // Alpha completely transparent
            }
        });
        
        console.log("Auto-cropping...");
        image.autocrop();

        const outPath = 'C:\\Users\\kiran\\OneDrive\\Documents\\baeboo\\frontend\\logo.png';
        await image.writeAsync(outPath);
        console.log("Saved transparent logo to " + outPath);
    } catch (e) {
        console.error(e);
    }
}

removeBg();
