// SearchPage.tsx
import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import {Link, useNavigate, useSearchParams} from "react-router";
import { ArrowRight, ChevronDown, ChevronUp, Clipboard, Database, FileText, FileUp, FlaskConical, Globe, List, LucideIcon, Search, Sparkles, X } from 'lucide-react';
import PageHelp, {HelpTopic} from "../../components/help/PageHelp";
import {useStorage} from "../../../context/StorageContext";
import {ResultRecord, submissionExpiresAt} from "../../../types/ResultRecord";
import {getDatasets, uploadFile, uploadText} from "../../../services/ProtVarService";
import {API_ERROR, DATASET, RESULT, SEARCH, SEMANTIC_SEARCH} from "../../../constants/BrowserPaths";
import {Dataset} from "../../../types/Dataset";
import {readFirstLineFromFile} from "../../../utills/FileUtil";
import { DEFAULT_SEARCH_FILTERS } from '../../components/search/defaultFilters';
import SearchFilters, {
  SearchFilterParams
} from '../../components/search/SearchFilters';
import {buildFilterParams} from "../../components/search/filterUtils";
import {parseIdParam, singleIdPath} from "../../../utills/InputTypeResolver";
import {hasPrimaryFilter, PRIMARY_FILTER_PROMPT} from "../../../utills/PrimaryFilter";
import {ANNOTATE_CARDS, BROWSE_CARDS, ExampleCard, FORMAT_EXAMPLES, ID_EXAMPLES, PASTE_BOX, SEMANTIC_CARDS} from "../../../constants/Example";
import { Badge } from "../../elements/Badge";

type SearchMode = 'annotate' | 'browse' | 'semantic'; // annotate=variant annotation; browse=by identifier and/or filters; semantic=free-text search
export type GenomeAssembly = 'auto' | 'grch38' | 'grch37';

// The active mode is mirrored in the URL (?tab=) so sidebar links can deep-link
// into a mode — same pattern as the Activity page's ?tab=downloads.
const TAB_PARAM = 'tab';
const tabToMode = (tab: string | null): SearchMode =>
  tab === 'browse' || tab === 'semantic' ? tab : 'annotate';

// Help for each mode, on the right of its title (each opens in the help drawer). Results has its own, on the result page.
const MODE_HELP: Record<SearchMode, HelpTopic[]> = {
  annotate: [
    { name: 'annotate', title: 'What does Annotate do?' },
    { name: 'input-formats', title: 'Which formats are supported?' },
    { name: 'assembly-detection', title: 'How does assembly detection work?' },
  ],
  browse: [
    { name: 'browse', title: 'What can I browse?' },
    { name: 'browse', title: 'How do the filters work?', section: 'browse:filters' },
  ],
  semantic: [
    { name: 'semantic-search', title: 'How does semantic search work?' },
  ],
};

// Example rows shown before "N more", on every tab
const EXAMPLES_SHOWN = 4;

// Ctrl+Enter / ⌘+Enter submits from the multi-line boxes (Enter alone is a new line)
const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const SUBMIT_KEYS = IS_MAC ? '⌘ ↵' : 'Ctrl ↵';
const isSubmitKey = (e: React.KeyboardEvent) => e.key === 'Enter' && (e.ctrlKey || e.metaKey);

