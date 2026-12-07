import { HealthResponse, ExtractResponse, AnalyzeResponse, AnalyzeRequest } from './types';
import enFixture from '@/../fixtures/augmented_en.json';
import hiFixture from '@/../fixtures/augmented_hi.json';
import { normaliseTuple, validateTuple } from '@/lib/validation';
import { analyzeScript } from '@/lib/scriptDetection';
import { extractHeuristicTuples } from '@/lib/heuristicExtractor';
import { VartaTuple } from '@/types';

export class MockAdapter {
  async getHealth(): Promise<HealthResponse> {
    // Simulate slight ping latency
    await new Promise((r) => setTimeout(r, 120));
    return {
      status: 'ok',
      model_version: 'v2.4-bilingual (frozen)',
      device: 'cuda:0 (NVIDIA Tesla T4)',
      max_input_chars: 20000,
    };
  }

  async analyze(req: AnalyzeRequest, signal?: AbortSignal): Promise<AnalyzeResponse> {
    const script = analyzeScript(req.text);

    if (script.hasUnsupportedScript) {
      const err = new Error(script.unsupportedMessage || 'Unsupported language script.');
      (err as any).status = 422;
      (err as any).code = 'unsupported_language';
      throw err;
    }

    // Determine target language
    const lang = req.language === 'Hindi' || (req.language === 'auto' && script.detectedLanguage === 'Hindi')
      ? 'Hindi'
      : 'English';

    // Simulate realistic model inference latency (800ms - 1500ms)
    const simulatedLatency = Math.floor(Math.random() * 700) + 800;
    
    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, simulatedLatency);
      if (signal) {
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new DOMException('Analysis was cancelled by user.', 'AbortError'));
        });
      }
    });

    const trimmedText = req.text.trim();
    let rawTuples: VartaTuple[];

    // If input is exactly the default demonstration text, return default fixture
    if (lang === 'English' && trimmedText === enFixture.text.trim()) {
      rawTuples = enFixture.tuples as unknown as VartaTuple[];
    } else if (lang === 'Hindi' && trimmedText === hiFixture.text.trim()) {
      rawTuples = hiFixture.tuples as unknown as VartaTuple[];
    } else {
      // Dynamic extraction for custom input (including benchmark samples)
      const extracted = extractHeuristicTuples(trimmedText, lang);
      if (extracted.length > 0) {
        rawTuples = extracted;
      } else {
        const baseFixture = lang === 'Hindi' ? hiFixture : enFixture;
        rawTuples = baseFixture.tuples as unknown as VartaTuple[];
      }
    }

    // Process through normaliseTuple + validateTuple
    const validatedTuples = rawTuples.map((t) => {
      const normalised = normaliseTuple(t);
      const val = validateTuple(normalised);
      return {
        ...normalised,
        needs_review: !val.valid || t.needs_review || false,
      };
    });

    return {
      request_id: 'req_mock_' + Math.random().toString(36).substring(2, 9),
      model_version: 'v2.4-bilingual',
      latency_ms: simulatedLatency,
      language: lang,
      tuples: validatedTuples,
      warnings: script.isMixed ? ['Notice: Mixed Hindi and English passages detected.'] : [],
    };
  }

  async extract(file: File, signal?: AbortSignal): Promise<ExtractResponse> {
    // Simulate upload and extraction latency
    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, 600);
      if (signal) {
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new DOMException('Upload was cancelled.', 'AbortError'));
        });
      }
    });

    const fileName = file.name.toLowerCase();

    // Plain text or JSON parsing
    if (fileName.endsWith('.json')) {
      const textContent = await file.text();
      try {
        const parsed = JSON.parse(textContent);
        if (Array.isArray(parsed)) {
          return {
            documents: parsed.slice(0, 50).map((item, idx) => ({
              doc_id: item.doc_id || `doc_json_${idx + 1}`,
              title: item.title || `Article #${idx + 1}`,
              text: item.text || item.content || item.article || item.body || String(item),
              ground_truth: item.annotations || item.ground_truth,
            })),
            warnings: parsed.length > 50 ? ['Batch capped at maximum 50 documents.'] : [],
          };
        } else if (typeof parsed === 'object') {
          return {
            documents: [
              {
                doc_id: parsed.doc_id || 'doc_json_001',
                title: parsed.title || 'Uploaded Document',
                text: parsed.text || parsed.content || parsed.article || JSON.stringify(parsed),
                ground_truth: parsed.annotations || parsed.ground_truth,
              },
            ],
            warnings: [],
          };
        }
      } catch (e) {
        throw new Error('Invalid JSON format. Please ensure valid document structure.');
      }
    }

    if (fileName.endsWith('.pdf')) {
      // Simulate PDF document extraction
      return {
        documents: [
          {
            doc_id: 'doc_pdf_001',
            title: file.name.replace('.pdf', ''),
            text: enFixture.text,
          },
        ],
        warnings: ['Note: Scanned or image-only pages were skipped (OCR not supported).'],
      };
    }

    if (fileName.endsWith('.xlsx')) {
      return {
        documents: [
          {
            doc_id: 'doc_xlsx_001',
            title: 'Sheet1 Row 1',
            text: enFixture.text,
          },
          {
            doc_id: 'doc_xlsx_002',
            title: 'Sheet1 Row 2',
            text: hiFixture.text,
          },
        ],
        warnings: [],
      };
    }

    // Default plain text
    const textContent = await file.text();
    return {
      documents: [
        {
          doc_id: 'doc_txt_001',
          title: file.name,
          text: textContent.slice(0, 20000),
        },
      ],
      warnings: textContent.length > 20000 ? ['Text truncated to 20,000 maximum character limit.'] : [],
    };
  }
}
