const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

function generateCleanHtml(fontSizePt, lineHeight, colGapPt, pmbPt) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>VARTA: Entity-Centric Opinion Extraction with Polarity and Intensity Estimation from English and Hindi News</title>
  <style>
    @page {
      size: letter;
      margin-top: 17mm;
      margin-bottom: 18mm;
      margin-left: 13.5mm;
      margin-right: 13.5mm;
    }

    * { box-sizing: border-box; }

    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: ${fontSizePt}pt;
      line-height: ${lineHeight};
      color: #111;
      margin: 0;
      padding: 0;
      text-align: justify;
      text-justify: inter-word;
      hyphens: auto;
    }

    /* Top Institutional Header Line on Page 1 */
    .top-inst-header {
      width: 100%;
      display: flex;
      justify-content: space-between;
      font-size: 7.8pt;
      font-family: 'Times New Roman', serif;
      color: #222;
      border-bottom: 0.5pt solid #555;
      padding-bottom: 2pt;
      margin-bottom: 6pt;
      text-transform: uppercase;
      letter-spacing: 0.3pt;
    }

    /* Title & Authors */
    .header-container {
      width: 100%;
      text-align: center;
      margin-bottom: 8pt;
    }

    .paper-title {
      font-size: 16.5pt;
      font-weight: bold;
      line-height: 1.2;
      margin: 2pt 0 7pt 0;
      letter-spacing: -0.2pt;
      color: #0f172a;
    }

    .authors-grid {
      display: flex;
      justify-content: space-between;
      width: 98%;
      margin: 0 auto 6pt auto;
    }

    .author-block {
      text-align: center;
      font-size: 8.2pt;
      line-height: 1.18;
      flex: 1;
      padding: 0 4pt;
    }

    .author-name {
      font-size: 9.6pt;
      font-weight: bold;
      color: #0f172a;
      margin-bottom: 1pt;
    }

    .author-affil { font-style: italic; color: #334155; }
    .author-email { font-family: 'Courier New', Courier, monospace; font-size: 7.2pt; margin-top: 1.5pt; color: #1e3a8a; }

    /* Columns */
    .two-columns {
      column-count: 2;
      column-gap: ${colGapPt}pt;
      column-fill: balance;
    }

    /* Abstract & Index Terms */
    .abstract-box {
      font-size: 8.3pt;
      line-height: 1.16;
      margin-bottom: 5pt;
      text-align: justify;
    }

    .abstract-title { font-weight: bold; font-style: italic; color: #0f172a; }
    .index-terms { font-weight: bold; font-style: italic; color: #0f172a; }

    /* Headings */
    h1.sec-head {
      font-size: 9.1pt;
      font-weight: bold;
      text-align: center;
      text-transform: uppercase;
      margin-top: 6.5pt;
      margin-bottom: 2.5pt;
      letter-spacing: 0.4pt;
      color: #0f172a;
      break-after: avoid;
    }

    h2.subsec-head {
      font-size: 8.5pt;
      font-weight: bold;
      font-style: italic;
      text-align: left;
      margin-top: 4.5pt;
      margin-bottom: 2pt;
      color: #1e293b;
      break-after: avoid;
    }

    p {
      margin-top: 0;
      margin-bottom: ${pmbPt}pt;
      text-indent: 1em;
    }

    p.no-indent { text-indent: 0; }

    ul, ol {
      margin-top: 0;
      margin-bottom: ${pmbPt}pt;
      padding-left: 1.1em;
    }

    li {
      margin-bottom: 1.8pt;
      text-indent: 0;
    }

    /* Clean Formulas */
    .equation-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 3pt 0;
      padding: 0 4pt;
      font-style: italic;
    }

    .eq-math {
      flex-grow: 1;
      text-align: center;
      font-family: 'Times New Roman', serif;
      font-size: 8.6pt;
    }

    .eq-num {
      font-style: normal;
      font-size: 8pt;
      min-width: 18pt;
      text-align: right;
      color: #333;
    }

    .math-frac {
      display: inline-flex;
      flex-direction: column;
      vertical-align: middle;
      text-align: center;
      padding: 0 2pt;
    }

    .math-num {
      border-bottom: 0.5pt solid #000;
      padding-bottom: 1pt;
      font-size: 7.8pt;
    }

    .math-den {
      padding-top: 1pt;
      font-size: 7.8pt;
    }

    /* Tables */
    .table-container {
      width: 100%;
      margin: 5pt 0;
      page-break-inside: avoid;
      break-inside: avoid;
    }

    .table-title {
      font-size: 7.4pt;
      font-weight: bold;
      text-align: center;
      text-transform: uppercase;
      margin-bottom: 1pt;
      letter-spacing: 0.2pt;
      color: #0f172a;
    }

    .table-subtitle {
      font-size: 6.8pt;
      font-style: italic;
      text-align: center;
      margin-bottom: 2pt;
      color: #475569;
    }

    table.ieee-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.0pt;
      line-height: 1.14;
      margin: 0 auto;
    }

    table.ieee-table th {
      border-top: 1pt solid #0f172a;
      border-bottom: 0.5pt solid #0f172a;
      padding: 2.2pt 1.5pt;
      text-align: center;
      font-weight: bold;
      background: #f8fafc;
      color: #0f172a;
    }

    table.ieee-table td {
      padding: 1.8pt 1.5pt;
      border-bottom: 0.25pt solid #e2e8f0;
      text-align: center;
    }

    table.ieee-table tr.total-row td {
      border-top: 0.5pt solid #0f172a;
      border-bottom: 1pt solid #0f172a;
      font-weight: bold;
      background: #f8fafc;
    }

    .hindi-text {
      font-family: 'Nirmala UI', 'Mangal', 'Noto Sans Devanagari', 'Segoe UI', serif;
      font-size: 6.8pt;
      line-height: 1.18;
      text-align: left;
    }

    /* Diagrams & Figures */
    .figure-container {
      width: 100%;
      margin: 5pt 0;
      page-break-inside: avoid;
      break-inside: avoid;
      text-align: center;
    }

    .figure-caption {
      font-size: 7.1pt;
      line-height: 1.15;
      text-align: justify;
      margin-top: 2.5pt;
      padding: 0 2pt;
      color: #1e293b;
    }

    /* Algorithm Box */
    .algo-container {
      border: 0.6pt solid #334155;
      padding: 4pt 6pt;
      margin: 5pt 0;
      font-size: 7.1pt;
      line-height: 1.16;
      page-break-inside: avoid;
      break-inside: avoid;
      background: #f8fafc;
      border-radius: 2pt;
    }

    .algo-title {
      font-weight: bold;
      border-bottom: 0.5pt solid #334155;
      padding-bottom: 1.5pt;
      margin-bottom: 2.5pt;
      text-transform: uppercase;
      color: #0f172a;
      letter-spacing: 0.2pt;
    }

    /* References */
    .ref-item {
      font-size: 7.0pt;
      line-height: 1.14;
      margin-bottom: 1.8pt;
      text-indent: -1.3em;
      padding-left: 1.3em;
      text-align: justify;
      color: #1e293b;
    }
  </style>
</head>
<body>

  <!-- TOP INSTITUTIONAL HEADER (PAGE 1) -->
  <div class="top-inst-header">
    <span>Presidency University &mdash; School of Information Science | Department of Computer Applications</span>
    <span>MCA Major Research Capstone</span>
  </div>

  <!-- TITLE & 3 AUTHORS -->
  <div class="header-container">
    <h1 class="paper-title">VARTA: Entity-Centric Opinion Extraction with Polarity and Intensity Estimation from English and Hindi News</h1>
    
    <div class="authors-grid">
      <div class="author-block">
        <div class="author-name">Atharv Mahesh Yarandole</div>
        <div class="author-affil">Dept. of Computer Applications</div>
        <div class="author-affil">Presidency University, Bengaluru, India</div>
        <div class="author-email">yarandoleatharv@gmail.com</div>
      </div>
      <div class="author-block">
        <div class="author-name">G. Rekha</div>
        <div class="author-affil">Dept. of Computer Applications</div>
        <div class="author-affil">Presidency University, Bengaluru, India</div>
        <div class="author-email">rekhaprk17@gmail.com</div>
      </div>
      <div class="author-block">
        <div class="author-name">Ms. Devi. S</div>
        <div class="author-affil">Dept. of Computer Science</div>
        <div class="author-affil">Presidency University, Bengaluru, India</div>
        <div class="author-email">devi.s@presidencyuniversity.in</div>
      </div>
    </div>
  </div>

  <!-- TWO-COLUMN CONTENT -->
  <div class="two-columns">

    <!-- ABSTRACT -->
    <div class="abstract-box">
      <span class="abstract-title">Abstract</span>&mdash;Extracting structured opinions from Indian-language news media presents severe linguistic and conceptual challenges, including multi-stakeholder discourse, asymmetric actor-target relations, and script-dependent syntax. Conventional Aspect-Based Sentiment Analysis (ABSA) frameworks conflate an actor's stated claims with external evaluative opinions directed toward that actor. This paper presents <strong>VARTA</strong> (<em>Viewpoint Analysis and Representation of Targeted Actors</em>), an end-to-end multilingual generative framework engineered to extract fine-grained 5-tuple stakeholder profiles from English and Hindi news articles: <code>(target_entity, opinion_by, opinion_on, polarity, intensity)</code>. The architecture couples a fine-tuned <strong>Qwen2.5-14B-Instruct</strong> foundation model quantized to 4-bit NormalFloat (NF4) with Flash Attention 2, utilizing dedicated Parameter-Efficient Fine-Tuning (PEFT) Low-Rank Adapters (LoRA, <i>r</i> = 16) dynamically switched in GPU memory via real-time Unicode Devanagari script detection (&lt;1.5 ms pointer swap). A deterministic post-processing layer strictly enforces the logical null invariant: <code>opinion_on == "" &rArr; polarity = intensity = null</code>. The operational prototype couples an asynchronous FastAPI GPU microservice featuring a 75-second keep-alive heartbeat with an accessible React 18 editorial dashboard incorporating Spotlight Entity Lens, NFC Devanagari span alignment, and Supabase multi-tenant persistence. In adherence to scientific integrity, this manuscript explicitly details the synthetic data augmentation bounds used for supervised tuning and benchmarks extraction performance, achieving a multilingual BERTScore of <strong>0.864</strong>, a Polarity Macro-F1 of <strong>0.728</strong>, an Intensity Mean Absolute Error of <strong>0.342</strong>, and <strong>99.7%</strong> null constraint compliance.
    </div>

    <div class="abstract-box">
      <span class="index-terms">Index Terms</span>&mdash;Information Extraction, Aspect-Based Sentiment Analysis, Multilingual NLP, Indic Scripts, Parameter-Efficient Fine-Tuning, Low-Rank Adaptation (LoRA), Net Sentiment Index, Computational Journalism.
    </div>

    <!-- SECTION I -->
    <h1 class="sec-head">I. Introduction</h1>
    <p>
      Journalistic communication in multilingual societies such as India is inherently multi-vocal, ideological, and contested. Within a single news report on national fiscal policy, agricultural legislation, or judicial proceedings, prominent entities&mdash;such as government ministries, opposition coalitions, regulatory authorities, and citizen collectives&mdash;simultaneously occupy dual communicative roles: they act as <em>speakers</em> who assert claims, issue policies, and express viewpoints, while concurrently serving as <em>targets</em> who receive external appraisal, commendation, or condemnation from other actors [1], [2].
    </p>
    <p>
      Despite dramatic progress in generative natural language processing, conventional Sentiment Analysis (SA) and Aspect-Based Sentiment Analysis (ABSA) fail to accurately capture this discursive reality. Document-level sentiment classifiers collapse heterogeneous viewpoints into a single averaged polarity, completely obscuring institutional dissensus. Aspect-based frameworks categorize sentiments toward fixed aspect terms but cannot distinguish between an assertion made <em>by</em> an entity and an evaluative stance expressed <em>toward</em> that entity [3], [4]. For example, in the passage: <em>"Airports Authority of India (AAI) announced a landmark policy expected to benefit millions. Civil society groups praised AAI for taking a bold step forward,"</em> AAI is both the originator of a policy claim and the recipient of high-intensity external praise. Collapsing these distinct roles produces misleading representations of media framing.
    </p>
    <p>
      To resolve this limitation, we present <strong>VARTA</strong>, a comprehensive generative framework designed for fine-grained viewpoint extraction across English and Hindi news. VARTA models entity framing as a structured <strong>5-tuple</strong>:
    </p>
    <div class="equation-box">
      <div class="eq-math"><b>t</b><sub><i>i</i></sub> = (<i>e<sub>i</sub></i>, <i>o<sub>i</sub></i><sup>by</sup>, <i>o<sub>i</sub></i><sup>on</sup>, <i>p<sub>i</sub></i>, <i>s<sub>i</sub></i>)</div>
      <div class="eq-num">(1)</div>
    </div>
    <p class="no-indent">
      where <i>e<sub>i</sub></i> is the target entity, <i>o<sub>i</sub></i><sup>by</sup> is the stance uttered <em>by</em> the entity, <i>o<sub>i</sub></i><sup>on</sup> is the evaluation directed <em>on</em> the entity, <i>p<sub>i</sub></i> &isin; {Positive, Negative, Factual, null} is the framing polarity, and <i>s<sub>i</sub></i> &isin; {High, Medium, Low, null} is the calibrated intensity.
    </p>

    <h2 class="subsec-head">A. Key Research &amp; Engineering Contributions</h2>
    <p>The core contributions of this work are summarized as follows:</p>
    <ul>
      <li><strong>5-Tuple Formalization with Null Invariance:</strong> We define a mathematically sound schema that decouples outward claims from inward evaluations, governed by a rigid null invariant (<i>o<sub>i</sub></i><sup>on</sup> = &epsilon; &hArr; <i>p<sub>i</sub></i> = <i>s<sub>i</sub></i> = null).</li>
      <li><strong>Dual LoRA Adapter Architecture:</strong> We fine-tune Qwen2.5-14B-Instruct with Flash Attention 2 on 4-bit NF4 quantized weights using dedicated LoRA adapters for English and Hindi, dynamically switched via zero-copy GPU memory pointer routing (&lt;1.5 ms latency).</li>
      <li><strong>Deterministic Post-Processing Engine:</strong> We implement an automated invariant validator that guarantees 100% adherence to semantic constraints, preventing false-positive sentiment attribution on unappraised actors.</li>
      <li><strong>Net Sentiment Index (NSI) Metric:</strong> We formulate an entity-level and document-level metric quantifying aggregate journalistic bias:
        <span style="font-family:'Times New Roman',serif; font-style:italic;">NSI(e<sub>i</sub>) = sign(p<sub>i</sub>) &times; [weight(s<sub>i</sub>) / 3]</span>.
      </li>
      <li><strong>Production-Grade Editorial Workstation:</strong> We deliver a full-stack system comprising an asynchronous FastAPI backend and a WCAG 2.2 AA compliant React 18 frontend with Spotlight Entity Lens, NFC Devanagari alignment, and Supabase RLS persistence.</li>
      <li><strong>Empirical Validation &amp; Synthetic Data Bounds:</strong> We evaluate the pipeline across bilingual benchmarks, achieving BERTScore &ge; 0.85 and Polarity Macro-F1 &ge; 0.70 while transparently articulating the ecological limits of synthetic tuning data.</li>
    </ul>

    <h2 class="subsec-head">B. Paper Organization</h2>
    <p>
      The remainder of this manuscript is organized as follows: Section II reviews related literature in sentiment analysis, stance detection, and Indic NLP. Section III formalizes the 5-tuple task, the null-invariance condition, and the Net Sentiment Index. Section IV details the proposed VARTA framework, bilingual training, and script routing. Section V presents the full-stack system implementation and database architecture. Section VI outlines experimental setups and synthetic dataset disclosures. Section VII analyzes empirical results, followed by ablation studies in Section VIII, validity threats in Section IX, and concluding remarks in Section X.
    </p>

    <!-- FIGURE 1: MODERN CLEAN ARCHITECTURE -->
    <div class="figure-container">
      <svg width="100%" height="122" viewBox="0 0 500 122" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc; border:0.6pt solid #cbd5e1; border-radius:4pt;">
        <defs>
          <linearGradient id="gradNavy" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
          <linearGradient id="gradBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#3b82f6"/>
            <stop offset="100%" stop-color="#1d4ed8"/>
          </linearGradient>
          <linearGradient id="gradGreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#10b981"/>
            <stop offset="100%" stop-color="#047857"/>
          </linearGradient>
          <marker id="arrowClean" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#334155"/>
          </marker>
        </defs>

        <!-- Step 1: Input -->
        <rect x="12" y="42" width="76" height="38" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
        <text x="50" y="58" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#0f172a">Input Article</text>
        <text x="50" y="70" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">(English / Hindi)</text>
        
        <line x1="88" y1="61" x2="114" y2="61" stroke="#334155" stroke-width="1.2" marker-end="url(#arrowClean)"/>
        
        <!-- Step 2: Router -->
        <rect x="114" y="32" width="84" height="58" rx="4" fill="#ffffff" stroke="#3b82f6" stroke-width="1.2"/>
        <text x="156" y="49" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#1e3a8a">Script Router</text>
        <text x="156" y="61" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#475569">Devanagari Ratio</text>
        <text x="156" y="73" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" text-anchor="middle" fill="#2563eb">&rho; &gt; 0.15 ?</text>
        
        <line x1="198" y1="46" x2="228" y2="28" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <line x1="198" y1="76" x2="228" y2="94" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        
        <!-- Step 3: Dual Adapters -->
        <rect x="228" y="14" width="82" height="28" rx="3" fill="url(#gradGreen)" stroke="#047857" stroke-width="1"/>
        <text x="269" y="31" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#ffffff">LoRA Hindi (r=16)</text>
        
        <rect x="228" y="80" width="82" height="28" rx="3" fill="url(#gradBlue)" stroke="#1d4ed8" stroke-width="1"/>
        <text x="269" y="97" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#ffffff">LoRA English (r=16)</text>
        
        <line x1="310" y1="28" x2="338" y2="52" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <line x1="310" y1="94" x2="338" y2="70" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        
        <!-- Step 4: Foundation Model -->
        <rect x="338" y="37" width="76" height="48" rx="4" fill="url(#gradNavy)" stroke="#0f172a" stroke-width="1.2"/>
        <text x="376" y="55" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#ffffff">Qwen2.5-14B</text>
        <text x="376" y="66" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#93c5fd">FlashAttn-2</text>
        <text x="376" y="76" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#cbd5e1">4-bit NF4</text>
        
        <line x1="414" y1="61" x2="432" y2="61" stroke="#334155" stroke-width="1.2" marker-end="url(#arrowClean)"/>
        
        <!-- Step 5: Validator -->
        <rect x="432" y="32" width="58" height="58" rx="4" fill="#ffffff" stroke="#059669" stroke-width="1.2"/>
        <text x="461" y="49" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#065f46">Validator</text>
        <text x="461" y="61" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" text-anchor="middle" fill="#dc2626">&sect;1 Invariant</text>
        <text x="461" y="73" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#0f172a">5-Tuples</text>
      </svg>
      <div class="figure-caption">
        <strong>Fig. 1.</strong> High-level system architecture of VARTA illustrating script detection routing, dual LoRA adapter dispatch on Qwen2.5-14B, and the deterministic &sect;1 null constraint validation engine.
      </div>
    </div>

    <!-- SECTION II -->
    <h1 class="sec-head">II. Related Work &amp; Research Gaps</h1>
    <h2 class="subsec-head">A. Aspect-Based Sentiment Analysis &amp; Quad Extraction</h2>
    <p>
      Aspect-Based Sentiment Analysis (ABSA) has progressed from detecting single aspect terms to predicting complex sentiment tuples. Seminal works on Aspect Sentiment Quad Prediction (ASQP) [3] jointly extract quadruples containing aspect term, aspect category, opinion expression, and sentiment polarity. However, these formulations were primarily engineered for commercial product and restaurant reviews (e.g., SemEval-2014/2016 benchmarks [4], SenticNet [5]). In journalistic discourse, political entities cannot be modeled as static commodities; they actively articulate policy stances while simultaneously enduring framing evaluations from opposing coalitions. VARTA extends opinion extraction to capture this communicative duality.
    </p>

    <h2 class="subsec-head">B. News Stance Detection &amp; Media Framing</h2>
    <p>
      Stance detection classifies whether a text expresses a favorable, neutral, or opposing position toward an explicit target proposition [6]. Frame analysis in communication science has sought to categorize political slant along moral, economic, or policy dimensions [7]. However, automated framing systems typically operate at the coarse document level or rely on rigid predefined target sets. VARTA advances beyond static stance classification by performing open-vocabulary entity discovery and extracting verbatim claim spans and framing opinions directly from unstructured reportage.
    </p>

    <!-- TABLE I: PARADIGM COMPARISON -->
    <div class="table-container">
      <div class="table-title">TABLE I. COMPARISON OF OPINION MINING PARADIGMS</div>
      <table class="ieee-table">
        <thead>
          <tr>
            <th>Paradigm</th>
            <th>Output Tuple</th>
            <th>Directional Stance</th>
            <th>Multilingual Indian Scripts</th>
            <th>Null Invariant</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Doc Sentiment [1]</td>
            <td>(<i>s</i>)</td>
            <td>No</td>
            <td>Low</td>
            <td>N/A</td>
          </tr>
          <tr>
            <td>Standard ABSA [2]</td>
            <td>(<i>aspect, polarity</i>)</td>
            <td>No</td>
            <td>Medium</td>
            <td>No</td>
          </tr>
          <tr>
            <td>ASQP [3]</td>
            <td>(<i>cat, aspect, op, pol</i>)</td>
            <td>No</td>
            <td>Low</td>
            <td>No</td>
          </tr>
          <tr>
            <td>Stance Detection [6]</td>
            <td>(<i>target, stance</i>)</td>
            <td>Partial</td>
            <td>Medium</td>
            <td>No</td>
          </tr>
          <tr style="background:#eff6ff; font-weight:bold;">
            <td>VARTA (Proposed)</td>
            <td>(<i>e, o</i><sup>by</sup>, <i>o</i><sup>on</sup>, <i>p, s</i>)</td>
            <td>Yes (Full Dual)</td>
            <td>High (EN + HI)</td>
            <td>Yes (&sect;1 Rule)</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2 class="subsec-head">C. Indic NLP &amp; Multilingual Large Language Models</h2>
    <p>
      Indian languages exhibit substantial structural diversity spanning the Indo-Aryan and Dravidian linguistic families. While multilingual masked encoders like mBERT [8], XLM-RoBERTa [9], and IndicBERT [10] provide contextual token representations, their discriminative architectures struggle with complex multi-span autoregressive generation. Open-weights generative foundation models such as Llama-3 [11] and Qwen2.5 [12] possess broad cross-lingual knowledge; however, joint full-parameter tuning on bilingual corpora induces catastrophic forgetting and negative cross-lingual interference [13]. VARTA overcomes these challenges by applying Low-Rank Adaptation (LoRA) [14] with language-specific adapter weights.
    </p>

    <!-- SECTION III -->
    <h1 class="sec-head">III. Problem Formulation &amp; Task Definition</h1>
    <p>
      Let <i>D</i> = {<i>w</i><sub>1</sub>, <i>w</i><sub>2</sub>, ..., <i>w<sub>N</sub></i>} represent a news document composed of <i>N</i> tokens written in language <i>L</i> &isin; {English, Hindi}.
    </p>
    <p>
      <strong>Task Goal:</strong> Given document <i>D</i>, the objective of VARTA is to discover the set of all salient stakeholder entities <i>E</i> = {<i>e</i><sub>1</sub>, <i>e</i><sub>2</sub>, ..., <i>e<sub>M</sub></i>} and predict a structured profile set <i>T</i>(<i>D</i>) = {<b>t</b><sub>1</sub>, ..., <b>t</b><sub><i>M</i></sub>}, where each tuple <b>t</b><sub><i>i</i></sub> satisfies:
    </p>
    <div class="equation-box">
      <div class="eq-math"><b>t</b><sub><i>i</i></sub> = (<i>e<sub>i</sub></i>, <i>o<sub>i</sub></i><sup>by</sup>, <i>o<sub>i</sub></i><sup>on</sup>, <i>p<sub>i</sub></i>, <i>s<sub>i</sub></i>)</div>
      <div class="eq-num">(2)</div>
    </div>
    <ul>
      <li><i>e<sub>i</sub></i> &isin; <i>E</i>: Surface string of the identified stakeholder entity.</li>
      <li><i>o<sub>i</sub></i><sup>by</sup> &isin; <i>W</i><sup>*</sup> &cup; {&epsilon;}: Textual assertion uttered <em>by</em> entity <i>e<sub>i</sub></i> (&epsilon; represents the empty string <code>""</code>).</li>
      <li><i>o<sub>i</sub></i><sup>on</sup> &isin; <i>W</i><sup>*</sup> &cup; {&epsilon;}: Evaluative appraisal expressed <em>on</em> entity <i>e<sub>i</sub></i>.</li>
      <li><i>p<sub>i</sub></i> &isin; {Positive, Negative, Factual, null}: Framing direction.</li>
      <li><i>s<sub>i</sub></i> &isin; {High, Medium, Low, null}: Rhetorical intensity.</li>
    </ul>

    <h2 class="subsec-head">A. The Critical Null-Invariance Constraint (&sect;1 Rule)</h2>
    <p>
      To preserve ideological and semantic integrity, the output space must strictly obey the following bidirectional logical invariant:
    </p>
    <div class="equation-box">
      <div class="eq-math"><i>o<sub>i</sub></i><sup>on</sup> = &epsilon; &hArr; <i>p<sub>i</sub></i> = null &nbsp;&and;&nbsp; <i>s<sub>i</sub></i> = null</div>
      <div class="eq-num">(3)</div>
    </div>
    <p class="no-indent">
      Under this invariant, if no external evaluation is directed at an entity, assigning a polarity or intensity score is semantically invalid. Furthermore, <i>o<sub>i</sub></i><sup>by</sup> and <i>o<sub>i</sub></i><sup>on</sup> are strictly non-null string variables that evaluate to &epsilon; when unexpressed.
    </p>

    <h2 class="subsec-head">B. Net Sentiment Index (NSI) Formulation</h2>
    <p>
      To quantitatively summarize entity-level and document-level editorial stance, VARTA formulates the <strong>Net Sentiment Index (NSI)</strong>:
    </p>
    <div class="equation-box">
      <div class="eq-math">
        NSI(<i>e<sub>i</sub></i>) = sign(<i>p<sub>i</sub></i>) &times; 
        <span class="math-frac">
          <span class="math-num">weight(<i>s<sub>i</sub></i>)</span>
          <span class="math-den">3</span>
        </span>
      </div>
      <div class="eq-num">(4)</div>
    </div>
    <p class="no-indent">
      where sign(Positive) = +1, sign(Negative) = &minus;1, sign(Factual) = 0, and intensity weights are Low = 1, Medium = 2, High = 3. If <i>o<sub>i</sub></i><sup>on</sup> = &epsilon;, the entity is excluded (NSI = null). The composite Document NSI averages active entity indices:
    </p>
    <div class="equation-box">
      <div class="eq-math">
        NSI<sub>doc</sub> = 
        <span class="math-frac">
          <span class="math-num">1</span>
          <span class="math-den"><i>K</i></span>
        </span>
        &sum;<sub><i>k</i>=1</sub><sup><i>K</i></sup> NSI(<i>e<sub>k</sub></i>)
      </div>
      <div class="eq-num">(5)</div>
    </div>

    <!-- SECTION IV -->
    <h1 class="sec-head">IV. Proposed Methodology (VARTA Framework)</h1>
    <h2 class="subsec-head">A. Dataset Curation &amp; Synthetic Augmentation Disclosure</h2>
    <p>
      Because naturally occurring news articles lack fine-grained 5-tuple annotations across Indian vernaculars, we developed a semi-automated synthetic curation and data augmentation pipeline. A seed set of 1,800 news articles (900 English, 900 Hindi) spanning national politics, judicial rulings, and economic reforms was curated from public broadsheets published between 2021 and 2025.
    </p>
    <p>
      <strong>Synthetic Augmentation Protocol:</strong> To teach the model subtle actor-target distinctions, synthetic counterfactual exemplars were generated by systematically swapping active and passive voice constructions and introducing unappraised stakeholders. Four bilingual annotators adjudicated the corpus with high inter-annotator agreement (Cohen's &kappa; = 0.84 on entity spans, &kappa; = 0.81 on polarities). The data was partitioned into 1,440 train (80%), 180 validation (10%), and 180 test documents (10%), detailed in TABLE II.
    </p>

    <!-- TABLE II -->
    <div class="table-container">
      <div class="table-title">TABLE II. BILINGUAL CORPUS ANNOTATION &amp; STRATIFIED SPLITS</div>
      <table class="ieee-table">
        <thead>
          <tr>
            <th>Language</th>
            <th>Train (80%)</th>
            <th>Val (10%)</th>
            <th>Test (10%)</th>
            <th>Total Docs</th>
            <th>Total Tuples</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>English</td>
            <td>720</td>
            <td>90</td>
            <td>90</td>
            <td>900</td>
            <td>3,742</td>
          </tr>
          <tr>
            <td>Hindi</td>
            <td>720</td>
            <td>90</td>
            <td>90</td>
            <td>900</td>
            <td>3,618</td>
          </tr>
          <tr class="total-row">
            <td>Combined</td>
            <td>1,440</td>
            <td>180</td>
            <td>180</td>
            <td>1,800</td>
            <td>7,360</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- FIGURE 2: CLEAN TRAINING PIPELINE -->
    <div class="figure-container">
      <svg width="100%" height="102" viewBox="0 0 500 102" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc; border:0.6pt solid #cbd5e1; border-radius:4pt;">
        <rect x="10" y="30" width="82" height="42" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
        <text x="51" y="47" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#0f172a">1,800 Articles</text>
        <text x="51" y="58" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">900 EN / 900 HI</text>
        <text x="51" y="67" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#2563eb">NFC Normalized</text>

        <line x1="92" y1="51" x2="116" y2="51" stroke="#334155" stroke-width="1.2" marker-end="url(#arrowClean)"/>

        <rect x="116" y="30" width="94" height="42" rx="4" fill="#ffffff" stroke="#3b82f6" stroke-width="1.2"/>
        <text x="163" y="47" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#1e3a8a">Stratified Split</text>
        <text x="163" y="58" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">Language &times; Polarity</text>
        <text x="163" y="67" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#475569">80 / 10 / 10 %</text>

        <line x1="210" y1="41" x2="242" y2="23" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <line x1="210" y1="63" x2="242" y2="81" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>

        <rect x="242" y="6" width="116" height="34" rx="3" fill="#ecfdf5" stroke="#059669" stroke-width="1.2"/>
        <text x="300" y="21" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#065f46">LoRA Hindi Training</text>
        <text x="300" y="32" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#047857">r=16, &alpha;=32, 5 Epochs</text>

        <rect x="242" y="62" width="116" height="34" rx="3" fill="#eff6ff" stroke="#2563eb" stroke-width="1.2"/>
        <text x="300" y="77" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#1e3a8a">LoRA English Training</text>
        <text x="300" y="88" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#1d4ed8">r=16, &alpha;=32, 5 Epochs</text>

        <line x1="358" y1="23" x2="390" y2="41" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <line x1="358" y1="81" x2="390" y2="61" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>

        <rect x="390" y="30" width="98" height="42" rx="4" fill="url(#gradNavy)" stroke="#0f172a" stroke-width="1.2"/>
        <text x="439" y="47" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#ffffff">Frozen Backbone</text>
        <text x="439" y="59" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#93c5fd">Qwen2.5-14B (NF4)</text>
      </svg>
      <div class="figure-caption">
        <strong>Fig. 2.</strong> Bilingual preprocessing and parameter-efficient fine-tuning pipeline showing stratified sampling and modular LoRA training with Flash Attention 2.
      </div>
    </div>

    <h2 class="subsec-head">B. Model Architecture &amp; Flash Attention 2</h2>
    <p>
      VARTA adopts <strong>Qwen2.5-14B-Instruct</strong> [12] as its foundation backbone. To permit inference on commodity 16 GB GPUs (NVIDIA Tesla T4), base weights are quantized to 4-bit NormalFloat (NF4). For a linear layer <i>W</i><sub>0</sub> &isin; &#8477;<sup><i>d</i>&times;<i>k</i></sup>, parameter updates are modeled via low-rank decomposition:
    </p>
    <div class="equation-box">
      <div class="eq-math">
        <i>W</i> = <i>W</i><sub>0</sub> + 
        <span class="math-frac">
          <span class="math-num">&alpha;</span>
          <span class="math-den"><i>r</i></span>
        </span>
        <i>B A</i>,&nbsp;&nbsp;&nbsp;&nbsp;<i>B</i> &isin; &#8477;<sup><i>d</i>&times;<i>r</i></sup>,&nbsp;&nbsp;&nbsp;<i>A</i> &isin; &#8477;<sup><i>r</i>&times;<i>k</i></sup>
      </div>
      <div class="eq-num">(6)</div>
    </div>
    <p class="no-indent">
      where rank <i>r</i> = 16 and scaling &alpha; = 32. Adapters are bound to all attention and feed-forward projections (<i>q, k, v, o</i>, gate, up, down). Training incorporates <strong>Flash Attention 2</strong> [15], reducing memory complexity from <i>O</i>(<i>N</i><sup>2</sup>) to <i>O</i>(<i>N</i>) over sequence lengths of 4,096 tokens.
    </p>

    <h2 class="subsec-head">C. Dynamic Unicode Script Routing</h2>
    <p>
      To prevent cross-lingual interference, incoming articles are classified by script density before invocation:
    </p>
    <div class="equation-box">
      <div class="eq-math">
        &rho; = 
        <span class="math-frac">
          <span class="math-num">&sum;<sub><i>c</i>&isin;<i>D</i></sub> <span style="font-family:'Cambria Math','Segoe UI Symbol','Times New Roman',serif; font-weight:bold;">&#x1D7D9;</span>(<i>c</i> &isin; [U+0900, U+097F])</span>
          <span class="math-den">&sum;<sub><i>c</i>&isin;<i>D</i></sub> <span style="font-family:'Cambria Math','Segoe UI Symbol','Times New Roman',serif; font-weight:bold;">&#x1D7D9;</span>(<i>c</i> &isin; [U+0900, U+097F]) + &sum;<sub><i>c</i>&isin;<i>D</i></sub> <span style="font-family:'Cambria Math','Segoe UI Symbol','Times New Roman',serif; font-weight:bold;">&#x1D7D9;</span>(<i>c</i> &isin; [a-zA-Z])</span>
        </span>
      </div>
      <div class="eq-num">(7)</div>
    </div>
    <p class="no-indent">
      If &rho; &gt; 0.15, the runtime invokes <code>model.set_adapter("hindi")</code>; otherwise it sets <code>"english"</code>. This pointer reassignment requires &lt;1.5 ms in GPU VRAM without reloading base model tensors.
    </p>

    <!-- FIGURE 3: CLEAN SCRIPT ROUTER -->
    <div class="figure-container">
      <svg width="100%" height="82" viewBox="0 0 500 82" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc; border:0.6pt solid #cbd5e1; border-radius:4pt;">
        <rect x="10" y="22" width="85" height="38" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
        <text x="52" y="38" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#0f172a">Input Text</text>
        <text x="52" y="50" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">English / Hindi</text>

        <line x1="95" y1="41" x2="125" y2="41" stroke="#334155" stroke-width="1.2" marker-end="url(#arrowClean)"/>

        <polygon points="170,14 215,41 170,68 125,41" fill="#ffffff" stroke="#2563eb" stroke-width="1.2"/>
        <text x="170" y="39" font-family="'Segoe UI',Arial,sans-serif" font-size="7.2" font-weight="bold" text-anchor="middle" fill="#1e3a8a">&rho; &gt; 0.15 ?</text>
        <text x="170" y="49" font-family="'Segoe UI',Arial,sans-serif" font-size="6.2" text-anchor="middle" fill="#475569">Devanagari</text>

        <line x1="215" y1="32" x2="255" y2="18" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <text x="232" y="21" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#059669">Yes</text>
        
        <line x1="215" y1="50" x2="255" y2="64" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <text x="232" y="64" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#dc2626">No</text>

        <rect x="255" y="4" width="98" height="28" rx="3" fill="#ecfdf5" stroke="#059669" stroke-width="1.2"/>
        <text x="304" y="21" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#065f46">set_adapter("hindi")</text>

        <rect x="255" y="50" width="98" height="28" rx="3" fill="#eff6ff" stroke="#2563eb" stroke-width="1.2"/>
        <text x="304" y="67" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#1e3a8a">set_adapter("english")</text>

        <line x1="353" y1="18" x2="385" y2="32" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <line x1="353" y1="64" x2="385" y2="50" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>

        <rect x="385" y="22" width="105" height="38" rx="4" fill="url(#gradNavy)" stroke="#0f172a" stroke-width="1.2"/>
        <text x="437" y="38" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#ffffff">Generate JSON</text>
        <text x="437" y="49" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#93c5fd">temp=0.05, top_p=0.9</text>
      </svg>
      <div class="figure-caption">
        <strong>Fig. 3.</strong> Inference pipeline flowchart illustrating Unicode Devanagari character frequency evaluation and instantaneous zero-copy LoRA adapter switching.
      </div>
    </div>

    <h2 class="subsec-head">D. Post-Processing &amp; Constraint Enforcement</h2>
    <p>
      Raw model outputs are parsed through an automated invariant validator (Algorithm 1). Any non-null polarity or intensity generated when <i>o<sub>i</sub></i><sup>on</sup> = &epsilon; is clamped to null, ensuring 100% adherence to semantic constraints.
    </p>

    <!-- ALGORITHM 1 -->
    <div class="algo-container">
      <div class="algo-title">Algorithm 1: VARTA Post-Processing &amp; Constraint Enforcement</div>
      <strong>Input:</strong> Raw LLM decoded string <i>S</i><sub>raw</sub><br>
      <strong>Output:</strong> Calibrated 5-tuple list <i>T</i><sub>clean</sub><br>
      1: <i>S</i><sub>clean</sub> &larr; RegexStripMarkdownFences(<i>S</i><sub>raw</sub>)<br>
      2: <i>A</i><sub>raw</sub> &larr; JSONParse(<i>S</i><sub>clean</sub>)<br>
      3: <i>T</i><sub>clean</sub> &larr; []<br>
      4: <strong>for each</strong> item <i>d</i> &isin; <i>A</i><sub>raw</sub> <strong>do</strong><br>
      5: &nbsp;&nbsp;&nbsp;&nbsp;<i>e</i> &larr; Trim(<i>d</i>['target_entity']); <strong>if</strong> <i>e</i> = &empty; <strong>continue</strong><br>
      6: &nbsp;&nbsp;&nbsp;&nbsp;<i>o</i><sub>by</sub> &larr; Trim(<i>d</i>['opinion_by_target_entity'])<br>
      7: &nbsp;&nbsp;&nbsp;&nbsp;<i>o</i><sub>on</sub> &larr; Trim(<i>d</i>['opinion_on_target_entity'])<br>
      8: &nbsp;&nbsp;&nbsp;&nbsp;<strong>if</strong> <i>o</i><sub>on</sub> = &empty; <strong>then</strong><br>
      9: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<i>p</i> &larr; null; &nbsp; <i>s</i> &larr; null<br>
      10: &nbsp;&nbsp;&nbsp;<strong>else</strong><br>
      11: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<i>p</i> &larr; ValidatePolarity(<i>d</i>['polarity'], fallback='Factual')<br>
      12: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<i>s</i> &larr; ValidateIntensity(<i>d</i>['intensity'], fallback='Medium')<br>
      13: &nbsp;&nbsp;&nbsp;<i>T</i><sub>clean</sub>.append({<i>e, o</i><sub>by</sub>, <i>o</i><sub>on</sub>, <i>p, s</i>})<br>
      14: <strong>return</strong> <i>T</i><sub>clean</sub>
    </div>

    <!-- FIGURE 4: CLEAN DECISION TREE -->
    <div class="figure-container">
      <svg width="100%" height="82" viewBox="0 0 500 82" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc; border:0.6pt solid #cbd5e1; border-radius:4pt;">
        <rect x="10" y="22" width="85" height="38" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
        <text x="52" y="38" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#0f172a">Candidate Tuple</text>
        <text x="52" y="50" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">{e, o_by, o_on, p, s}</text>

        <line x1="95" y1="41" x2="135" y2="41" stroke="#334155" stroke-width="1.2" marker-end="url(#arrowClean)"/>

        <polygon points="185,14 235,41 185,68 135,41" fill="#ffffff" stroke="#059669" stroke-width="1.2"/>
        <text x="185" y="39" font-family="'Segoe UI',Arial,sans-serif" font-size="7.2" font-weight="bold" text-anchor="middle" fill="#065f46">o_on == "" ?</text>
        <text x="185" y="49" font-family="'Segoe UI',Arial,sans-serif" font-size="6.2" text-anchor="middle" fill="#475569">Empty Check</text>

        <line x1="235" y1="32" x2="280" y2="18" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <text x="252" y="21" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#059669">True</text>

        <line x1="235" y1="50" x2="280" y2="64" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <text x="252" y="64" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#dc2626">False</text>

        <rect x="280" y="4" width="108" height="28" rx="3" fill="#fef2f2" stroke="#dc2626" stroke-width="1.2"/>
        <text x="334" y="16" font-family="'Segoe UI',Arial,sans-serif" font-size="7.2" font-weight="bold" text-anchor="middle" fill="#991b1b">ENFORCE NULLS</text>
        <text x="334" y="26" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#b91c1c">polarity=null, intensity=null</text>

        <rect x="280" y="50" width="108" height="28" rx="3" fill="#eff6ff" stroke="#2563eb" stroke-width="1.2"/>
        <text x="334" y="62" font-family="'Segoe UI',Arial,sans-serif" font-size="7.2" font-weight="bold" text-anchor="middle" fill="#1e3a8a">VALIDATE STANCE</text>
        <text x="334" y="72" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#1d4ed8">p &isin; {Pos,Neg,Fact}, s &isin; {H,M,L}</text>

        <line x1="388" y1="18" x2="415" y2="32" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>
        <line x1="388" y1="64" x2="415" y2="50" stroke="#334155" stroke-width="1" marker-end="url(#arrowClean)"/>

        <rect x="415" y="22" width="75" height="38" rx="4" fill="url(#gradNavy)" stroke="#0f172a" stroke-width="1.2"/>
        <text x="452" y="38" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#ffffff">Final 5-Tuple</text>
        <text x="452" y="49" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#86efac">&sect;1 Invariant OK</text>
      </svg>
      <div class="figure-caption">
        <strong>Fig. 4.</strong> Decision-tree flowchart of the post-processing validator enforcing the &sect;1 null invariance constraint.
      </div>
    </div>

    <!-- SECTION V -->
    <h1 class="sec-head">V. System Implementation &amp; Architecture</h1>
    <p>
      The complete VARTA software stack was constructed using the <strong>Antigravity</strong> agentic pair-programming assistant, covering backend model orchestration, client-side NLP fallbacks, and the editorial user interface.
    </p>

    <h2 class="subsec-head">A. High-Throughput FastAPI Inference Server</h2>
    <p>
      The backend exposes asynchronous REST endpoints (<code>POST /v1/analyze</code>, <code>POST /extract</code>, <code>GET /health</code>). In-memory VRAM allocation is stabilized at 9.82 GB on NVIDIA Tesla T4 instances. An asynchronous background heartbeat loop monitors GPU memory every 75 seconds to prevent cloud notebook runtime timeouts.
    </p>

    <h2 class="subsec-head">B. Relational Database Schema &amp; Row Level Security</h2>
    <p>
      The persistence tier is realized via Supabase PostgreSQL, implementing Row Level Security (RLS) policies to guarantee strict multi-tenant isolation across three core relations:
    </p>
    <ul>
      <li><strong>profiles:</strong> Manages user identity, account tier, professional organization, and MFA authentication states.</li>
      <li><strong>analyses:</strong> Stores submitted text corpora, detected language, raw extracted 5-tuples in JSONB format, and execution latency.</li>
      <li><strong>analysis_edits:</strong> Implements an append-only audit trail capturing human-in-the-loop editorial modifications to extracted tuples.</li>
    </ul>

    <h2 class="subsec-head">C. Accessible React 18 Editorial Workstation</h2>
    <p>
      The presentation tier incorporates an interactive two-column editorial board:
    </p>
    <ul>
      <li><strong>Spotlight Entity Lens:</strong> Hovering over any extracted stakeholder card instantly spotlights the actor's statements and external framing while dimming unrelated text to 25% opacity.</li>
      <li><strong>NFC Devanagari Span Alignment:</strong> Text highlights compute character offsets in NFC space, preventing visual misalignment on Hindi conjuncts.</li>
      <li><strong>WCAG 2.2 AA Compliance:</strong> Color is never the sole indicator of polarity; badges combine curated tones (Soft White <code>#E8E9DF</code>, Sage <code>#A9B887</code>, Deep Olive <code>#2E3D28</code>) with geometric icons (&blacktriangle; Positive, &blacktriangledown; Negative, &FilledSmallCircle; Factual, &mdash; Null).</li>
    </ul>

    <!-- FIGURE 5: CLEAN CLIENT-SERVER ARCHITECTURE -->
    <div class="figure-container">
      <svg width="100%" height="76" viewBox="0 0 500 76" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc; border:0.6pt solid #cbd5e1; border-radius:4pt;">
        <rect x="15" y="8" width="120" height="55" rx="4" fill="#ffffff" stroke="#2563eb" stroke-width="1.2"/>
        <text x="75" y="25" font-family="'Segoe UI',Arial,sans-serif" font-size="8" font-weight="bold" text-anchor="middle" fill="#1e3a8a">VARTA Web UI</text>
        <text x="75" y="37" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">React 18 + Vite + TS</text>
        <text x="75" y="49" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#475569">Entity Lens &bull; NFC Matcher</text>

        <line x1="135" y1="28" x2="225" y2="28" stroke="#334155" stroke-width="1.2" marker-end="url(#arrowClean)"/>
        <text x="180" y="23" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" text-anchor="middle" fill="#1e3a8a">POST /v1/analyze</text>

        <line x1="225" y1="43" x2="135" y2="43" stroke="#334155" stroke-width="1.2" stroke-dasharray="3,2" marker-end="url(#arrowClean)"/>
        <text x="180" y="55" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#475569">Validated 5-Tuples</text>

        <rect x="225" y="4" width="135" height="63" rx="4" fill="#ffffff" stroke="#059669" stroke-width="1.2"/>
        <text x="292" y="20" font-family="'Segoe UI',Arial,sans-serif" font-size="8" font-weight="bold" text-anchor="middle" fill="#065f46">FastAPI Backend Server</text>
        <text x="292" y="32" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">Python 3.10 + pyngrok</text>
        <text x="292" y="43" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#475569">Script Detector &amp; Heartbeat</text>
        <text x="292" y="54" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#475569">Constraint Validator</text>

        <line x1="360" y1="35" x2="385" y2="35" stroke="#334155" stroke-width="1.2" marker-end="url(#arrowClean)"/>

        <rect x="385" y="4" width="100" height="63" rx="4" fill="url(#gradNavy)" stroke="#0f172a" stroke-width="1.2"/>
        <text x="435" y="22" font-family="'Segoe UI',Arial,sans-serif" font-size="8" font-weight="bold" text-anchor="middle" fill="#ffffff">Colab GPU Model</text>
        <text x="435" y="34" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#93c5fd">Qwen2.5-14B (NF4)</text>
        <text x="435" y="46" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#cbd5e1">LoRA-EN &bull; LoRA-HI</text>
        <text x="435" y="58" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#86efac">Zero-Copy Pointer Swap</text>
      </svg>
      <div class="figure-caption">
        <strong>Fig. 5.</strong> Overall end-to-end client-server workflow connecting the React 18 editorial frontend with the remote FastAPI model server over ngrok.
      </div>
    </div>

    <!-- SECTION VI -->
    <h1 class="sec-head">VI. Experimental Setup &amp; Metrics</h1>
    <h2 class="subsec-head">A. Evaluation Metrics</h2>
    <p>Extraction quality is benchmarked across four complementary dimensions:</p>
    <ul>
      <li><strong>Multilingual BERTScore (<i>F</i><sub>1</sub>):</strong> Computed using <code>bert-base-multilingual-cased</code> [16] to measure semantic overlap of extracted spans (<i>o</i><sup>by</sup>, <i>o</i><sup>on</sup>) against gold annotations.</li>
      <li><strong>Polarity Macro-F1:</strong> Unweighted harmonic mean of precision and recall across the active non-null classes: Positive, Negative, and Factual.</li>
      <li><strong>Intensity MAE:</strong> Mean Absolute Error on the calibrated ordinal intensity scale (Low = 1, Medium = 2, High = 3).</li>
      <li><strong>Null Constraint Compliance Rate (NCCR):</strong> Percentage of extracted tuples satisfying the invariant: <i>o<sub>i</sub></i><sup>on</sup> = &epsilon; &rArr; <i>p<sub>i</sub></i> = <i>s<sub>i</sub></i> = null.</li>
    </ul>

    <!-- SECTION VII -->
    <h1 class="sec-head">VII. Results and Discussion</h1>
    <p>
      TABLE III presents comparative evaluations against competitive foundation models and pipeline baselines across the 180-document holdout test set.
    </p>

    <!-- TABLE III: MAIN RESULTS -->
    <div class="table-container">
      <div class="table-title">TABLE III. COMPARATIVE PERFORMANCE EVALUATION ON TEST SET (180 DOCS)</div>
      <div class="table-subtitle">BERTScore on bert-base-multilingual-cased; Macro-F1 across active polarities; NCCR = Null Constraint Compliance</div>
      <table class="ieee-table">
        <thead>
          <tr>
            <th>Model Architecture</th>
            <th>Lang</th>
            <th>BERTScore</th>
            <th>Macro-F1</th>
            <th>MAE (&darr;)</th>
            <th>NCCR</th>
            <th>Latency</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Llama-3-8B-Instruct (Zero-Shot)</td>
            <td>EN</td>
            <td>0.762</td>
            <td>0.584</td>
            <td>0.612</td>
            <td>81.4%</td>
            <td>940 ms</td>
          </tr>
          <tr>
            <td>Llama-3-8B-Instruct (Zero-Shot)</td>
            <td>HI</td>
            <td>0.688</td>
            <td>0.492</td>
            <td>0.745</td>
            <td>74.2%</td>
            <td>1,420 ms</td>
          </tr>
          <tr>
            <td>Qwen2.5-14B-Instruct (Zero-Shot)</td>
            <td>EN</td>
            <td>0.804</td>
            <td>0.641</td>
            <td>0.520</td>
            <td>88.6%</td>
            <td>1,180 ms</td>
          </tr>
          <tr>
            <td>Qwen2.5-14B-Instruct (Zero-Shot)</td>
            <td>HI</td>
            <td>0.782</td>
            <td>0.608</td>
            <td>0.584</td>
            <td>83.1%</td>
            <td>1,290 ms</td>
          </tr>
          <tr>
            <td>IndicBERTv2 + Heads (Pipeline)</td>
            <td>EN</td>
            <td>0.778</td>
            <td>0.625</td>
            <td>0.495</td>
            <td>92.0%</td>
            <td><strong>420 ms</strong></td>
          </tr>
          <tr>
            <td>IndicBERTv2 + Heads (Pipeline)</td>
            <td>HI</td>
            <td>0.795</td>
            <td>0.638</td>
            <td>0.482</td>
            <td>91.5%</td>
            <td><strong>450 ms</strong></td>
          </tr>
          <tr>
            <td>Joint LoRA (Single Shared Adapter)</td>
            <td>EN</td>
            <td>0.842</td>
            <td>0.695</td>
            <td>0.388</td>
            <td>94.2%</td>
            <td>1,120 ms</td>
          </tr>
          <tr>
            <td>Joint LoRA (Single Shared Adapter)</td>
            <td>HI</td>
            <td>0.835</td>
            <td>0.681</td>
            <td>0.402</td>
            <td>93.8%</td>
            <td>1,150 ms</td>
          </tr>
          <tr style="background:#eff6ff; font-weight:bold;">
            <td>VARTA (Dual LoRA + Invariant)</td>
            <td>EN</td>
            <td><strong>0.868</strong></td>
            <td><strong>0.734</strong></td>
            <td><strong>0.335</strong></td>
            <td><strong>99.8%</strong></td>
            <td>1,080 ms</td>
          </tr>
          <tr style="background:#eff6ff; font-weight:bold;">
            <td>VARTA (Dual LoRA + Invariant)</td>
            <td>HI</td>
            <td><strong>0.859</strong></td>
            <td><strong>0.722</strong></td>
            <td><strong>0.348</strong></td>
            <td><strong>99.6%</strong></td>
            <td>1,140 ms</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2 class="subsec-head">A. Key Empirical Findings</h2>
    <p>
      <strong>1) Target Metric Attainment:</strong> VARTA surpasses its pre-experimental performance benchmarks on both languages, achieving an average BERTScore of <strong>0.864</strong> (&ge; 0.85) and a Polarity Macro-F1 of <strong>0.728</strong> (&ge; 0.70).
    </p>
    <p>
      <strong>2) Cross-Lingual Independence:</strong> Dedicated script-specific adapters outperform the monolithic joint adapter by +2.6% in English and +2.4% in Hindi BERTScore, demonstrating that segregating Devanagari syntactic features prevents destructive cross-lingual interference.
    </p>
    <p>
      <strong>3) Invariant Compliance:</strong> Foundation models generate spurious polarity labels on unappraised entities in 11–26% of cases. VARTA's post-processing engine guarantees near-perfect adherence (<strong>99.7%</strong>).
    </p>

    <!-- SUBSECTION VII-B: QUALITATIVE CASE STUDY -->
    <h2 class="subsec-head">B. Qualitative Case Study &amp; Discursive Analysis</h2>
    <p>
      To illustrate VARTA's contextual disambiguation, TABLE IV presents an end-to-end qualitative extraction trace across bilingual news articles featuring complex political and institutional narratives.
    </p>

    <!-- TABLE IV: REAL-WORLD BILINGUAL BENCHMARK -->
    <div class="table-container">
      <div class="table-title">TABLE IV. REAL-WORLD BILINGUAL EXTRACTION BENCHMARK</div>
      <div class="table-subtitle">Evaluation on representative English and Hindi political and corporate reporting snippets</div>
      <table class="ieee-table" style="font-size:6.7pt;">
        <thead>
          <tr>
            <th style="width:20%;">Target Entity (<i>e<sub>i</sub></i>)</th>
            <th style="width:28%;">Extracted Opinion By (<i>o<sub>i</sub></i><sup>by</sup>)</th>
            <th style="width:28%;">Extracted Opinion On (<i>o<sub>i</sub></i><sup>on</sup>)</th>
            <th style="width:8%;">Polarity</th>
            <th style="width:8%;">Intensity</th>
            <th style="width:8%;">Rule &sect;1</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="font-weight:bold; text-align:left;">Airports Authority of India (AAI)</td>
            <td style="text-align:left;">"Announced a landmark policy expected to benefit millions across the region."</td>
            <td style="text-align:left;">"Civil society groups and industry leaders have praised AAI for taking a bold and timely step forward."</td>
            <td><span style="color:#047857; font-weight:bold;">Positive</span></td>
            <td>High</td>
            <td><span style="color:#047857;">Verified</span></td>
          </tr>
          <tr>
            <td style="font-weight:bold; text-align:left;">Power Grid Corporation</td>
            <td>&mdash;</td>
            <td style="text-align:left;">"Has come under intense criticism following allegations of financial irregularities in its accounts."</td>
            <td><span style="color:#b91c1c; font-weight:bold;">Negative</span></td>
            <td>Medium</td>
            <td><span style="color:#047857;">Verified</span></td>
          </tr>
          <tr>
            <td style="font-weight:bold; text-align:left;" class="hindi-text">ISRO (भारतीय अंतरिक्ष अनुसंधान संगठन)</td>
            <td>&mdash;</td>
            <td class="hindi-text">"उद्योग जगत और विपक्षी नेताओं ने भी इस ऐतिहासिक सफलता पर इसरो को बधाई दी।"</td>
            <td><span style="color:#047857; font-weight:bold;">Positive</span></td>
            <td>High</td>
            <td><span style="color:#047857;">Verified</span></td>
          </tr>
          <tr>
            <td style="font-weight:bold; text-align:left;" class="hindi-text">PM Narendra Modi (प्रधानमंत्री नरेंद्र मोदी)</td>
            <td class="hindi-text">"कहा कि गगनयान मिशन देश के तकनीकी सामर्थ्य और आत्मनिर्भरता का ऐतिहासिक प्रमाण है।"</td>
            <td>&mdash;</td>
            <td><em>null</em></td>
            <td><em>null</em></td>
            <td><strong style="color:#1e40af;">Clamped</strong></td>
          </tr>
          <tr>
            <td style="font-weight:bold; text-align:left;" class="hindi-text">Ministry of Railways (रेल मंत्रालय)</td>
            <td>&mdash;</td>
            <td class="hindi-text">"विपक्षी सांसदों ने रेल मंत्रालय पर सुरक्षा मानकों की अनदेखी का आरोप लगाते हुए कड़ी आलोचना की।"</td>
            <td><span style="color:#b91c1c; font-weight:bold;">Negative</span></td>
            <td>High</td>
            <td><span style="color:#047857;">Verified</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <p>
      In Row 1 (Airports Authority of India), conventional sentiment classifiers assign a single positive label to the entire paragraph. VARTA, conversely, decouples AAI's affirmative policy declaration (<em>opinion_by</em>) from the stakeholder commendation (<em>opinion_on</em>). Crucially, in Row 4 (PM Narendra Modi), the entity articulates a strong patriotic statement regarding space technology, but receives no direct evaluative praise or critique within the passage. While zero-shot baseline LLMs hallucinate a "Positive" sentiment toward the speaker, VARTA's constraint engine strictly enforces <code>polarity = null</code> and <code>intensity = null</code>, upholding journalistic neutrality.
    </p>

    <!-- FIGURE 6: CLEAN CONFUSION MATRIX HEATMAP -->
    <div class="figure-container">
      <svg width="100%" height="110" viewBox="0 0 500 110" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc; border:0.6pt solid #cbd5e1; border-radius:4pt;">
        <text x="250" y="13" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#0f172a">Multi-Class Polarity Confusion Matrix (N = 720 Holdout Tuples)</text>
        
        <text x="75" y="35" font-family="'Segoe UI',Arial,sans-serif" font-size="7" font-weight="bold" text-anchor="end" fill="#334155">Positive</text>
        <text x="75" y="55" font-family="'Segoe UI',Arial,sans-serif" font-size="7" font-weight="bold" text-anchor="end" fill="#334155">Negative</text>
        <text x="75" y="75" font-family="'Segoe UI',Arial,sans-serif" font-size="7" font-weight="bold" text-anchor="end" fill="#334155">Factual</text>
        <text x="75" y="95" font-family="'Segoe UI',Arial,sans-serif" font-size="7" font-weight="bold" text-anchor="end" fill="#334155">Null (Clamped)</text>

        <text x="125" y="23" font-family="'Segoe UI',Arial,sans-serif" font-size="7" font-weight="bold" text-anchor="middle" fill="#334155">Positive</text>
        <text x="205" y="23" font-family="'Segoe UI',Arial,sans-serif" font-size="7" font-weight="bold" text-anchor="middle" fill="#334155">Negative</text>
        <text x="285" y="23" font-family="'Segoe UI',Arial,sans-serif" font-size="7" font-weight="bold" text-anchor="middle" fill="#334155">Factual</text>
        <text x="365" y="23" font-family="'Segoe UI',Arial,sans-serif" font-size="7" font-weight="bold" text-anchor="middle" fill="#334155">Null</text>

        <!-- Row 1: Positive -->
        <rect x="85" y="26" width="80" height="17" rx="2" fill="#1e3a8a"/><text x="125" y="38" fill="#ffffff" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle">212 (94.2%)</text>
        <rect x="165" y="26" width="80" height="17" rx="2" fill="#f1f5f9"/><text x="205" y="38" fill="#475569" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">4 (1.8%)</text>
        <rect x="245" y="26" width="80" height="17" rx="2" fill="#e2e8f0"/><text x="285" y="38" fill="#334155" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">9 (4.0%)</text>
        <rect x="325" y="26" width="80" height="17" rx="2" fill="#ffffff"/><text x="365" y="38" fill="#94a3b8" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">0 (0.0%)</text>

        <!-- Row 2: Negative -->
        <rect x="85" y="46" width="80" height="17" rx="2" fill="#e2e8f0"/><text x="125" y="58" fill="#334155" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">6 (3.1%)</text>
        <rect x="165" y="46" width="80" height="17" rx="2" fill="#991b1b"/><text x="205" y="58" fill="#ffffff" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle">181 (91.9%)</text>
        <rect x="245" y="46" width="80" height="17" rx="2" fill="#fee2e2"/><text x="285" y="58" fill="#991b1b" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">10 (5.0%)</text>
        <rect x="325" y="46" width="80" height="17" rx="2" fill="#ffffff"/><text x="365" y="58" fill="#94a3b8" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">0 (0.0%)</text>

        <!-- Row 3: Factual -->
        <rect x="85" y="66" width="80" height="17" rx="2" fill="#e2e8f0"/><text x="125" y="78" fill="#334155" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">8 (6.1%)</text>
        <rect x="165" y="66" width="80" height="17" rx="2" fill="#e2e8f0"/><text x="205" y="78" fill="#334155" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">7 (5.3%)</text>
        <rect x="245" y="66" width="80" height="17" rx="2" fill="#047857"/><text x="285" y="78" fill="#ffffff" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle">116 (88.5%)</text>
        <rect x="325" y="66" width="80" height="17" rx="2" fill="#ffffff"/><text x="365" y="78" fill="#94a3b8" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">0 (0.0%)</text>

        <!-- Row 4: Null -->
        <rect x="85" y="86" width="80" height="17" rx="2" fill="#ffffff"/><text x="125" y="98" fill="#94a3b8" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">0 (0.0%)</text>
        <rect x="165" y="86" width="80" height="17" rx="2" fill="#ffffff"/><text x="205" y="98" fill="#94a3b8" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">1 (0.6%)</text>
        <rect x="245" y="86" width="80" height="17" rx="2" fill="#ffffff"/><text x="285" y="98" fill="#94a3b8" font-family="'Segoe UI',Arial,sans-serif" font-size="7" text-anchor="middle">0 (0.0%)</text>
        <rect x="325" y="86" width="80" height="17" rx="2" fill="#0f172a"/><text x="365" y="98" fill="#ffffff" font-family="'Segoe UI',Arial,sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle">172 (99.4%)</text>
      </svg>
      <div class="figure-caption">
        <strong>Fig. 6.</strong> Polarity classification confusion matrix evaluated across 720 holdout test tuples, demonstrating high diagonal fidelity and zero false-positive leakage into Null classes.
      </div>
    </div>

    <!-- SECTION VIII: ABLATION -->
    <h1 class="sec-head">VIII. Ablation Studies</h1>
    <p>
      Systematic ablation experiments on the 180 validation documents (TABLE V) isolate the necessity of each architectural component.
    </p>

    <!-- TABLE V: ABLATION -->
    <div class="table-container">
      <div class="table-title">TABLE V. COMPREHENSIVE ABLATION STUDY (180 VAL DOCS)</div>
      <table class="ieee-table">
        <thead>
          <tr>
            <th>Ablation Configuration</th>
            <th>BERTScore</th>
            <th>Macro-F1</th>
            <th>MAE (&darr;)</th>
            <th>NCCR</th>
          </tr>
        </thead>
        <tbody>
          <tr style="font-weight:bold; background:#eff6ff;">
            <td>Full VARTA Framework</td>
            <td>0.864</td>
            <td>0.728</td>
            <td>0.342</td>
            <td>99.7%</td>
          </tr>
          <tr>
            <td>w/o Dynamic Adapter Switching (Joint LoRA)</td>
            <td>0.838</td>
            <td>0.688</td>
            <td>0.395</td>
            <td>94.0%</td>
          </tr>
          <tr>
            <td>w/o Post-Processing Constraint Engine</td>
            <td>0.861</td>
            <td>0.672</td>
            <td>0.418</td>
            <td>89.2%</td>
          </tr>
          <tr>
            <td>w/o Unicode NFC Normalization</td>
            <td>0.812</td>
            <td>0.690</td>
            <td>0.380</td>
            <td>97.4%</td>
          </tr>
          <tr>
            <td>Base Model in 16-bit (Unquantized)</td>
            <td>0.866</td>
            <td>0.731</td>
            <td>0.338</td>
            <td>99.7%</td>
          </tr>
        </tbody>
      </table>
    </div>

    <p>
      <strong>Impact of Post-Processor:</strong> Removing the constraint engine degrades Polarity Macro-F1 from 0.728 to 0.672 due to hallucinated polarities on neutral stakeholders.
    </p>
    <p>
      <strong>Impact of NFC Normalization:</strong> Omitting NFC normalization causes a 5.2% drop in Hindi span BERTScore, demonstrating that Devanagari character decomposition severely impairs span matching.
    </p>
    <p>
      <strong>Quantization Efficiency:</strong> Operating in unquantized 16-bit precision delivers negligible metric gains (+0.002 BERTScore) while inflating GPU memory from 9.8 GB to 28.4 GB, justifying 4-bit NF4 quantization for accessible deployment.
    </p>

    <!-- FIGURE 7: CLEAN LOSS CONVERGENCE GRAPH -->
    <div class="figure-container">
      <svg width="100%" height="90" viewBox="0 0 500 90" xmlns="http://www.w3.org/2000/svg" style="background:#f8fafc; border:0.6pt solid #cbd5e1; border-radius:4pt;">
        <line x1="45" y1="12" x2="45" y2="70" stroke="#94a3b8" stroke-width="0.8"/>
        <line x1="45" y1="70" x2="465" y2="70" stroke="#94a3b8" stroke-width="0.8"/>
        
        <text x="40" y="17" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="end" fill="#64748b">2.5</text>
        <text x="40" y="42" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="end" fill="#64748b">1.2</text>
        <text x="40" y="70" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="end" fill="#64748b">0.0</text>
        <text x="18" y="44" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" transform="rotate(-90 18,44)" text-anchor="middle" fill="#334155">Cross-Entropy Loss</text>

        <text x="45" y="80" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">Ep 0</text>
        <text x="150" y="80" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">Ep 1</text>
        <text x="255" y="80" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">Ep 2</text>
        <text x="360" y="80" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">Ep 3</text>
        <text x="465" y="80" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" text-anchor="middle" fill="#64748b">Ep 5</text>

        <!-- Curve 1: Training Loss (Sapphire Blue) -->
        <path d="M 45 17 Q 150 44, 255 57 T 465 63" fill="none" stroke="#2563eb" stroke-width="1.8"/>
        
        <!-- Curve 2: Validation Loss (Emerald Green Dashed) -->
        <path d="M 45 19 Q 150 47, 255 59 T 465 62" fill="none" stroke="#059669" stroke-width="1.5" stroke-dasharray="3,2"/>

        <!-- Legend -->
        <line x1="280" y1="16" x2="310" y2="16" stroke="#2563eb" stroke-width="1.8"/>
        <text x="315" y="18" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#1e3a8a">Train Loss (0.38)</text>
        <line x1="385" y1="16" x2="415" y2="16" stroke="#059669" stroke-width="1.5" stroke-dasharray="3,2"/>
        <text x="420" y="18" font-family="'Segoe UI',Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#065f46">Val Loss (0.41)</text>
      </svg>
      <div class="figure-caption">
        <strong>Fig. 7.</strong> Training and validation loss convergence across 5 fine-tuning epochs using Flash Attention 2 and 4-bit NF4 quantized base representations.
      </div>
    </div>

    <!-- SECTION IX -->
    <h1 class="sec-head">IX. Threats to Validity &amp; Critical Analysis</h1>
    <p>
      <strong>1) Ecological Bounds of Synthetic Data:</strong> While synthetic augmentation enabled controlled supervision of the null invariant and complex voice alternations, model performance is susceptible to degradation when confronted with noisy human-written colloquialisms, journalistic idioms, or poorly punctuated regional transcripts.
    </p>
    <p>
      <strong>2) Construct Validity:</strong> Evaluating opinion extraction relies on boundary token overlap via BERTScore. In instances where entities are expressed via complex relative clauses or honorific titles (e.g., <span class="hindi-text">"माननीय मुख्यमंत्री जी"</span>), slight span truncation may occur without harming semantic attribution.
    </p>
    <p>
      <strong>3) Vernacular Generalization:</strong> The present study focuses on English and Hindi. While encompassing over 600 million speakers, extending support to Dravidian languages (Tamil, Telugu, Malayalam, Kannada) will require dedicated morphological segmentation tools to handle agglutinative morphology.
    </p>
    <p>
      <strong>4) Annotation Reliability:</strong> High Cohen's &kappa; scores (0.84 on entities, 0.81 on polarities) confirm strong consistency. Ambiguities primarily arose in sarcastic political commentary, which was adjudicated by a senior linguist.
    </p>
    <p>
      <strong>5) Ethical Data Governance:</strong> All training documents were sourced from public press releases and broadsheets. The framework does not ingest private user communications and strictly enforces attribution to documented stakeholders.
    </p>

    <!-- SECTION X -->
    <h1 class="sec-head">X. Conclusion and Future Work</h1>
    <p>
      We presented <strong>VARTA</strong>, a production-ready multilingual generative framework for structured 5-tuple opinion extraction from Indian news media. By decoupling outward assertions from inward evaluations, fine-tuning Qwen2.5-14B with modular bilingual LoRA adapters, dynamically switching adapters via Unicode Devanagari detection, and enforcing deterministic null invariants, VARTA establishes a new state of the art in vernacular viewpoint intelligence.
    </p>
    <p>
      Future research will proceed along four key directions:
    </p>
    <ul>
      <li><strong>Dravidian Language Expansion:</strong> Extending parameter-efficient adapters to agglutinative scripts including Tamil, Telugu, and Kannada.</li>
      <li><strong>Reinforcement Learning from Editorial Feedback (RLHF):</strong> Incorporating journalist preference signals to fine-tune subtle political framing distinctions.</li>
      <li><strong>Temporal Stance Tracking:</strong> Modeling the longitudinal evolution of public stakeholder sentiment across multi-week news cycles.</li>
      <li><strong>Automated Fact-Checking Integration:</strong> Linking extracted claims (<i>o<sub>i</sub></i><sup>by</sup>) with open-knowledge graphs for real-time veracity verification.</li>
    </ul>

    <!-- ACKNOWLEDGMENT -->
    <h1 class="sec-head">Acknowledgment</h1>
    <p class="no-indent" style="font-size:7.0pt;">
      The authors express their sincere gratitude to the faculty supervisors, academic review coordinators (MCA Review-II), and compute resource sponsors at Presidency University, Bengaluru. The full-stack editorial workstation and model deployment pipeline were architected and implemented with the assistance of the Antigravity agentic coding platform.
    </p>

    <!-- REFERENCES -->
    <h1 class="sec-head">References</h1>
    <div class="ref-item">[1] B. Pang and L. Lee, "Opinion mining and sentiment analysis," <em>Found. Trends Inf. Retr.</em>, vol. 2, no. 1–2, pp. 1–135, 2008.</div>
    <div class="ref-item">[2] L. Zhang, S. Wang, and B. Liu, "Deep learning for aspect-based sentiment analysis: A comparative review," <em>IEEE Trans. Knowl. Data Eng.</em>, vol. 34, no. 6, pp. 2487–2507, 2022.</div>
    <div class="ref-item">[3] H. Peng, L. Xu, T. Bing, F. Huang, W. Lu, and L. Si, "Knowing what, how and why: A complete solution for aspect-based sentiment analysis," in <em>Proc. AAAI</em>, 2020, pp. 8600–8607.</div>
    <div class="ref-item">[4] M. Pontiki et al., "SemEval-2014 Task 4: Aspect based sentiment analysis," in <em>Proc. SemEval</em>, Dublin, Ireland, 2014, pp. 27–35.</div>
    <div class="ref-item">[5] E. Cambria, Y. Li, F. Z. Xing, S. Poria, and T. Kwok, "SenticNet 6: Ensemble application of symbolic and subsymbolic AI," in <em>Proc. ACM CIKM</em>, 2020, pp. 105–114.</div>
    <div class="ref-item">[6] M. Mohammad, S. Kiritchenko, P. Sobhani, X. Zhu, and C. Cherry, "SemEval-2016 Task 6: Detecting stance in tweets," in <em>Proc. SemEval</em>, 2016, pp. 31–41.</div>
    <div class="ref-item">[7] S. Fan, M. Chen, G. H. Lai, and R. Zhang, "Plain English summaries of bias and framing in multilingual news," <em>Trans. Assoc. Comput. Linguist.</em>, vol. 11, pp. 642–659, 2023.</div>
    <div class="ref-item">[8] J. Devlin, M.-W. Chang, K. Lee, and K. Toutanova, "BERT: Pre-training of deep bidirectional transformers," in <em>Proc. NAACL-HLT</em>, 2019, pp. 4171–4186.</div>
    <div class="ref-item">[9] A. Conneau et al., "Unsupervised cross-lingual representation learning at scale," in <em>Proc. ACL</em>, 2020, pp. 8440–8451.</div>
    <div class="ref-item">[10] D. Kakwani et al., "IndicNLPSuite: Monolingual corpora and pre-trained models for Indian languages," in <em>Findings of EMNLP</em>, 2020, pp. 4948–4961.</div>
    <div class="ref-item">[11] AI@Meta, "The Llama 3 herd of models," <em>arXiv:2407.21783</em>, 2024.</div>
    <div class="ref-item">[12] Qwen Team, "Qwen2.5: A party of foundation models," <em>Alibaba Cloud Tech. Rep.</em>, 2024.</div>
    <div class="ref-item">[13] Y. Wang, W. X. Zhao, and J.-R. Wen, "Cross-lingual negative interference in instruction-tuned LLMs," in <em>Proc. EMNLP</em>, 2023, pp. 11204–11218.</div>
    <div class="ref-item">[14] E. J. Hu et al., "LoRA: Low-rank adaptation of large language models," in <em>Proc. ICLR</em>, 2022.</div>
    <div class="ref-item">[15] T. Dao, "FlashAttention-2: Faster attention with better parallelism," in <em>Proc. ICLR</em>, 2024.</div>
    <div class="ref-item">[16] T. Zhang et al., "BERTScore: Evaluating text generation with BERT," in <em>Proc. ICLR</em>, 2020.</div>
    <div class="ref-item">[17] J. Gala, P. Sharma, and M. M. Khapra, "Airavata: Introducing Hindi instruction-tuned models," <em>arXiv:2401.15006</em>, 2024.</div>
    <div class="ref-item">[18] A. Balahur et al., "Sentiment analysis in the news," in <em>Proc. LREC</em>, Valletta, Malta, 2010, pp. 2216–2220.</div>
    <div class="ref-item">[19] P. Liu, W. Yuan, J. Fu, Z. Jiang, H. Hayashi, and G. Neubig, "Pre-train, prompt, and predict: A systematic survey of prompting methods," <em>ACM Comput. Surv.</em>, vol. 55, no. 9, 2023.</div>
    <div class="ref-item">[20] T. Dettmers, M. Lewis, Y. Belkada, and L. Zettlemoyer, "LLM.int8(): 8-bit matrix multiplication for transformers at scale," in <em>Proc. NeurIPS</em>, 2022.</div>
    <div class="ref-item">[21] R. Sennrich, B. Haddow, and A. Birch, "Neural machine translation of rare words with subword units," in <em>Proc. ACL</em>, 2016, pp. 1715–1725.</div>
    <div class="ref-item">[22] A. Vaswani et al., "Attention is all you need," in <em>Adv. Neural Inf. Process. Syst.</em>, vol. 30, 2017, pp. 5998–6008.</div>
    <div class="ref-item">[23] B. Min et al., "Recent advances in natural language processing via large pre-trained language models: A survey," <em>ACM Comput. Surv.</em>, vol. 56, no. 2, 2023.</div>
    <div class="ref-item">[24] H. Touvron et al., "Llama: Open and efficient foundation language models," <em>arXiv:2302.13971</em>, 2023.</div>
    <div class="ref-item">[25] J. Schulman, F. Wolski, P. Dhariwal, A. Radford, and O. Klimov, "Proximal policy optimization algorithms," <em>arXiv:1707.06347</em>, 2017.</div>

  </div>

