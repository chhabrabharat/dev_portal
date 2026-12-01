/**
 * The standard service agreement printed as Annexure A behind a quotation.
 *
 * One text for every customer, kept in code so a change goes through review and lands in git
 * history with a date. Bump AGREEMENT_VERSION whenever the wording changes: the version is printed
 * on the annexure, so a signed copy always says which wording the client agreed to.
 *
 * The numbers below are the commercial defaults the company chose (Dec 2026). Change them here,
 * not in the clause text.
 */
import { COMPANY } from './billing';

export const AGREEMENT_VERSION = '1.0 (1 December 2026)';

export const AGREEMENT_TERMS = {
  paymentDays: 15,
  supportHours: '10:00 am to 7:00 pm IST, Monday to Saturday, excluding national public holidays',
  urgentResponse: '4 working hours',
  normalResponse: '1 working day',
  uptimePercent: 99,
  graceDays: 7,
  noticeDays: 30,
  exportDays: 30,
  acceptanceDays: 7,
  jurisdiction: 'Gautam Buddha Nagar, Uttar Pradesh',
};

/**
 * The clauses, each a heading and its paragraphs. `doc` fills in the parts that differ per
 * customer (name, advance %); everything else is fixed text.
 */
export function agreementClauses(doc) {
  const T = AGREEMENT_TERMS;
  const client = doc?.clientName || 'the Client';
  const advancePct = doc?.advancePercentBp ? doc.advancePercentBp / 100 : null;

  return [
    {
      title: 'Parties and scope',
      body: [
        `This agreement is between ${COMPANY.name} (CIN ${COMPANY.cin}), trading as ${COMPANY.tradeName}, `
          + `having its registered office at ${COMPANY.address} ("NRVN"), and ${client} ("the Client").`,
        `NRVN will provide the services listed in quotation ${doc?.docNumber || ''} ("the Services"), which may include `
          + 'a subscription to the EaseMyOPD software, a website or clinic page, application development, SEO and '
          + 'related setup. Anything not listed in the quotation is outside scope and is quoted separately.',
      ],
    },
    {
      title: 'Term and renewal',
      body: [
        'A software subscription starts on the date the Client\'s account is activated and runs for the period '
          + 'stated in the quotation. It renews for the same period at the then-current price unless either party '
          + `gives ${T.noticeDays} days' written notice before the renewal date.`,
        'The Client may upgrade its plan at any time; a downgrade takes effect from the next renewal.',
      ],
    },
    {
      title: 'Fees and payment',
      body: [
        'Fees are as stated in the quotation and are exclusive of GST, which is charged at the applicable rate.',
        (advancePct
          ? `An advance of ${advancePct}% of the total is payable before work starts. `
          : '')
          + `Every invoice is payable within ${T.paymentDays} days of its date, by bank transfer or UPI.`,
        'The fees do not include: WhatsApp message charges (paid through the WhatsApp wallet), SMS charges, '
          + 'domain or third-party hosting renewals, paid advertising spend (such as Google Ads), or the fees of any '
          + 'payment gateway the Client uses to collect from its own patients.',
      ],
    },
    {
      title: 'Onboarding and delivery',
      body: [
        'NRVN will set up the Client\'s account, import existing data the Client provides in a usable format, '
          + 'and train the Client\'s staff on the software.',
        'The Client will provide on time the information needed for setup: doctor and staff details, clinic '
          + 'timings, logo, photographs, content and any data to be migrated. Delays in providing these extend the '
          + 'delivery timeline accordingly.',
        `For a website or development work, the Client will review each deliverable within ${T.acceptanceDays} days `
          + 'of it being shared. A deliverable not objected to in that time is treated as accepted. Changes beyond the '
          + 'agreed scope are quoted separately.',
      ],
    },
    {
      title: 'Support and availability',
      body: [
        `Support is available ${T.supportHours}, over WhatsApp, phone and email.`,
        `NRVN aims to respond to an issue that stops the Client from using the software within ${T.urgentResponse}, `
          + `and to other requests within ${T.normalResponse}.`,
        `NRVN targets ${T.uptimePercent}% monthly availability of the software, excluding planned maintenance, which `
          + 'is carried out outside clinic hours wherever possible, and outages of third-party services.',
      ],
    },
    {
      title: 'Data ownership and privacy',
      body: [
        'All patient and clinic data entered into the software belongs to the Client. NRVN processes it only to '
          + 'provide the Services and acts as the Client\'s data processor.',
        'Data is hosted on servers located in India. NRVN does not sell or share the Client\'s data with anyone, '
          + 'and its staff access it only when needed to provide support or keep the Services running.',
        'Both parties will comply with the Digital Personal Data Protection Act, 2023 and other applicable law, '
          + 'and will keep each other\'s confidential information confidential during and after this agreement.',
      ],
    },
    {
      title: 'Client responsibilities',
      body: [
        'Clinical decisions, diagnoses and prescriptions remain the sole responsibility of the Client\'s doctors. '
          + 'The software is a record-keeping and practice-management tool and does not give medical advice; '
          + 'AI-assisted features produce suggestions that a doctor must check before use.',
        'The Client will obtain its patients\' consent where the law requires it, including before sending them '
          + 'WhatsApp or SMS messages, will keep its login credentials secure, and will use the Services lawfully.',
      ],
    },
    {
      title: 'Third-party services',
      body: [
        'Some features depend on third parties such as WhatsApp (Meta), Google, payment gateways and cloud '
          + 'providers. Their own terms apply to those features, and NRVN is not responsible for their outages, '
          + 'policy changes or pricing.',
      ],
    },
    {
      title: 'Intellectual property',
      body: [
        'The EaseMyOPD software and NRVN\'s tools remain NRVN\'s property; the Client receives a right to use them '
          + 'for the subscription period. The Client\'s name, logo, content and data remain the Client\'s.',
        'Website designs and content created specifically for the Client pass to the Client once paid for in full.',
      ],
    },
    {
      title: 'Suspension, termination and exit',
      body: [
        `If an invoice remains unpaid ${T.graceDays} days after its due date, NRVN may restrict the account until `
          + 'payment is received. Data is not deleted because of non-payment during the subscription period.',
        `Either party may end this agreement with ${T.noticeDays} days' written notice, or immediately if the other `
          + 'party materially breaches it and does not fix the breach within 15 days of being told.',
        `After the agreement ends, the Client may export its data for ${T.exportDays} days. After that, NRVN deletes `
          + 'it, except for what the law requires NRVN to keep.',
      ],
    },
    {
      title: 'Refunds',
      body: [
        'Setup, onboarding, data migration and development fees are not refundable once work has started.',
        'Subscription fees for a period that has already started are not refunded. Fees paid in advance for a '
          + 'period that has not started are refunded if the agreement ends before it.',
      ],
    },
    {
      title: 'Limitation of liability',
      body: [
        'NRVN\'s total liability under this agreement is limited to the fees the Client paid NRVN in the 12 months '
          + 'before the claim. Neither party is liable for indirect or consequential loss, including loss of profit, '
          + 'revenue or goodwill.',
      ],
    },
    {
      title: 'Governing law and disputes',
      body: [
        'This agreement is governed by the laws of India. The parties will first try to resolve any dispute by '
          + `discussion; failing that, the courts at ${T.jurisdiction} have exclusive jurisdiction.`,
      ],
    },
    {
      title: 'Acceptance',
      body: [
        'Signing this quotation, or paying the advance or any invoice raised against it, means the Client accepts '
          + 'this agreement. It applies together with the quotation; where they differ, the quotation\'s specific '
          + 'terms prevail.',
      ],
    },
  ];
}