/** One list of example rows for every tab: the example in words, its query (mono), its kind; "N more" below. */
const ExampleList: React.FC<{ label: string; items: ExampleCard[]; render: (c: ExampleCard) => React.ReactNode }> =
  ({ label, items, render }) => {
  const navigate = useNavigate();
  const [all, setAll] = useState(false);
  return (
    <div className="example-list">
      <span className="example-list-label">{label}</span>
      <div className="question-list">
        {(all ? items : items.slice(0, EXAMPLES_SHOWN)).map(card => (
          <button key={card.name} type="button" className="question" title={card.note} onClick={() => navigate(card.to)}>
            <span className="question-text">{render(card)}</span>
            <span className="question-tag">{card.tag}</span>
            <ArrowRight size={14} className="question-arrow" aria-hidden="true" />
          </button>
        ))}
      </div>
      {items.length > EXAMPLES_SHOWN && (
        <button type="button" className="form-more" onClick={() => setAll(v => !v)}>
          {all ? 'Fewer' : `${items.length - EXAMPLES_SHOWN} more`}
          {all ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
};

// Put the cursor in the tab's box on arrival, only with a mouse/trackpad (on touch it would pop the keyboard up)
const focusOnArrival = (el: HTMLElement | null) => {
  if (el && window.matchMedia?.('(pointer: fine)').matches) el.focus({ preventScroll: true });
};

// Annotate's worksheet: rows of line numbers shown at least, before the box grows
const MIN_LINES = 9;

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const SearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const activeMode: SearchMode = tabToMode(searchParams.get(TAB_PARAM));
  const [variantInput, setVariantInput] = useState('');
  const [browseIds, setBrowseIds] = useState<string[]>([]);
  const [browseInputText, setBrowseInputText] = useState('');
  const [textInput, setTextInput] = useState('');
  const [genomeAssembly, setGenomeAssembly] = useState<GenomeAssembly>('auto');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { saveResult } = useStorage();

  const [searchFilters, setSearchFilters] = useState<SearchFilterParams>(DEFAULT_SEARCH_FILTERS);
  // ready-made datasets for the "explore a dataset" link; none if the API has none (or fails)
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  useEffect(() => { getDatasets().then(r => setDatasets(r.data ?? [])).catch(() => setDatasets([])); }, []);

  const handleModeChange = (mode: SearchMode) => {
    setError('');
    const next = new URLSearchParams(searchParams);
    if (mode === 'annotate') next.delete(TAB_PARAM);
    else next.set(TAB_PARAM, mode);
    setSearchParams(next, { replace: true });
  };

  const addBrowseId = () => {
    const trimmed = browseInputText.trim();
    if (trimmed && !browseIds.includes(trimmed)) {
      setBrowseIds(prev => [...prev, trimmed]);
    }
    setBrowseInputText('');
  };

  const removeBrowseId = (index: number) => {
    setBrowseIds(prev => prev.filter((_, i) => i !== index));
  };

  function buildSingleIdUrl(raw: string): string {
    const { type, value } = parseIdParam(raw);
    return singleIdPath(type, value);
  }

  const cleanInput = (input: string): string => {
    return input
      .split(/\r?\n/) // one variant per line: commas and pipes can be part of a variant (VCF, thousands separators)
      .map(line => line.trim()) // Trim leading and trailing whitespace
      .filter(line => line !== '')
      .join('\n'); // Remove empty lines
  };

  const hasMultipleLines = (str: string): boolean => {
    return str.includes('\n');
  };


  const acceptFile = (file: File | undefined) => {
    if (!file) return;

    if (file.type && !file.type.startsWith('text/')) {
      setError('Unsupported file type');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('File exceeds 10MB limit');
      return;
    }

    setUploadedFile(file);
    setError('');
    setVariantInput(''); // Clear text input when file is uploaded
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => acceptFile(event.target.files?.[0]);

  // Annotate: a file dropped anywhere on the worksheet
  const [dragOver, setDragOver] = useState(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    acceptFile(e.dataTransfer.files?.[0]);
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };


  // the tab's main box, focused on arrival and on switching tabs
  const mainInputRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  useEffect(() => { focusOnArrival(mainInputRef.current); }, [activeMode]);

  // Annotate's worksheet: line numbers on the left, kept in step with the textarea's scroll
  const gutterRef = useRef<HTMLDivElement>(null);
  const variantLines = variantInput.split('\n');
  const gutterLines = Math.max(MIN_LINES, variantLines.length);

  // Browse: Enter or a comma turns the typed text into a token; Backspace on an empty input removes the last one
  const handleBrowseKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (browseInputText.trim()) addBrowseId();
      else if (e.key === 'Enter') handleSearch();
    } else if (e.key === 'Backspace' && !browseInputText && browseIds.length) {
      removeBrowseId(browseIds.length - 1);
    }
  };

  const handleTextSearch = () => {
    const q = textInput.trim();
    if (!q) return;
    navigate(`${SEMANTIC_SEARCH}?q=${encodeURIComponent(q)}`);
  };

  const handleSearch = () => {
    if (activeMode === 'annotate') {
      handleVariantSearch();
    } else if (activeMode === 'browse') {
      handleBrowseSearch();
    } else if (activeMode === 'semantic') {
      handleTextSearch();
    }
  };

  const submittedRecord = async (id: string, url: string) => {
    const name = await getRecordName(id)
    const record: ResultRecord = {
      id,
      type: 'submission',
      inputType: 'input_id',
      url,
      name,
      savedAt: new Date().toISOString(),
      expiresAt: submissionExpiresAt(),
    }
    saveResult(record)
  };

  // New helper to decide the name
  async function getRecordName(id: string): Promise<string> {
    const trimmedInput = variantInput.trim()
    if (trimmedInput) {
      const example = FORMAT_EXAMPLES.find(f => f.value === trimmedInput);
      if (example) return `${example.label} examples`;
      return trimmedInput.split("\n")[0]
        .replace(/\s+/g, " ") // normalize spaces
        .trim() || "";
    }

    if (uploadedFile) {
      try {
        return (await readFirstLineFromFile(uploadedFile))
          .replace(/\s+/g, " ")
          .trim();
      } catch (error) {
        console.error("Failed to read first line from file:", error);
      }
    }
    // Fallback
    return id;
  }

  const handleVariantSearch = async () => {
    setLoading(true);
    setError('');

    try {
      if (uploadedFile) {
        // --- File upload path ---
        await handleUpload(() => uploadFile(uploadedFile, genomeAssembly));
      }
      else if (variantInput.trim()) {
        const cleanText = cleanInput(variantInput);

        if (hasMultipleLines(cleanText)) {
          // --- Multi-line text upload ---
          await handleUpload(() => uploadText(cleanText, genomeAssembly));
        } else {
          // --- Direct single variant query ---
          let directQuery = `${SEARCH}?q=${encodeURIComponent(cleanText)}`;
          if (genomeAssembly === 'grch37') {
            directQuery += `&assembly=${genomeAssembly}`;
          }
          navigate(directQuery);
        }
      } else {
        setError('Please enter variants or upload a file');
      }
    } catch (err: any) {
      // This will catch any error thrown by handleUpload
      if (err?.response?.status === 400) {
        setError('Input upload error.');
      } else {
        console.error(err);
        navigate(API_ERROR);
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper for file/text upload, DRY-ing shared code
  async function handleUpload(uploadFn: () => Promise<any>) {
    const response = await uploadFn();
    let url = `${RESULT}/${response.data.inputId}`;
    if ((genomeAssembly?.toLowerCase() || '') !== 'auto') {
      url += `?assembly=${genomeAssembly}`;
    }
    submittedRecord(response.data.inputId, url);
    navigate(url);
  }

  const handleBrowseSearch = () => {
    // Flush any partially typed text before submitting
    const allIds = browseInputText.trim()
      ? [...browseIds, browseInputText.trim()].filter((v, i, a) => a.indexOf(v) === i)
      : browseIds;

    if (allIds.length === 0 && !hasPrimaryFilter(searchFilters)) {
      setError(PRIMARY_FILTER_PROMPT);
      return;
    }
    setError('');
    if (browseInputText.trim()) {
      setBrowseIds(allIds);
      setBrowseInputText('');
    }

    const filterParams = buildFilterParams(searchFilters);
    const filterStr = filterParams.toString();

    if (allIds.length === 0) {
      // Filter-only browse: no identifiers, primary filter present
      navigate(`${SEARCH}${filterStr ? `?${filterStr}` : ''}`);
    } else if (allIds.length === 1) {
      const url = buildSingleIdUrl(allIds[0]);
      navigate(`${url}${filterStr ? `?${filterStr}` : ''}`);
    } else {
      const params = new URLSearchParams();
      allIds.forEach(id => params.append('id', id));
      filterParams.forEach((v, k) => params.append(k, v));
      navigate(`${SEARCH}?${params.toString()}`);
    }
  };

  const handleClear = () => {
    setVariantInput('');
    setBrowseIds([]);
    setBrowseInputText('');
    setTextInput('');
    setUploadedFile(null);
    setError('');
    setLoading(false);
    setSearchFilters(DEFAULT_SEARCH_FILTERS);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };


  const isSubmitDisabled = () => {
    if (activeMode === 'annotate') {
      return !variantInput.trim() && !uploadedFile;
    } else if (activeMode === 'browse') {
      return false; // with nothing to browse, the click explains what's needed (PRIMARY_FILTER_PROMPT)
    } else if (activeMode === 'semantic') {
      return !textInput.trim();
    }
    return true;
  };

  // Every form: a title and one short line (the mode tab above already carries the icon); the rest of the
  // explaining lives in Help, on the right
  const formTitle = (_Icon: LucideIcon, title: string, line: string, tag?: React.ReactNode) => (
    <div className="form-title">
      <div>
        <h1>{title}{tag}</h1>
        <p>{line}</p>
      </div>
      <PageHelp topics={MODE_HELP[activeMode]} />
    </div>
  );

  const submitLabel = activeMode === 'annotate' ? 'Annotate' : activeMode === 'browse' ? 'Browse' : 'Search';
  const submitButton = (
    <button type="button" className="form-submit" onClick={handleSearch} disabled={isSubmitDisabled() || loading}
            title={activeMode === 'annotate' ? `${submitLabel} (${SUBMIT_KEYS})` : undefined}>
      {loading ? 'Working…' : submitLabel}
      <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
    </button>
  );
  // the shortcut, shown beside the button once there's something to submit
  const submitHint = activeMode === 'annotate' && !isSubmitDisabled() && !loading &&
    <kbd className="form-submit-keys" aria-hidden="true">{SUBMIT_KEYS}</kbd>;

  return (
    <>
    {/* Mode bar: the one place to switch mode; full width, pinned to the top while the page scrolls */}
    <nav className="mode-bar" aria-label="Search modes">
      <div className="search-modes">
        <button className={`mode-tab ${activeMode === 'annotate' ? 'active' : ''}`}
                onClick={() => handleModeChange('annotate')}>
          <Clipboard size={16} strokeWidth={1.75} aria-hidden="true" /> Annotate
        </button>
        <button className={`mode-tab ${activeMode === 'browse' ? 'active' : ''}`}
                onClick={() => handleModeChange('browse')}>
          <List size={16} strokeWidth={1.75} aria-hidden="true" /> Browse
        </button>
        <button className={`mode-tab ${activeMode === 'semantic' ? 'active' : ''}`}
                onClick={() => handleModeChange('semantic')}>
          <Sparkles size={16} strokeWidth={1.75} aria-hidden="true" /> Semantic Search
        </button>
      </div>
    </nav>

    <div className="search-container">

      <div className="search-form">
        {/* ── Annotate: a worksheet — numbered lines, a file dropped on it, assembly and Annotate in its toolbar ── */}
        {activeMode === 'annotate' && (
          <>
            {formTitle(Clipboard, 'Annotate variants', 'Paste a list or upload a file, in any supported format.')}

            <div className={`composer${dragOver ? ' composer--drop' : ''}`}
                 onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                 onDragLeave={() => setDragOver(false)}
                 onDrop={handleDrop}>
              {dragOver && (
                <div className="composer-drop-hint" aria-hidden="true">
                  <FileUp size={22} strokeWidth={1.75} /> Drop the file to annotate it
                </div>
              )}
              {uploadedFile ? (
                <div className="composer-file">
                  <FileText size={20} strokeWidth={1.75} aria-hidden="true" />
                  <span className="composer-file-name">{uploadedFile.name}</span>
                  <span className="composer-file-size">{(uploadedFile.size / 1024).toFixed(1)} KB</span>
                  <button type="button" className="composer-icon-btn" onClick={handleRemoveFile}
                          aria-label="Remove file" title="Remove file"><X size={16} aria-hidden="true" /></button>
                </div>
              ) : (
                <div className="worksheet">
                  {/* line numbers once there's input: on the example hint they made it look pre-filled */}
                  {variantInput && (
                    <div className="worksheet-gutter" ref={gutterRef} aria-hidden="true">
                      {Array.from({ length: gutterLines }, (_, i) => <span key={i}>{i + 1}</span>)}
                    </div>
                  )}
                  <textarea
                    ref={mainInputRef}
                    className="worksheet-input"
                    aria-label="Variants, one per line"
                    placeholder={PASTE_BOX}
                    value={variantInput}
                    spellCheck={false}
                    onChange={(e) => setVariantInput(e.target.value)}
                    onKeyDown={(e) => { if (isSubmitKey(e)) { e.preventDefault(); handleSearch(); } }}
                    onScroll={(e) => { if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop; }}
                  />
                </div>
              )}

              <div className="composer-toolbar">
                <button type="button" className="composer-upload" onClick={() => fileInputRef.current?.click()}>
                  <FileUp size={16} strokeWidth={1.75} aria-hidden="true" /> Upload or drop a file
                </button>
                <label className="composer-select" title="Genome assembly of genomic inputs">
                  Assembly
                  <select value={genomeAssembly} onChange={e => setGenomeAssembly(e.target.value as GenomeAssembly)}>
                    <option value="auto">Auto</option>
                    <option value="grch38">GRCh38</option>
                    <option value="grch37">GRCh37</option>
                  </select>
                </label>
                <span className="composer-spacer" />
                {(variantInput || uploadedFile) && (
                  <button type="button" className="composer-clear" onClick={handleClear}>Clear</button>
                )}
                {submitHint}
                {submitButton}
              </div>
            </div>

            {/* Under the box: a button per format, filling the box with examples of it */}
            <div className="format-examples" role="group" aria-label="Fill the box with examples">
              <span className="format-examples-label">Fill with examples:</span>
              {FORMAT_EXAMPLES.map(f => (
                <button key={f.label} type="button" className="format-example" title={f.tip}
                        onClick={() => { setVariantInput(f.value); setGenomeAssembly(f.assembly ?? 'auto'); setUploadedFile(null); setError(''); }}>
                  {f.label}
                </button>
              ))}
            </div>

            <input type="file" ref={fileInputRef} style={{display: 'none'}} accept=".txt,.tsv,.csv,.vcf"
                   onChange={handleFileUpload} />

            {/* Well-known variants: example rows, each opening its result */}
            <ExampleList label="Try a well-known variant" items={ANNOTATE_CARDS}
                         render={c => <><span>{c.name}</span><span className="question-detail">{c.detail} · <code>{c.code}</code></span></>} />

            {/* Ready-made datasets: a whole upload, not one variant, so a line of its own */}
            {datasets.length > 0 && (
              <div className="question-list">
                {datasets.map(d => (
                  <Link key={d.name} className="question" to={`${DATASET}/${d.name}`} title={d.description}>
                    <Database size={16} strokeWidth={1.75} className="question-icon" aria-hidden="true" />
                    <span className="question-text">
                      <span>{d.title}</span>
                      <span className="question-detail">
                        {d.lineCount.toLocaleString()} variants{d.sourceVersion ? ` · ${d.sourceVersion}` : ''}
                      </span>
                    </span>
                    <span className="question-tag">Dataset</span>
                    <ArrowRight size={14} className="question-arrow" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        {/* ── Browse: IDs as tokens in one line; ready-made views as tiles; filters in the rail ── */}
        {activeMode === 'browse' && (
          <>
            {formTitle(List, 'Browse variants',
              'Every variant in a protein, gene or structure, or across all proteins with filters.')}

            <div className="composer composer--line">
              <Search size={18} strokeWidth={1.75} className="composer-lead" aria-hidden="true" />
              {browseIds.map((id, index) => (
                <span key={id} className="token">
                  {id}
                  <button type="button" onClick={() => removeBrowseId(index)} aria-label={`Remove ${id}`}>
                    <X size={12} aria-hidden="true" />
                  </button>
                </span>
              ))}
              <input
                ref={mainInputRef}
                type="text"
                aria-label="Gene, protein or other identifier"
                placeholder={browseIds.length ? 'Add another' : 'Gene, protein, Ensembl, RefSeq or PDB ID'}
                value={browseInputText}
                onChange={(e) => setBrowseInputText(e.target.value)}
                onKeyDown={handleBrowseKeyDown}
                onBlur={() => browseInputText.trim() && addBrowseId()}
              />
              {submitButton}
            </div>

            {/* Under the box: an example of each identifier type, added as a token */}
            <div className="format-examples" role="group" aria-label="Add an example identifier">
              <span className="format-examples-label">Add an example ID:</span>
              {ID_EXAMPLES.map(ex => (
                <button key={ex.label} type="button" className="format-example" title={ex.tip}
                        onClick={() => { if (!browseIds.includes(ex.value)) setBrowseIds(prev => [...prev, ex.value]); setError(''); }}>
                  {ex.label}
                </button>
              ))}
            </div>

            {/* Filters under the box, closed until wanted (chips show what's set): no side rail, so switching
                tabs moves nothing */}
            <SearchFilters
              filters={searchFilters}
              onFiltersChange={setSearchFilters}
              showSorting={false}
              openSections={['variant']}
            />

            {/* Ready-made views: example rows, as Annotate's well-known variants; each opens its result */}
            <ExampleList label="Try a ready-made view" items={BROWSE_CARDS.filter(card => card.code !== 'all genes')}
                         render={c => <><span>{c.name}</span><span className="question-detail">{c.detail}
                           {c.code.toLowerCase() !== c.tag.toLowerCase() && <> · <code>{c.code}</code></>}</span></>} />

            {/* Filters with no ID (across all proteins): a line of its own, as Annotate's dataset */}
            <div className="question-list">
              {BROWSE_CARDS.filter(card => card.code === 'all genes').map(card => (
                <Link key={card.name} className="question" to={card.to} title={card.note}>
                  <Globe size={16} strokeWidth={1.75} className="question-icon" aria-hidden="true" />
                  <span className="question-text">
                    <span>{card.name}</span>
                    <span className="question-detail">{card.detail}</span>
                  </span>
                  <span className="question-tag">All proteins</span>
                  <ArrowRight size={14} className="question-arrow" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </>
        )}

        {/* ── Semantic Search: ask in words — a roomy question box, example questions as sentences ── */}
        {activeMode === 'semantic' && (
          <>
            {formTitle(Sparkles, 'Search by description', 'Describe a disease, drug response or mechanism.',
              <Badge tone="violet" className="form-tag" tabIndex={0}
                    title="Experimental AI search — results are ranked by meaning, not exact matches, and accuracy varies by query.">
                <FlaskConical size={12} aria-hidden="true" /> Experimental
              </Badge>)}

            <div className="composer">
              <textarea
                ref={mainInputRef}
                className="composer-question"
                aria-label="Describe what you are looking for"
                placeholder="e.g. loss of DNA mismatch repair in Lynch syndrome"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSearch(); } }}
              />
              <div className="composer-toolbar">
                <span className="composer-spacer" />
                {submitButton}
              </div>
            </div>

            {/* Example questions: full sentences, in the same rows as the other tabs' examples */}
            <ExampleList label="Try a question" items={SEMANTIC_CARDS} render={c => c.code} />
          </>
        )}

        {error && <div className="error-message" role="alert">{error}</div>}
      </div>

    </div>
    </>
  );
};

export default SearchPage;