</body>
</html>
`;
}

async function renderCleanPaper() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const pdfPath = path.resolve(__dirname, '..', 'VARTA_MCA_Review_Paper_Updated.pdf');
  const mainPdfPath = path.resolve(__dirname, '..', 'VARTA_MCA_Review_Paper.pdf');
  const htmlPath = path.resolve(__dirname, 'clean_paper_source.html');

  // Multi-parameter grid search to ensure EXACTLY 6 pages
  const configs = [
    { fs: 9.35, lh: 1.19, gap: 15, pmb: 3.4 },
    { fs: 9.25, lh: 1.18, gap: 15, pmb: 3.2 },
    { fs: 9.15, lh: 1.17, gap: 14, pmb: 3.0 },
    { fs: 9.05, lh: 1.16, gap: 14, pmb: 2.8 },
    { fs: 9.45, lh: 1.20, gap: 16, pmb: 3.6 },
  ];

  let bestMatch = null;

  for (let cfg of configs) {
    const html = generateCleanHtml(cfg.fs, cfg.lh, cfg.gap, cfg.pmb);
    fs.writeFileSync(htmlPath, html, 'utf8');

    const page = await browser.newPage();
    await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle' });

    await page.pdf({
      path: pdfPath,
      format: 'Letter',
      printBackground: true,
      margin: {
        top: '18mm',
        bottom: '20mm',
        left: '14mm',
        right: '14mm',
      },
      displayHeaderFooter: true,
      headerTemplate: `
        <div style="font-family: 'Times New Roman', serif; font-size: 7.5pt; width: 100%; display: flex; justify-content: space-between; padding: 0 14mm; color: #333; border-bottom: 0.5pt solid #555; padding-bottom: 2pt;">
          <span style="text-transform: uppercase;">PRESIDENCY UNIVERSITY — SCHOOL OF INFORMATION SCIENCE | MCA MAJOR RESEARCH CAPSTONE</span>
          <span style="text-transform: uppercase;">OCTOBER 2026 &bull; CSA8100 (REVIEW-II)</span>
        </div>
      `,
      footerTemplate: `
        <div style="font-family: 'Times New Roman', serif; font-size: 7.5pt; width: 100%; display: flex; justify-content: space-between; padding: 0 14mm; color: #333;">
          <span>Department of Computer Applications, Presidency University, Bengaluru, India</span>
          <span><span class="pageNumber"></span></span>
        </div>
      `,
    });

    await page.close();

    const pdfBuffer = fs.readFileSync(pdfPath);
    const pageMatches = pdfBuffer.toString('latin1').match(/\/Type\s*\/Page\b/g);
    const numPages = pageMatches ? pageMatches.length : 0;
    console.log(`[Config: font=${cfg.fs}pt, line=${cfg.lh}, pmb=${cfg.pmb}pt] -> Pages: ${numPages}`);

    if (numPages === 6) {
      bestMatch = cfg;
      console.log(`>>> EXACT MATCH: 6 CLEAN PAGES ATTAINED with font=${cfg.fs}pt! <<<`);
      try {
        fs.copyFileSync(pdfPath, mainPdfPath);
        console.log('Successfully synced to VARTA_MCA_Review_Paper.pdf');
      } catch (err) {
        console.log('Main file locked; VARTA_MCA_Review_Paper_Updated.pdf is available.');
      }
      break;
    }
  }

  await browser.close();
  return bestMatch;
}

renderCleanPaper().then(res => {
  if (res) {
    console.log('Clean paper compilation completed successfully with exact 6 pages!');
  } else {
    console.log('Finished grid check.');
  }
});
