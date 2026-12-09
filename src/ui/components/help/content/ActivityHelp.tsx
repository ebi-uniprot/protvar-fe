import React from 'react'
import { Link } from 'react-router-dom'
import { DOWNLOAD_STATUS_INFO } from '../../../../types/DownloadRecord'
import { HELP } from '../../../../constants/BrowserPaths'
import { Icon } from '../../../elements/Icon';
import { PUBLIC_URL } from '../../../../config';

export const ActivityHelp = () => (
  <div className="help-content">
    <h1 id="activity">Activity</h1>

    <p>
      The Activity page is your personal record of searches and downloads within ProtVar.
      It has two tabs: <strong>History</strong> and <strong>Downloads</strong>.
      Switch to <strong>Grouped</strong> view to see downloads grouped under their originating result.
    </p>

    <h2 id="activity:activity-history">History</h2>
    <img src={`${PUBLIC_URL}/images/history.png`} alt="Activity History tab" />
    <p>
      History records two kinds of entries:
    </p>
    <ul>
      <li>
        <strong>Submitted</strong> — variants uploaded as a file or pasted as several lines (a single pasted variant is a direct lookup and is not recorded).
        Saved automatically when you submit; the entry links back to the{' '}
        <Link to={`${HELP}#results`}>result page</Link>. Submitted entries expire 90 days
        after submission and are then removed automatically.
      </li>
      <li>
        <strong>Browse</strong> — <Link to={`${HELP}#results`}>result pages</Link> reached by
        biological identifier (UniProt, Gene, PDB, Ensembl, RefSeq). These are <em>not</em>{' '}
        saved automatically — use the <Icon name="bookmark" /> <strong>Save</strong>{' '}
        button in the result page toolbar to add them to your history. Saved browse entries
        are kept until you delete them.
      </li>
    </ul>
    <p>
      Direct variant queries (via a shared link like <code>/search?q=…</code>) are not recorded,
      as they are single-input lookups designed for quick sharing rather than ongoing analysis.
    </p>
    <p>
      Use <Icon name="pencil" /> to rename, <Icon name="share" /> to share,
      and <Icon name="trash" /> to delete entries.
    </p>

    <h2 id="activity:activity-downloads">Downloads</h2>
    <img src={`${PUBLIC_URL}/images/activity_downloads.png`} alt="Activity Downloads tab" />
    <p>
      Downloads can be requested from any <Link to={`${HELP}#results`}>result page</Link>{' '}
      using the <Icon name="download" /> <strong>Download</strong> button in the
      toolbar — see <Link to={`${HELP}#download-panel`}>Download Panel</Link> for the
      full set of options.
    </p>

    <p><strong>Job name</strong></p>
    <p>
      Each submission has an optional <em>job name</em>. If you leave it blank, a default is
      suggested based on what you're downloading — e.g. <code>BRCA1</code> for a gene browse,
      <code>P22304, 6ioz</code> for a multi-identifier browse, the variant string for a single
      query, followed by up to two active filters (e.g. <code>P22304 · PTM</code>); a filter-only
      download is named after its filters (e.g. <code>Predicted Pocket</code>). You can override this with anything more meaningful for your records.
    </p>
    <p>
      The download itself is identified internally by a server-allocated job ID (UUID).
      The job ID isn't shown by default — the job name and the page snapshot in the row are what
      you'll recognise it by.
    </p>

    <p><strong>Size limit</strong></p>
    <p>
      Full downloads (all pages) are capped at 100,000 rows. Larger requests are rejected at
      submit time with a message asking you to refine your filters. For bulk pre-computed
      datasets, use the FTP site link at the top of the Downloads tab.
    </p>

    <p><strong>Retention</strong></p>
    <p>
      Generated files and their status are kept for 30 days. After that, the entry shows as{' '}
      <em>Expired</em> and you can clear it with <Icon name="trash" />.
    </p>

    <p><strong>Download status</strong></p>
    <ul>
      <li><Icon name={DOWNLOAD_STATUS_INFO.queued.icon} className={DOWNLOAD_STATUS_INFO.queued.iconClass} /> <em>{DOWNLOAD_STATUS_INFO.queued.text}:</em> Job submitted, awaiting a worker.</li>
      <li><Icon name={DOWNLOAD_STATUS_INFO.processing.icon} className={DOWNLOAD_STATUS_INFO.processing.iconClass} /> <em>{DOWNLOAD_STATUS_INFO.processing.text}:</em> File is being generated — check back shortly.</li>
      <li><Icon name={DOWNLOAD_STATUS_INFO.ready.icon} className={DOWNLOAD_STATUS_INFO.ready.iconClass} /> <em>{DOWNLOAD_STATUS_INFO.ready.text}:</em> File is prepared and available for download.</li>
      <li><Icon name={DOWNLOAD_STATUS_INFO.failed.icon} className={DOWNLOAD_STATUS_INFO.failed.iconClass} /> <em>{DOWNLOAD_STATUS_INFO.failed.text}:</em> Generation didn't complete; the row shows a brief reason.</li>
      <li><Icon name={DOWNLOAD_STATUS_INFO.expired.icon} className={DOWNLOAD_STATUS_INFO.expired.iconClass} /> <em>{DOWNLOAD_STATUS_INFO.expired.text}:</em> Past the 30-day retention window — file no longer available.</li>
    </ul>

    <p>
      Use <Icon name="pencil" /> to rename, <Icon name="download" /> to download,
      and <Icon name="trash" /> to delete entries.
    </p>
  </div>
)
