import DefaultPageLayout from "../layout/DefaultPageLayout";
import React, {useEffect} from "react";
import {useSearchParams} from "react-router-dom";
import ReleaseNotes, {ReleaseBadge, ReleaseNote} from "./release/ReleaseNote";
import Statistics from "./release/Statistics";
import { Icon } from '../elements/Icon';
import {appConfig} from '../../config'

type ReleaseTab = 'notes' | 'stats';

function ReleasePageContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  // Statistics is the default tab; release notes at ?tab=notes (?tab=stats still works)
  const activeTab: ReleaseTab = searchParams.get('tab') === 'notes' ? 'notes' : 'stats';

  const setTab = (tab: ReleaseTab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'stats') next.delete('tab');   // the default: plain /release
    else next.set('tab', tab);
    setSearchParams(next, {replace: true});
  };

  useEffect(() => {
    document.title = `Release | ${appConfig.title}`;
  }, []);

  return (
    <div className="container">
      <h5 className="page-header">Release</h5>

      <p className="release-intro">
        ProtVar's UI, API and data are versioned independently and may be released on separate
        schedules; the current version of each is shown in the version menu.
      </p>

      <div className="release-tabs">
        <button
          className={`release-tab${activeTab === 'stats' ? ' active' : ''}`}
          onClick={() => setTab('stats')}
        >
          <Icon name="bar-chart" /> Statistics
        </button>
        <button
          className={`release-tab${activeTab === 'notes' ? ' active' : ''}`}
          onClick={() => setTab('notes')}
        >
          <Icon name="card-list" /> Release Notes
        </button>
      </div>

      {activeTab === 'stats' && <Statistics />}

      {activeTab === 'notes' && <div className="release-notes">
      {/* ── v3.0 ── */}
      <ReleaseNote isDefaultOpen title={<><span className="release-badge release-badge-version">v3.0</span> UniProt 2026_02 data, AlphaGenome Variant Impact &amp; Pangolin <small>2026</small></>}>
        <div className="release-categories">
          <div className="release-category">
            <ReleaseBadge type="ui" />
            <ul>
              <li>AlphaGenome Variant Impact (AVI) score — in the predictions panel, as an optional result column coloured by genome-wide rank (top 10% / 1% / 0.3% / 0.1%), sortable, and as quick filters (top 10%, 1%, 0.1%)</li>
              <li>Pangolin splice prediction — per gene, in the predictions panel (gain and loss of splice-site usage and where) and as an optional result column</li>
              <li>UniProt variant IDs (VAR_, e.g. VAR_004109) as input, linked to their UniProtKB/Swiss-Prot variant page</li>
              <li>Variant IDs accepted in any case; ClinVar IDs with a version (RCV000424939.1)</li>
              <li><strong>Known variants</strong> now means in dbSNP, ClinVar, COSMIC or gnomAD (was dbSNP only); a new <strong>Known in</strong> filter narrows them to one or more sources</li>
              <li><strong>UniProt curated</strong> filter: variants curated in UniProtKB/Swiss-Prot (humsavar), any or by classification (pathogenic, benign, uncertain); usable without an identifier</li>
              <li>FoldX: a residue covered by several AlphaFold fragments shows the middle fragment's ΔΔG again (with a note), and the stability filter uses the same value (~10% of FoldX variants)</li>
              <li>One variant per line: commas and | no longer separate variants. A VCF line with several alternative alleles gives one variant each, VCF INFO columns are ignored, CSV rows (17,7675088,C,T) and thousands separators (17 7,675,088 C T) work</li>
              <li>Filter and sort your own uploaded variants (Annotate) with the same filters as browse; a large upload shows a short "preparing" step the first time it's filtered</li>
              <li>Filters in a side panel next to the results, which you can collapse; a filtered upload shows how many of its inputs match</li>
              <li>Isoform labels mark reviewed isoforms (iso) and unreviewed entries (unr)</li>
              <li>Result table — choose columns; Genomic, Genomic + protein and Protein views; aligned score columns, tidier mobile cards</li>
              <li>Semantic search — two new models, Qwen3 (now the default) and EmbeddingGemma; help explains how the models were compared</li>
              <li>Release page Statistics tab with live figures for the current data release</li>
              <li>Version menu shows the data release as the UniProt release, with all source versions</li>
              <li>Download: variant and mapping columns are always included; add protein function, predictions, population and structures as you need them, or keep only the columns shown in the table</li>
              <li>Help — download format matches the CSV columns; VCF input notes</li>
              <li>Link to ProtVar: URL patterns for other resources, a "View in ProtVar" badge and a compact PV mark (Help › ProtVar Links); the PV link in cross-references opens in place</li>
            </ul>
          </div>

          <div className="release-category">
            <ReleaseBadge type="api" />
            <ul>
              <li>AVI score in mapping responses and downloads; sort=avi; aviMin filter</li>
              <li>Pangolin per gene in mapping responses (gene.pangolin: score, gain, gainPos, loss, lossPos) and downloads</li>
              <li>UniProt VAR_ IDs as variant-ID input (new messages PV-407, PV-408); faster ClinVar RCV lookup</li>
              <li>Input: a line break is the only separator in /input/text and /input/file (commas and | are part of a line: CSV columns, multi-allelic VCF ALT, VCF INFO); q is one variant, read the same way</li>
              <li>Semantic search: qwen3 (default) and gemma models</li>
              <li>GET /stats — the current release's statistics (replaces /stats/latest and /stats/&#123;type&#125;/&#123;key&#125;)</li>
              <li>A non-canonical isoform given as input returns its own mapping first (with a note); genes are never dropped from a result; stable result order</li>
              <li><strong>Breaking:</strong> download file: simpler column names, grouped, and only the groups requested (no N/A filler), so read columns by name. MANE_transcript removed. POST /download: new prediction option (function no longer includes predictions) and columns (only these result-table columns)</li>
              <li>Mapping: an isoform with the canonical's position, change and transcripts is no longer listed separately; the canonical names it in sameAs</li>
              <li>Filters: knownIn (dbsnp, clinvar, cosmic, gnomad) and curated (any, lp_p, lb_b, us); known = any of the four sources</li>
              <li><strong>Breaking:</strong> GET /prediction/&#123;accession&#125;/&#123;position&#125; returns all predictions in one call (conserv, pocket, interface, alphamissense, popeve, esm, eve, foldx, m3d; include= to select, variantAA= to narrow). It replaces /score and /prediction/foldx, /prediction/pocket and /prediction/interaction</li>
              <li>Interface complex model moved to /prediction/interface/&#123;a&#125;/&#123;b&#125;/model (either order)</li>
              <li><strong>Breaking:</strong> GET /function/&#123;accession&#125;/&#123;position&#125; returns UniProt annotations only (features, comments, entry); its prediction fields and variantAA moved to /prediction. Mapping isoforms carry referencePredictionUri next to referenceFunctionUri</li>
              <li>FoldX: the middle AlphaFold fragment (with numFragments) per variant, in /prediction and downloads (all fragments had been returned since an April 2025 change)</li>
            </ul>
          </div>

          <div className="release-category">
            <ReleaseBadge type="data" />
            <ul>
              <li>Genomic–protein mapping rebuilt on UniProt 2026_02 &amp; Ensembl 115 — 266.6M mapped positions (+57%); every Ensembl transcript encoding the exact protein sequence is linked (158K transcripts, +43%); 93.1% of reviewed human proteins mapped</li>
              <li><strong>New dataset:</strong> AlphaGenome Variant Impact (AVI) scores for all 107.9M possible coding SNVs</li>
              <li><strong>New dataset:</strong> Pangolin splice scores (Zeng &amp; Li 2022) for 107.0M coding SNVs (99.1%), per gene</li>
              <li><strong>New dataset:</strong> UniProt humsavar 2026_02 — 83,694 curated variant IDs, 80,641 (96.4%) mapped to coding SNVs</li>
              <li>Variant table: known sources (dbSNP, ClinVar, COSMIC, gnomAD) and UniProt curated classification per variant; FoldX as the middle fragment</li>
              <li>CADD v1.7 recomputed on the new coding regions (107.9M variants)</li>
              <li>dbSNP b156 → b157 (26.9M coding SNVs, +49%)</li>
              <li>popEVE 2025.03 → 2025.07 (single-nucleotide-reachable changes)</li>
              <li>Function, population &amp; structure annotations from UniProt 2026_02 (+6.6% features; 76K PDB structures, +9%); semantic-search texts and embeddings rebuilt</li>
            </ul>
          </div>
        </div>

        <p className="release-data-note">
          Data 2026_02 — core mapping on UniProt 2026_02 and Ensembl 115; ClinVar 2025-02, COSMIC v103 and
          gnomAD v4.1.0 unchanged; humsavar from the same UniProt release (2026_02). RefSeq links are 15% lower: Ensembl 115 dropped UniProt cross-references
          for ~9K RefSeq proteins; we will restore them from our own mapping in the next update.
        </p>
      </ReleaseNote>

      {/* ── v2.0 ── */}
      <ReleaseNote isDefaultOpen title={<><span className="release-badge release-badge-version">v2.0</span> ProtVar 2.0 <small>2026</small></>}>
        <div className="release-categories">
          <div className="release-category">
            <ReleaseBadge type="ui" />
            <ul>
              <li>Collapsible sidebar with recent search history</li>
              <li>Tabbed home page: Annotate Variants, Browse by Identifier, Semantic Search</li>
              <li>Browse by identifier (protein, gene, Ensembl, RefSeq, PDB), position range, or filters alone</li>
              <li>Advanced filtering — CADD, AlphaMissense, EVE/popEVE, stability, pockets, interfaces, binding/active/transmembrane, PTM, domains, disease association</li>
              <li>Score Radar chart; ProtVar-standardised / source colour toggle across all scores</li>
              <li>Redesigned Function, Population &amp; Structure tabs — Mol* sequence panel, AlphaFold confidence, unified legends</li>
              <li>Shareable result &amp; prediction links; short URLs (/g/, /p/, /search)</li>
              <li>Redesigned result grid — capped totals, faster pagination</li>
              <li>Download Panel — independent functional / population / structural control, clearer status</li>
              <li>Activity &amp; Status pages (history, downloads, live service status)</li>
              <li>Refreshed help, incl. ProtVar Links &amp; MCP</li>
            </ul>
          </div>

          <div className="release-category">
            <ReleaseBadge type="api" />
            <ul>
              <li>Consistent response models, aligned with the UniProt data model</li>
              <li>Unified request model — single variant (q), saved results (resultId), multi-identifier browse (ids[]) with auto type resolution</li>
              <li>Browse by position range or by filters alone</li>
              <li>Advanced filter params — CADD, AlphaMissense, EVE/popEVE, binding/active/transmembrane, PTM, domains, disease association (AND-combined)</li>
              <li>Improved HGVS p./c. handling in batch &amp; single queries</li>
              <li>Sort/order params and capped totals</li>
              <li>Semantic-search endpoint with selectable models (BioBERT default, BioLORD, BGE, MiniLM, MPNet)</li>
              <li>gnomAD AC/AN added; new /accessions endpoint (all / mapped / unmapped)</li>
              <li>Robust large downloads — queued named jobs, 100K-row cap, 30-day retention</li>
              <li>MCP server for programmatic / agent access</li>
            </ul>
          </div>

          <div className="release-category">
            <ReleaseBadge type="data" />
            <ul>
              <li><strong>New datasets:</strong> popEVE (2025.03), Missense3D (2026.02)</li>
              <li>gnomAD allele frequencies updated — allele count (AC) and number (AN) added</li>
              <li>COSMIC v99 → v103</li>
              <li>Semantic-search text embeddings for function &amp; population annotations</li>
            </ul>
          </div>

        </div>

        <p className="release-data-note">
          Data 2025_01 — adds popEVE, Missense3D and semantic search, and updates gnomAD allele
          frequencies (AC/AN); core genomic–protein mapping on UniProt 2025_01.
        </p>
      </ReleaseNote>

      {/* ── v1.4 ── */}
      <ReleaseNote isDefaultOpen title={<><span className="release-badge release-badge-version">v1.4</span> Remapping &amp; data update <small>2025</small></>}>
        <div className="release-category">
          <ReleaseBadge type="data" />
          <ul>
            <li>Genomic–protein mapping re-run on UniProt 2025_01 &amp; Ensembl 113; GRCh37 ⇄ GRCh38 coverage updated</li>
            <li>RefSeq mapping improved for HGVS p. &amp; c. lookups</li>
            <li>CADD v1.6 → v1.7; stability fix &amp; multi-fragment AlphaFold handling</li>
            <li>gnomAD allele frequencies added (52M+ coding variants)</li>
            <li>dbSNP b155 → b156 (40M+ new IDs); ClinVar 2023-07 → 2025-02 (1.2M+); COSMIC v98 → v99 (~200K)</li>
          </ul>
        </div>
      </ReleaseNote>

      {/* ── v1.0 launch + historical updates ── */}
      <ReleaseNotes />
      </div>}
    </div>
  );
}

function ReleasePage() {
  return <DefaultPageLayout content={<ReleasePageContent/>}/>
}

export default ReleasePage;
