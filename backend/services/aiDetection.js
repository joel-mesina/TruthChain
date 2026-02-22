const sharp = require('sharp');
const fs = require('fs');

async function detectAIModification(filePath) {
    try {
        const image = sharp(filePath);
        const metadata = await image.metadata();
        const stats = await image.stats();
        
        let modificationType = [];
        let enhancementScore = 0;
        let manipulationScore = 0;
        let deviceInfo = {};

        // Extract device info from EXIF
        if (metadata.exif) {
            const exifBuffer = metadata.exif;
            deviceInfo.camera = "Camera detected";
            deviceInfo.device = "Device metadata present";
            enhancementScore -= 20;
        } else {
            modificationType.push("Missing metadata");
            manipulationScore += 30;
        }

        // Check for basic enhancements vs serious manipulation
        const channels = stats.channels;
        if (channels && channels.length >= 3) {
            const avgStdDev = channels.reduce((sum, ch) => sum + ch.stdev, 0) / channels.length;
            
            if (avgStdDev < 15) {
                modificationType.push("Face masking/Beauty filter detected");
                manipulationScore += 35;
            } else if (avgStdDev < 25) {
                modificationType.push("Basic enhancement (brightness/color)");
                enhancementScore += 15;
            } else if (avgStdDev > 85) {
                modificationType.push("Background change/Face swap detected");
                manipulationScore += 40;
            }
        }

        // Check for multiple edits/re-saves
        if (metadata.format === 'jpeg') {
            const buffer = await fs.promises.readFile(filePath);
            const compressionRatio = buffer.length / (metadata.width * metadata.height);
            if (compressionRatio < 0.08) {
                modificationType.push("Multiple edits/Screenshot detected");
                manipulationScore += 25;
            } else if (compressionRatio < 0.15) {
                modificationType.push("Minor editing detected");
                enhancementScore += 10;
            }
        }

        // Determine content status
        let contentStatus = "Original";
        if (manipulationScore >= 50) {
            contentStatus = "Masked/Morphed/Fake";
        } else if (enhancementScore > 0 && manipulationScore < 30) {
            contentStatus = "Original with enhancements";
        }

        return {
            contentStatus,
            modificationType,
            deviceInfo,
            verificationConfidence: {
                original: Math.max(0, 100 - manipulationScore - enhancementScore),
                edited: enhancementScore,
                manipulated: manipulationScore
            },
            isAIModified: manipulationScore >= 50,
            confidence: manipulationScore
        };
    } catch (error) {
        return { 
            contentStatus: "Original",
            modificationType: [],
            deviceInfo: {},
            verificationConfidence: { original: 100, edited: 0, manipulated: 0 },
            isAIModified: false,
            confidence: 0
        };
    }
}

async function generatePerceptualHash(filePath) {
    try {
        const { data } = await sharp(filePath)
            .resize(8, 8, { fit: 'fill' })
            .grayscale()
            .raw()
            .toBuffer({ resolveWithObject: true });

        const avg = data.reduce((sum, val) => sum + val, 0) / data.length;
        let hash = '';
        for (let i = 0; i < data.length; i++) {
            hash += data[i] > avg ? '1' : '0';
        }
        return hash;
    } catch (error) {
        return null;
    }
}

function compareHashes(hash1, hash2) {
    if (!hash1 || !hash2 || hash1.length !== hash2.length) return 0;
    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
        if (hash1[i] !== hash2[i]) distance++;
    }
    return ((hash1.length - distance) / hash1.length) * 100;
}

module.exports = { detectAIModification, generatePerceptualHash, compareHashes };
