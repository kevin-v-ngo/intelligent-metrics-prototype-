import express from 'express';
import multer from 'multer';
import { promisify } from 'util';
import { gunzip } from 'zlib';
import AdmZip from 'adm-zip';
import { detectFormat } from '../parsers/autodetect.js';
import { decodeGob } from '../parsers/gobParser.js';
import { parseTextFormat } from '../parsers/textParser.js';
import { tsdumpStore } from '../store/tsdumpStore.js';
import { TsdumpDB, Series } from '../types/index.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });
const gunzipAsync = promisify(gunzip);

router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const buffer = req.file.buffer;
    console.log(`Received file: ${req.file.originalname}, size: ${buffer.length} bytes`);

    // Autodetect format
    const format = detectFormat(buffer);
    console.log(`Detected format: ${format}`);

    let decodedBuffer: Buffer;

    // Decompress if needed
    switch (format) {
      case 'gzip':
        decodedBuffer = await gunzipAsync(buffer);
        console.log(`Decompressed gzip: ${decodedBuffer.length} bytes`);
        break;

      case 'zip':
        const zip = new AdmZip(buffer);
        const entries = zip.getEntries();

        if (entries.length === 0) {
          return res.status(422).json({ error: 'Zip file is empty' });
        }

        // Find tsdump file
        let tsdumpEntry = entries.find((e) =>
          e.entryName.toLowerCase().includes('tsdump')
        );

        // If not found, pick largest file
        if (!tsdumpEntry) {
          tsdumpEntry = entries.sort(
            (a, b) => b.getData().length - a.getData().length
          )[0];
        }

        decodedBuffer = tsdumpEntry.getData();
        console.log(`Extracted from zip: ${tsdumpEntry.entryName}, ${decodedBuffer.length} bytes`);
        break;

      default:
        decodedBuffer = buffer;
    }

    // Parse the data
    let db: TsdumpDB;

    // Try gob first if format is gob or if text parsing might fail
    if (format === 'gob') {
      try {
        console.log('Attempting gob decode...');
        const series = await decodeGob(decodedBuffer);
        db = buildTsdumpDB(series);
        console.log(`Gob decode successful: ${db.parseStats.seriesCount} series`);
      } catch (err) {
        console.log('Gob decode failed, trying text format:', err);
        // Fall back to text parsing
        const text = decodedBuffer.toString('utf8', 0, decodedBuffer.length);
        db = parseTextFormat(text);
      }
    } else {
      // For text format, parse directly
      const text = decodedBuffer.toString('utf8', 0, decodedBuffer.length);
      db = parseTextFormat(text);
      console.log(`Text parse complete: ${db.parseStats.seriesCount} series`);
    }

    // Store in memory
    tsdumpStore.setDB(db);

    // Return summary
    res.json({
      ok: true,
      summary: {
        metricsCount: db.parseStats.metricsCount,
        seriesCount: db.parseStats.seriesCount,
        timeRange: db.timeRange,
        parseStats: db.parseStats,
      },
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({
      error: 'Failed to process tsdump file',
      message: err instanceof Error ? err.message : String(err),
    });
  }
});

/**
 * Build TsdumpDB from series array (for gob parsing)
 */
function buildTsdumpDB(series: Series[]): TsdumpDB {
  const metricsIndex: Record<string, string[]> = {};
  let minT = Infinity;
  let maxT = -Infinity;

  for (const s of series) {
    // Update metrics index
    if (!metricsIndex[s.metric]) {
      metricsIndex[s.metric] = [];
    }
    metricsIndex[s.metric].push(s.key);

    // Update time range
    for (const point of s.points) {
      minT = Math.min(minT, point.t);
      maxT = Math.max(maxT, point.t);
    }
  }

  return {
    series,
    metricsIndex,
    timeRange: {
      minT: minT === Infinity ? 0 : minT,
      maxT: maxT === -Infinity ? 0 : maxT,
    },
    parseStats: {
      linesTotal: series.reduce((sum, s) => sum + s.points.length, 0),
      linesParsed: series.reduce((sum, s) => sum + s.points.length, 0),
      linesSkipped: 0,
      seriesCount: series.length,
      metricsCount: Object.keys(metricsIndex).length,
    },
  };
}

export { router as tsdumpRouter };
