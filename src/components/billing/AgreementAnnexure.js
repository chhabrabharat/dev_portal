import React from 'react';
import Box from '@mui/material/Box';
import { COMPANY } from '../../utils/billing';
import { AGREEMENT_VERSION, agreementClauses } from '../../utils/agreement';

/**
 * Annexure A: the standard service agreement, printed on its own page(s) after the quotation.
 * Rendered inside SalesDocumentPaper so one Print / Save as PDF gives the client both.
 */
export default function AgreementAnnexure({ doc }) {
  const clauses = agreementClauses(doc);

  return (
    <Box
      className="agreement-annexure"
      sx={{
        mt: 6, pt: 4, borderTop: '2px dashed #e2e8f0',
        '@media print': { mt: 0, pt: 0, borderTop: 'none', breakBefore: 'page', pageBreakBefore: 'always' },
      }}
    >
      <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>
        Annexure A to {doc.docNumber}
      </div>
      <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>Service Agreement</div>
      <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
        {COMPANY.tradeName} by {COMPANY.name} · Version {AGREEMENT_VERSION}
      </div>

      <ol style={{ paddingLeft: 20, margin: '16px 0 0' }}>
        {clauses.map((c) => (
          <li key={c.title} style={{ marginBottom: 10, breakInside: 'avoid', pageBreakInside: 'avoid' }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{c.title}</div>
            {c.body.map((p, i) => (
              <p key={i} style={{ fontSize: 12, lineHeight: 1.5, margin: '3px 0 0', color: '#1e293b' }}>{p}</p>
            ))}
          </li>
        ))}
      </ol>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mt: 6, flexWrap: 'wrap', breakInside: 'avoid' }}>
        <div style={{ fontSize: 13 }}>
          <div style={{ borderTop: '1px solid #0f172a', width: 240, paddingTop: 6 }}>For {COMPANY.name}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>Authorised signatory, name and date</div>
        </div>
        <div style={{ fontSize: 13 }}>
          <div style={{ borderTop: '1px solid #0f172a', width: 240, paddingTop: 6 }}>For {doc.clientName}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>Authorised signatory, name, seal and date</div>
        </div>
      </Box>
    </Box>
  );
}
