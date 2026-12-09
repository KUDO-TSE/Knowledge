# KUDO AI features overview and technical specification (2026)

www.kudo.ai
  legal@kudo.ai

KUDO AI Features Overview

1. Key Capabilities

  •  Speech-to-Speech Translation: Real-time audio interpretation with multilingual voice synthesis in 60+ languages
  •  Live Captions: Automatic real-time captioning and subtitle generation
  •  Platform Integration: Native support for Microsoft Teams, Zoom, and embeddable widgets for any platform
  •  AI Summaries: Optional GPT-powered meeting summaries and content insights
  •  Custom Glossaries: Brand-specific terminology, acronyms, and Do-Not-Translate (DNT) terms

2. AI Engine Architecture
KUDO AI uses a cascading speech translation architecture that combines proprietary intellectual property with best-in-class
third-party technologies. The system dynamically selects components based on language pair, integration type, modality,
and session configuration to optimize for accuracy, fluency, and latency.

2.1 Dual Modality Approach

Audio + Captions (ASR → MT → TTS Pipeline)
This modality uses a three-stage cascading pipeline:

  •  1. ASR (Automatic Speech Recognition): Converts spoken audio into text transcription
  •  2. MT (Machine Translation): Translates the transcribed text into target language(s)
  •  3. TTS (Text-to-Speech): Generates synthesized speech in the target language

Advantages: Higher accuracy, greater customization, support for glossaries and DNT terms

Best For: Board meetings, customer presentations, executive communications, technical conferences

Captions-Only (Direct Speech Translation)
This modality performs speech recognition and translation in a single integrated step, producing translated captions directly
from the audio stream without intermediate text generation.

Advantages: Lower latency, faster real-time delivery

Best For: High-volume webinars, training sessions, live broadcasts

  KUDO Inc. | Headquarters: 224 West 35th Street, Suite 500 #781, New York, NY 10001 USA | +1 374 943-9056

  www.kudo.ai
  legal@kudo.ai

2.2 Proprietary Segmentation Layer
KUDO’s internally developed segmentation layer determines how incoming speech is divided into segments before
translation. This component is critical for balancing two competing objectives:

  •  Latency Reduction: Smaller segments translate faster
  • Translation Quality: Larger segments provide more context for accurate translation
The segmentation layer uses linguistic cues, pause detection, and semantic boundaries to optimize segment division
dynamically based on the language pair and speaking style.

3. AI Components & Third-Party Models
KUDO AI utilizes four core AI components in its translation pipeline. All components rely on third-party AI models selected
for their performance, language coverage, and reliability in real-time environments.

Component 1: Automatic Speech Recognition (ASR)
Function: Converts spoken audio into written text in real-time

Third-Party Providers
  •  Microsoft Azure Speech-to-Text: Cloud-based speech recognition service with broad language support and
  enterprise-grade reliability
  • Speechmatics: Enhanced real-time speech recognition with strong accent coverage and support for
  underrepresented languages
Usage: Primary speech-to-text transcription for live interpretation and captioning

Component 2: Machine Translation (MT)
Function: Translates transcribed text from source language to target language(s)

Third-Party Providers
  •  DeepL Translator: Neural machine translation with exceptional accuracy for European languages, frequently rated
  highest in blind human evaluations
  •  Microsoft Azure Translator: Neural machine translation with broad global language coverage across 100+ languages

Usage: Real-time translation of transcribed speech content between languages

  KUDO Inc. | Headquarters: 224 West 35th Street, Suite 500 #781, New York, NY 10001 USA | +1 374 943-9056

  www.kudo.ai
  legal@kudo.ai

Component 3: Large Language Model (LLM)
Function: Generates AI-powered summaries and content analysis

Third-Party Provider
  •  Azure AI Service: Language models for summarization
Usage: Optional feature enabled on-demand for creating meeting summaries and content insights. Note: This component is
NOT used for core translation functions.

Component 4: Text-to-Speech (TTS)
Function: Converts translated text back into natural-sounding speech audio

Third-Party Providers
  •  Google Cloud Text-to-Speech: Neural voice synthesis with 380+ voices across multiple languages and dialects
  •  Microsoft Azure Neural Text-to-Speech: High-quality speech synthesis with 446+ voices and enhanced
  expressiveness
Usage: Audio output for interpretation, voice-over, and accessibility features

2026 Enhancement: KUDO has expanded its AI voice library with lifelike, expressive, and culturally accurate voices across 8
languages, with plans to introduce gender-selectable AI voice options by language.

4. Data Privacy & Security

4.1 Core Privacy Principles
  •  No Training on Customer Data: KUDO does NOT use customer data to train or improve AI models. Customer audio,
  transcripts, and translations are processed solely for service delivery.
  •  Ephemeral Processing: Data is handled ephemerally by default, processed in real-time for translation and
  captioning, and not retained unless explicitly configured by the customer.
  •  No PII Sharing: KUDO does not share personally identifiable information (PII) with third parties. Data transmitted to
  sub-processors is used solely for processing purposes and is not stored by those providers.

4.2 GDPR Compliance
KUDO operates in full compliance with the General Data Protection Regulation (GDPR) and applicable data protection laws
worldwide. The platform follows privacy-by-design and data minimization principles.

  KUDO Inc. | Headquarters: 224 West 35th Street, Suite 500 #781, New York, NY 10001 USA | +1 374 943-9056

  www.kudo.ai
  legal@kudo.ai

4.3 Enterprise Security Architecture
KUDO maintains enterprise-grade security and compliance certifications:

  •  ISO/IEC 27001:2022: Information Security Management System (ISMS) aligned with international standards
  •  SOC 2 Type 2: Independently audited controls for security, availability, processing integrity, confidentiality, and
  privacy
  •  NIST-Aligned Practices: Continuous improvement and accountability guided by globally recognized standards
Infrastructure: KUDO’s platform is hosted on Amazon Web Services (AWS) with tenant isolation, encryption in transit and at
rest, and defined retention policies across all sub-processors.

5. Quality Assurance & Testing

5.1 Third-Party Model Accuracy
Third-party providers assess accuracy using industry-standard benchmarks, task-specific tests, and human evaluations:

  •  Microsoft Azure: Uses BLEU scores (MT), Word Error Rate (WER) for STT, and Mean Opinion Score (MOS) for TTS,
  along with human evaluation. Results indicate state-of-the-art performance.
  •  DeepL: Evaluated using benchmark comparisons and blind human reviews. Frequently reports higher quality than
  competitors in human evaluations, especially for European languages.
  •  Google Cloud (TTS): Assessed via MOS and internal quality benchmarks. Achieves high naturalness scores for voice
  synthesis.
  •  Speechmatics (STT): Uses WER benchmarks and real-world testing. Reports competitive performance even in
  challenging audio conditions and with diverse accents.

5.2 KUDO Internal Quality Testing
KUDO evaluates translation quality through regular blind testing methodologies:
  •  Internal Blind Comparisons: Comparing previous model versions against updated versions for MT and ASR
  components. Anonymous human reviewers evaluate outputs without knowing which system produced them.
  • External Blind Evaluations: Benchmarking KUDO AI against competitor solutions. Conducted by professional
  interpreters and linguists from KUDO’s interpreter network.
  • MT Metrics & Error Analysis: Using standard machine translation metrics combined with segment-level error
  categorization to identify specific quality issues.
Quality evaluations are conducted whenever significant system updates or architectural changes are introduced, ensuring
improvements maintain or exceed existing quality standards.

  KUDO Inc. | Headquarters: 224 West 35th Street, Suite 500 #781, New York, NY 10001 USA | +1 374 943-9056

  www.kudo.ai
  legal@kudo.ai

6. Training Data Sources

6.1 Microsoft Azure (TTS, MT, STT)
  •  Type of Data: Text corpora (monolingual and parallel)
  •  Speech/audio recordings with corresponding transcriptions
  •  Source of Data: Publicly available datasets (e.g., web text, open speech corpora); Licensed datasets from third-party
  providers; Proprietary data collected and curated by Microsoft
  •  Region: Global datasets covering multiple geographies, languages, and accents, with efforts to ensure regional and
  linguistic diversity

6.2 DeepL (MT)
  •  Type of Data: High-quality parallel text (translated sentence pairs); Monolingual text corpora
  •  Source of Data: Licensed multilingual datasets; Publicly available text corpora; Proprietary curated datasets
  •  Region: Primarily European language datasets, with expanding global coverage across multiple regions and domains

6.3 Google Cloud (TTS)
  •  Type of Data: Text corpora for language modeling; Speech/audio recordings with annotations
  •  Source of Data: Publicly available data; Licensed datasets; Proprietary datasets collected and curated by Google
  •  Region: Global datasets with extensive language and regional coverage

6.4 Speechmatics (STT)
  •  Type of Data: Speech/audio recordings with corresponding transcriptions; Multilingual conversational and broadcast
  speech data
  •  Source of Data: Licensed datasets; Publicly available speech corpora; Proprietary data collected and annotated by
  Speechmatics
  •  Region: Highly diverse global dataset with strong emphasis on accent variability and underrepresented languages
  across regions

7. Regional Processing & Compliance
EU-Only Processing: Yes, regional data processing can be supported. KUDO can operate in environments where data
processing is restricted to a specific region, such as the EU, when the underlying infrastructure and AI providers support
regional processing. In these configurations, data is processed within the designated region in accordance with applicable
data protection regulations, including GDPR. The exact setup depends on cloud infrastructure and integration requirements
and can be discussed during deployment planning.

  KUDO Inc. | Headquarters: 224 West 35th Street, Suite 500 #781, New York, NY 10001 USA | +1 374 943-9056
