import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { ChevronDown, ChevronRight, Search, Check, X, Minus } from 'lucide-react';

// =============================================================================
// TYPES - 4 Level Hierarchy
// =============================================================================

interface Account {
  id: string;
  number: string;
  name: string;
  nameEn?: string;
}

interface AccountSubgroup {
  id: string;
  range: string;
  name: string;
  accounts: Account[];
}

interface AccountGroup {
  id: string;
  range: string;
  name: string;
  subgroups: AccountSubgroup[];
}

interface AccountClass {
  id: string;
  number: string;
  name: string;
  nameEn: string;
  groups: AccountGroup[];
}

// =============================================================================
// M3 DESIGN TOKENS (from Holvi M3-DS Figma)
// Primary: #006a67, #cce8e6 (container)
// Surface: #fafbfd (base), #f2f4f8 (dim), #ebeef3 (high)
// Text: #1f2530 (primary), #425164 (secondary)
// Outline: #d3e4ea, #e5e8ed
// =============================================================================

// =============================================================================
// SAMPLE DATA - DATEV SKR 04 with 4 Levels
// =============================================================================

const chartOfAccounts: AccountClass[] = [
  {
    id: '0',
    number: '0',
    name: 'Anlagevermögen',
    nameEn: 'Fixed Assets',
    groups: [
      {
        id: '0-01',
        range: '01-09',
        name: 'Immaterielle Vermögensgegenstände',
        subgroups: [
          {
            id: '0-0100',
            range: '0100-0109',
            name: 'Konzessionen, Schutzrechte',
            accounts: [
              { id: '0100', number: '0100', name: 'Konzessionen', nameEn: 'Concessions' },
              { id: '0101', number: '0101', name: 'Gewerbliche Schutzrechte', nameEn: 'Industrial property rights' },
              { id: '0102', number: '0102', name: 'Ähnliche Rechte', nameEn: 'Similar rights' },
            ]
          },
          {
            id: '0-0110',
            range: '0110-0119',
            name: 'EDV-Software',
            accounts: [
              { id: '0110', number: '0110', name: 'EDV-Software', nameEn: 'Computer software' },
              { id: '0111', number: '0111', name: 'Software-Lizenzen', nameEn: 'Software licenses' },
            ]
          },
          {
            id: '0-0120',
            range: '0120-0149',
            name: 'Lizenzen',
            accounts: [
              { id: '0120', number: '0120', name: 'Lizenzen an Schutzrechten', nameEn: 'Licenses' },
              { id: '0130', number: '0130', name: 'Nutzungsrechte', nameEn: 'Usage rights' },
            ]
          },
          {
            id: '0-0150',
            range: '0150-0199',
            name: 'Geschäftswert',
            accounts: [
              { id: '0150', number: '0150', name: 'Geschäfts- oder Firmenwert', nameEn: 'Goodwill' },
              { id: '0155', number: '0155', name: 'Derivativer Firmenwert', nameEn: 'Derivative goodwill' },
            ]
          }
        ]
      },
      {
        id: '0-02',
        range: '02-04',
        name: 'Sachanlagen - Grundstücke',
        subgroups: [
          {
            id: '0-0200',
            range: '0200-0219',
            name: 'Grundstücke',
            accounts: [
              { id: '0200', number: '0200', name: 'Grundstücke, grundstücksgleiche Rechte', nameEn: 'Land and land rights' },
              { id: '0205', number: '0205', name: 'Unbebaute Grundstücke', nameEn: 'Undeveloped land' },
              { id: '0210', number: '0210', name: 'Grundstücksgleiche Rechte ohne Bauten', nameEn: 'Land rights without buildings' },
            ]
          },
          {
            id: '0-0220',
            range: '0220-0299',
            name: 'Bauten',
            accounts: [
              { id: '0220', number: '0220', name: 'Geschäftsbauten', nameEn: 'Commercial buildings' },
              { id: '0230', number: '0230', name: 'Bauten auf eigenen Grundstücken', nameEn: 'Buildings on own land' },
              { id: '0240', number: '0240', name: 'Bauten auf fremden Grundstücken', nameEn: 'Buildings on third-party land' },
            ]
          }
        ]
      },
      {
        id: '0-04',
        range: '04-05',
        name: 'Sachanlagen - Technische Anlagen',
        subgroups: [
          {
            id: '0-0400',
            range: '0400-0449',
            name: 'Technische Anlagen',
            accounts: [
              { id: '0400', number: '0400', name: 'Technische Anlagen und Maschinen', nameEn: 'Technical equipment and machinery' },
              { id: '0410', number: '0410', name: 'Maschinen', nameEn: 'Machines' },
              { id: '0420', number: '0420', name: 'Maschinengebundene Werkzeuge', nameEn: 'Machine-bound tools' },
            ]
          },
          {
            id: '0-0500',
            range: '0500-0599',
            name: 'Betriebs- und Geschäftsausstattung',
            accounts: [
              { id: '0500', number: '0500', name: 'Andere Anlagen, BGA', nameEn: 'Other equipment' },
              { id: '0510', number: '0510', name: 'Betriebsausstattung', nameEn: 'Operating equipment' },
              { id: '0520', number: '0520', name: 'Pkw', nameEn: 'Passenger vehicles' },
              { id: '0540', number: '0540', name: 'Lkw', nameEn: 'Trucks' },
              { id: '0550', number: '0550', name: 'Büroeinrichtung', nameEn: 'Office equipment' },
            ]
          }
        ]
      },
      {
        id: '0-08',
        range: '08-09',
        name: 'Finanzanlagen',
        subgroups: [
          {
            id: '0-0800',
            range: '0800-0849',
            name: 'Beteiligungen',
            accounts: [
              { id: '0800', number: '0800', name: 'Anteile an verbundenen Unternehmen', nameEn: 'Shares in affiliated companies' },
              { id: '0803', number: '0803', name: 'Beteiligungen', nameEn: 'Participations' },
            ]
          },
          {
            id: '0-0900',
            range: '0900-0999',
            name: 'Wertpapiere',
            accounts: [
              { id: '0900', number: '0900', name: 'Wertpapiere des Anlagevermögens', nameEn: 'Fixed asset securities' },
              { id: '0930', number: '0930', name: 'Sonstige Ausleihungen', nameEn: 'Other loans' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: '1',
    number: '1',
    name: 'Umlaufvermögen',
    nameEn: 'Current Assets',
    groups: [
      {
        id: '1-10',
        range: '10-11',
        name: 'Vorräte',
        subgroups: [
          {
            id: '1-1000',
            range: '1000-1049',
            name: 'Roh-, Hilfs- und Betriebsstoffe',
            accounts: [
              { id: '1000', number: '1000', name: 'Roh-, Hilfs- und Betriebsstoffe', nameEn: 'Raw materials and supplies' },
              { id: '1010', number: '1010', name: 'Rohstoffe', nameEn: 'Raw materials' },
              { id: '1020', number: '1020', name: 'Fremdbauteile', nameEn: 'Purchased parts' },
            ]
          },
          {
            id: '1-1050',
            range: '1050-1099',
            name: 'Unfertige Erzeugnisse',
            accounts: [
              { id: '1050', number: '1050', name: 'Unfertige Erzeugnisse', nameEn: 'Work in progress' },
              { id: '1055', number: '1055', name: 'Unfertige Leistungen', nameEn: 'Services in progress' },
            ]
          },
          {
            id: '1-1100',
            range: '1100-1199',
            name: 'Fertige Erzeugnisse',
            accounts: [
              { id: '1100', number: '1100', name: 'Fertige Erzeugnisse', nameEn: 'Finished goods' },
              { id: '1140', number: '1140', name: 'Waren', nameEn: 'Merchandise' },
            ]
          }
        ]
      },
      {
        id: '1-12',
        range: '12-15',
        name: 'Forderungen',
        subgroups: [
          {
            id: '1-1200',
            range: '1200-1299',
            name: 'Forderungen aus Lieferungen',
            accounts: [
              { id: '1200', number: '1200', name: 'Forderungen aus Lieferungen und Leistungen', nameEn: 'Trade receivables' },
              { id: '1210', number: '1210', name: 'Forderungen Inland', nameEn: 'Domestic receivables' },
              { id: '1220', number: '1220', name: 'Forderungen Ausland', nameEn: 'Foreign receivables' },
            ]
          },
          {
            id: '1-1300',
            range: '1300-1399',
            name: 'Sonstige Vermögensgegenstände',
            accounts: [
              { id: '1300', number: '1300', name: 'Sonstige Vermögensgegenstände', nameEn: 'Other assets' },
              { id: '1310', number: '1310', name: 'Forderungen gegen Personal', nameEn: 'Receivables from employees' },
            ]
          },
          {
            id: '1-1400',
            range: '1400-1499',
            name: 'Vorsteuer',
            accounts: [
              { id: '1400', number: '1400', name: 'Abziehbare Vorsteuer', nameEn: 'Deductible input VAT' },
              { id: '1401', number: '1401', name: 'Abziehbare Vorsteuer 7%', nameEn: 'Input VAT 7%' },
              { id: '1406', number: '1406', name: 'Abziehbare Vorsteuer 19%', nameEn: 'Input VAT 19%' },
            ]
          }
        ]
      },
      {
        id: '1-16',
        range: '16-18',
        name: 'Liquide Mittel',
        subgroups: [
          {
            id: '1-1600',
            range: '1600-1699',
            name: 'Kasse',
            accounts: [
              { id: '1600', number: '1600', name: 'Kasse', nameEn: 'Cash on hand' },
              { id: '1610', number: '1610', name: 'Nebenkassen', nameEn: 'Petty cash' },
            ]
          },
          {
            id: '1-1700',
            range: '1700-1899',
            name: 'Bankguthaben',
            accounts: [
              { id: '1700', number: '1700', name: 'Postbank', nameEn: 'Postbank' },
              { id: '1800', number: '1800', name: 'Bank', nameEn: 'Bank' },
              { id: '1810', number: '1810', name: 'Commerzbank', nameEn: 'Commerzbank' },
              { id: '1820', number: '1820', name: 'Deutsche Bank', nameEn: 'Deutsche Bank' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: '2',
    number: '2',
    name: 'Eigenkapital',
    nameEn: 'Equity',
    groups: [
      {
        id: '2-20',
        range: '20-24',
        name: 'Kapital',
        subgroups: [
          {
            id: '2-2000',
            range: '2000-2049',
            name: 'Festkapital',
            accounts: [
              { id: '2000', number: '2000', name: 'Festkapital', nameEn: 'Fixed capital' },
              { id: '2010', number: '2010', name: 'Variables Kapital', nameEn: 'Variable capital' },
            ]
          },
          {
            id: '2-2100',
            range: '2100-2199',
            name: 'Privatentnahmen',
            accounts: [
              { id: '2100', number: '2100', name: 'Privatentnahmen allgemein', nameEn: 'Private withdrawals' },
              { id: '2130', number: '2130', name: 'Privatsteuern', nameEn: 'Private taxes' },
            ]
          },
          {
            id: '2-2180',
            range: '2180-2199',
            name: 'Privateinlagen',
            accounts: [
              { id: '2180', number: '2180', name: 'Privateinlagen', nameEn: 'Private deposits' },
            ]
          }
        ]
      },
      {
        id: '2-29',
        range: '29',
        name: 'Rücklagen',
        subgroups: [
          {
            id: '2-2900',
            range: '2900-2999',
            name: 'Gezeichnetes Kapital / Rücklagen',
            accounts: [
              { id: '2900', number: '2900', name: 'Gezeichnetes Kapital', nameEn: 'Subscribed capital' },
              { id: '2920', number: '2920', name: 'Kapitalrücklage', nameEn: 'Capital reserves' },
              { id: '2950', number: '2950', name: 'Gewinnrücklagen', nameEn: 'Revenue reserves' },
              { id: '2970', number: '2970', name: 'Gewinnvortrag', nameEn: 'Profit carried forward' },
              { id: '2978', number: '2978', name: 'Verlustvortrag', nameEn: 'Loss carried forward' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: '3',
    number: '3',
    name: 'Fremdkapital',
    nameEn: 'Liabilities',
    groups: [
      {
        id: '3-30',
        range: '30-31',
        name: 'Rückstellungen',
        subgroups: [
          {
            id: '3-3000',
            range: '3000-3049',
            name: 'Pensionsrückstellungen',
            accounts: [
              { id: '3000', number: '3000', name: 'Rückstellungen für Pensionen', nameEn: 'Pension provisions' },
            ]
          },
          {
            id: '3-3020',
            range: '3020-3069',
            name: 'Steuerrückstellungen',
            accounts: [
              { id: '3020', number: '3020', name: 'Steuerrückstellungen', nameEn: 'Tax provisions' },
              { id: '3030', number: '3030', name: 'Gewerbesteuerrückstellung', nameEn: 'Trade tax provision' },
            ]
          },
          {
            id: '3-3070',
            range: '3070-3099',
            name: 'Sonstige Rückstellungen',
            accounts: [
              { id: '3070', number: '3070', name: 'Sonstige Rückstellungen', nameEn: 'Other provisions' },
              { id: '3075', number: '3075', name: 'Urlaubsrückstellungen', nameEn: 'Holiday provisions' },
            ]
          }
        ]
      },
      {
        id: '3-31',
        range: '31-38',
        name: 'Verbindlichkeiten',
        subgroups: [
          {
            id: '3-3100',
            range: '3100-3199',
            name: 'Anleihen',
            accounts: [
              { id: '3100', number: '3100', name: 'Anleihen, nicht konvertibel', nameEn: 'Non-convertible bonds' },
              { id: '3120', number: '3120', name: 'Anleihen, konvertibel', nameEn: 'Convertible bonds' },
            ]
          },
          {
            id: '3-3150',
            range: '3150-3299',
            name: 'Verbindlichkeiten Kreditinstitute',
            accounts: [
              { id: '3150', number: '3150', name: 'Verbindlichkeiten ggü. Kreditinstituten', nameEn: 'Bank liabilities' },
              { id: '3160', number: '3160', name: 'Kurzfristige Darlehen', nameEn: 'Short-term loans' },
              { id: '3170', number: '3170', name: 'Langfristige Darlehen', nameEn: 'Long-term loans' },
            ]
          },
          {
            id: '3-3300',
            range: '3300-3499',
            name: 'Verbindlichkeiten Lieferungen',
            accounts: [
              { id: '3300', number: '3300', name: 'Verbindlichkeiten aus L+L', nameEn: 'Trade payables' },
              { id: '3310', number: '3310', name: 'Verbindlichkeiten Inland', nameEn: 'Domestic payables' },
              { id: '3320', number: '3320', name: 'Verbindlichkeiten Ausland', nameEn: 'Foreign payables' },
            ]
          },
          {
            id: '3-3800',
            range: '3800-3899',
            name: 'Umsatzsteuer',
            accounts: [
              { id: '3800', number: '3800', name: 'Umsatzsteuer', nameEn: 'Output VAT' },
              { id: '3801', number: '3801', name: 'Umsatzsteuer 7%', nameEn: 'VAT 7%' },
              { id: '3806', number: '3806', name: 'Umsatzsteuer 19%', nameEn: 'VAT 19%' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: '4',
    number: '4',
    name: 'Betriebliche Erträge',
    nameEn: 'Operating Income',
    groups: [
      {
        id: '4-40',
        range: '40-44',
        name: 'Umsatzerlöse',
        subgroups: [
          {
            id: '4-4000',
            range: '4000-4099',
            name: 'Umsatzerlöse Inland',
            accounts: [
              { id: '4000', number: '4000', name: 'Umsatzerlöse', nameEn: 'Sales revenues' },
              { id: '4010', number: '4010', name: 'Erlöse Leistungen', nameEn: 'Service revenues' },
            ]
          },
          {
            id: '4-4100',
            range: '4100-4199',
            name: 'Steuerfreie Umsätze',
            accounts: [
              { id: '4100', number: '4100', name: 'Steuerfreie Umsätze', nameEn: 'Tax-exempt revenues' },
              { id: '4120', number: '4120', name: 'Steuerfreie Umsätze EG', nameEn: 'EU tax-exempt revenues' },
              { id: '4125', number: '4125', name: 'Steuerfreie Ausfuhrlieferungen', nameEn: 'Export revenues' },
            ]
          },
          {
            id: '4-4300',
            range: '4300-4399',
            name: 'Erlöse 7% USt',
            accounts: [
              { id: '4300', number: '4300', name: 'Erlöse 7% USt', nameEn: 'Revenues 7% VAT' },
            ]
          },
          {
            id: '4-4400',
            range: '4400-4499',
            name: 'Erlöse 19% USt',
            accounts: [
              { id: '4400', number: '4400', name: 'Erlöse 19% USt', nameEn: 'Revenues 19% VAT' },
            ]
          }
        ]
      },
      {
        id: '4-46',
        range: '46-49',
        name: 'Sonstige Erträge',
        subgroups: [
          {
            id: '4-4600',
            range: '4600-4699',
            name: 'Erträge Anlagenabgänge',
            accounts: [
              { id: '4600', number: '4600', name: 'Erträge aus Anlageabgängen', nameEn: 'Gains from asset disposal' },
            ]
          },
          {
            id: '4-4700',
            range: '4700-4899',
            name: 'Sonstige betriebliche Erträge',
            accounts: [
              { id: '4700', number: '4700', name: 'Sonstige betriebliche Erträge', nameEn: 'Other operating income' },
              { id: '4730', number: '4730', name: 'Erhaltene Skonti', nameEn: 'Discounts received' },
              { id: '4780', number: '4780', name: 'Erträge aus Währungsgewinnen', nameEn: 'Currency gains' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: '5',
    number: '5',
    name: 'Materialaufwand',
    nameEn: 'Material Costs',
    groups: [
      {
        id: '5-50',
        range: '50-54',
        name: 'Aufwand für Roh-, Hilfs- und Betriebsstoffe',
        subgroups: [
          {
            id: '5-5000',
            range: '5000-5199',
            name: 'Einkauf Roh-, Hilfs- und Betriebsstoffe',
            accounts: [
              { id: '5000', number: '5000', name: 'Einkauf Roh-, Hilfs- und Betriebsstoffe', nameEn: 'Purchase raw materials' },
              { id: '5100', number: '5100', name: 'Einkauf Hilfsstoffe', nameEn: 'Purchase supplies' },
            ]
          },
          {
            id: '5-5200',
            range: '5200-5399',
            name: 'Wareneingang',
            accounts: [
              { id: '5200', number: '5200', name: 'Wareneingang', nameEn: 'Goods received' },
              { id: '5300', number: '5300', name: 'Wareneingang 7% Vorsteuer', nameEn: 'Goods received 7% VAT' },
              { id: '5400', number: '5400', name: 'Wareneingang 19% Vorsteuer', nameEn: 'Goods received 19% VAT' },
            ]
          }
        ]
      },
      {
        id: '5-55',
        range: '55-59',
        name: 'Aufwand für bezogene Leistungen',
        subgroups: [
          {
            id: '5-5500',
            range: '5500-5799',
            name: 'Fremdleistungen',
            accounts: [
              { id: '5500', number: '5500', name: 'Aufwand für bezogene Leistungen', nameEn: 'Purchased services' },
              { id: '5600', number: '5600', name: 'Fremdleistungen', nameEn: 'Subcontracted services' },
              { id: '5700', number: '5700', name: 'Lohnarbeiten', nameEn: 'Contract labor' },
            ]
          },
          {
            id: '5-5800',
            range: '5800-5899',
            name: 'Bezugsnebenkosten',
            accounts: [
              { id: '5800', number: '5800', name: 'Bezugsnebenkosten', nameEn: 'Acquisition costs' },
              { id: '5880', number: '5880', name: 'Bezugsnebenkosten Waren', nameEn: 'Acquisition costs goods' },
            ]
          },
          {
            id: '5-5900',
            range: '5900-5999',
            name: 'Skonti, Rabatte',
            accounts: [
              { id: '5900', number: '5900', name: 'Erhaltene Skonti', nameEn: 'Discounts received' },
              { id: '5950', number: '5950', name: 'Erhaltene Boni', nameEn: 'Bonuses received' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: '6',
    number: '6',
    name: 'Personalaufwand',
    nameEn: 'Personnel Costs',
    groups: [
      {
        id: '6-60',
        range: '60-63',
        name: 'Löhne und Gehälter',
        subgroups: [
          {
            id: '6-6000',
            range: '6000-6099',
            name: 'Löhne',
            accounts: [
              { id: '6000', number: '6000', name: 'Löhne', nameEn: 'Wages' },
              { id: '6010', number: '6010', name: 'Hilfslöhne', nameEn: 'Auxiliary wages' },
            ]
          },
          {
            id: '6-6100',
            range: '6100-6199',
            name: 'Gehälter',
            accounts: [
              { id: '6100', number: '6100', name: 'Gehälter', nameEn: 'Salaries' },
              { id: '6110', number: '6110', name: 'Geschäftsführergehälter', nameEn: 'Management salaries' },
            ]
          },
          {
            id: '6-6200',
            range: '6200-6299',
            name: 'Aushilfslöhne',
            accounts: [
              { id: '6200', number: '6200', name: 'Aushilfslöhne', nameEn: 'Temporary wages' },
            ]
          }
        ]
      },
      {
        id: '6-64',
        range: '64-69',
        name: 'Soziale Abgaben',
        subgroups: [
          {
            id: '6-6400',
            range: '6400-6499',
            name: 'Sozialversicherung',
            accounts: [
              { id: '6400', number: '6400', name: 'Gesetzliche Sozialaufwendungen', nameEn: 'Statutory social security' },
              { id: '6410', number: '6410', name: 'Arbeitgeberanteil Sozialversicherung', nameEn: 'Employer social security' },
            ]
          },
          {
            id: '6-6500',
            range: '6500-6599',
            name: 'Sonstige Personalkosten',
            accounts: [
              { id: '6500', number: '6500', name: 'Freiwillige soziale Aufwendungen', nameEn: 'Voluntary social costs' },
              { id: '6520', number: '6520', name: 'Zuschüsse Krankenkasse', nameEn: 'Health insurance subsidies' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: '7',
    number: '7',
    name: 'Sonstige Aufwendungen',
    nameEn: 'Other Operating Expenses',
    groups: [
      {
        id: '7-70',
        range: '70-71',
        name: 'Raumkosten',
        subgroups: [
          {
            id: '7-7000',
            range: '7000-7099',
            name: 'Miete',
            accounts: [
              { id: '7000', number: '7000', name: 'Miete (unbewegliche Wirtschaftsgüter)', nameEn: 'Rent (real estate)' },
              { id: '7010', number: '7010', name: 'Pacht', nameEn: 'Lease' },
            ]
          },
          {
            id: '7-7100',
            range: '7100-7199',
            name: 'Nebenkosten',
            accounts: [
              { id: '7100', number: '7100', name: 'Heizung', nameEn: 'Heating' },
              { id: '7110', number: '7110', name: 'Strom', nameEn: 'Electricity' },
              { id: '7120', number: '7120', name: 'Wasser', nameEn: 'Water' },
              { id: '7130', number: '7130', name: 'Gas', nameEn: 'Gas' },
            ]
          }
        ]
      },
      {
        id: '7-72',
        range: '72-74',
        name: 'Fahrzeugkosten',
        subgroups: [
          {
            id: '7-7200',
            range: '7200-7299',
            name: 'Kfz-Kosten',
            accounts: [
              { id: '7200', number: '7200', name: 'Kfz-Betriebskosten', nameEn: 'Vehicle operating costs' },
              { id: '7210', number: '7210', name: 'Kfz-Steuer', nameEn: 'Vehicle tax' },
              { id: '7220', number: '7220', name: 'Kfz-Versicherungen', nameEn: 'Vehicle insurance' },
              { id: '7230', number: '7230', name: 'Kfz-Reparaturen', nameEn: 'Vehicle repairs' },
            ]
          },
          {
            id: '7-7300',
            range: '7300-7399',
            name: 'Reisekosten',
            accounts: [
              { id: '7300', number: '7300', name: 'Reisekosten Arbeitnehmer', nameEn: 'Employee travel costs' },
              { id: '7310', number: '7310', name: 'Reisekosten Unternehmer', nameEn: 'Owner travel costs' },
              { id: '7350', number: '7350', name: 'Bewirtungskosten', nameEn: 'Entertainment costs' },
            ]
          }
        ]
      },
      {
        id: '7-75',
        range: '75-79',
        name: 'Verwaltungskosten',
        subgroups: [
          {
            id: '7-7500',
            range: '7500-7599',
            name: 'Büro und Kommunikation',
            accounts: [
              { id: '7500', number: '7500', name: 'Bürobedarf', nameEn: 'Office supplies' },
              { id: '7510', number: '7510', name: 'Porto', nameEn: 'Postage' },
              { id: '7520', number: '7520', name: 'Telefon', nameEn: 'Telephone' },
              { id: '7530', number: '7530', name: 'Internet', nameEn: 'Internet' },
            ]
          },
          {
            id: '7-7600',
            range: '7600-7699',
            name: 'Werbung',
            accounts: [
              { id: '7600', number: '7600', name: 'Werbekosten', nameEn: 'Advertising costs' },
              { id: '7610', number: '7610', name: 'Repräsentationskosten', nameEn: 'Representation costs' },
            ]
          },
          {
            id: '7-7700',
            range: '7700-7799',
            name: 'Versicherungen',
            accounts: [
              { id: '7700', number: '7700', name: 'Versicherungen', nameEn: 'Insurance' },
              { id: '7710', number: '7710', name: 'Betriebliche Versicherungen', nameEn: 'Business insurance' },
            ]
          },
          {
            id: '7-7800',
            range: '7800-7899',
            name: 'Beratungskosten',
            accounts: [
              { id: '7800', number: '7800', name: 'Rechts- und Beratungskosten', nameEn: 'Legal and consulting' },
              { id: '7810', number: '7810', name: 'Buchführungskosten', nameEn: 'Accounting costs' },
              { id: '7820', number: '7820', name: 'Abschlusskosten', nameEn: 'Audit costs' },
            ]
          }
        ]
      }
    ]
  }
];

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

function getAllAccountIds(data: AccountClass[]): string[] {
  const ids: string[] = [];
  data.forEach(cls => {
    cls.groups.forEach(group => {
      group.subgroups.forEach(subgroup => {
        subgroup.accounts.forEach(account => {
          ids.push(account.id);
        });
      });
    });
  });
  return ids;
}

function filterAccounts(data: AccountClass[], searchTerm: string): AccountClass[] {
  if (!searchTerm.trim()) return data;
  const term = searchTerm.toLowerCase();

  return data.map(cls => ({
    ...cls,
    groups: cls.groups.map(group => ({
      ...group,
      subgroups: group.subgroups.map(subgroup => ({
        ...subgroup,
        accounts: subgroup.accounts.filter(account =>
          account.number.includes(term) ||
          account.name.toLowerCase().includes(term) ||
          (account.nameEn && account.nameEn.toLowerCase().includes(term))
        )
      })).filter(subgroup => subgroup.accounts.length > 0)
    })).filter(group => group.subgroups.length > 0)
  })).filter(cls => cls.groups.length > 0);
}

// =============================================================================
// COMPONENTS
// =============================================================================

// Checkbox with indeterminate state
function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  disabled = false
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label className="relative flex items-center justify-center w-5 h-5 cursor-pointer">
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="sr-only peer"
      />
      <div className={`
        w-5 h-5 rounded border-2 flex items-center justify-center transition-all
        ${checked || indeterminate
          ? 'bg-[#006a67] border-[#006a67]'
          : 'bg-white border-[#425164]/40 hover:border-[#006a67]'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}>
        {checked && <Check size={14} className="text-white" strokeWidth={3} />}
        {indeterminate && !checked && <Minus size={14} className="text-white" strokeWidth={3} />}
      </div>
    </label>
  );
}

// Highlight search term
function HighlightText({ text, searchTerm }: { text: string; searchTerm: string }) {
  if (!searchTerm.trim()) return <>{text}</>;

  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-[#cce8e6] text-[#006a67] px-0.5 rounded">{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

// Level 4: Individual Account Row
function AccountRow({
  account,
  isSelected,
  onToggle,
  searchTerm
}: {
  account: Account;
  isSelected: boolean;
  onToggle: () => void;
  searchTerm: string;
}) {
  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors
        hover:bg-[#f2f4f8] group
        ${isSelected ? 'bg-[#cce8e6]/30' : ''}
      `}
      onClick={onToggle}
    >
      <Checkbox checked={isSelected} onChange={onToggle} />
      <span className="font-mono text-sm text-[#006a67] font-medium w-14 shrink-0">
        <HighlightText text={account.number} searchTerm={searchTerm} />
      </span>
      <span className="text-sm text-[#1f2530] flex-1">
        <HighlightText text={account.name} searchTerm={searchTerm} />
      </span>
      {account.nameEn && (
        <span className="text-xs text-[#425164] hidden lg:block">
          <HighlightText text={account.nameEn} searchTerm={searchTerm} />
        </span>
      )}
    </div>
  );
}

// Level 3: Subgroup
function SubgroupSection({
  subgroup,
  selectedAccounts,
  onToggleAccount,
  onToggleSubgroup,
  searchTerm,
  defaultExpanded
}: {
  subgroup: AccountSubgroup;
  selectedAccounts: Set<string>;
  onToggleAccount: (id: string) => void;
  onToggleSubgroup: (ids: string[]) => void;
  searchTerm: string;
  defaultExpanded: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  useEffect(() => {
    if (searchTerm) setIsExpanded(true);
  }, [searchTerm]);

  const accountIds = subgroup.accounts.map(a => a.id);
  const selectedCount = accountIds.filter(id => selectedAccounts.has(id)).length;
  const allSelected = selectedCount === accountIds.length;
  const someSelected = selectedCount > 0 && selectedCount < accountIds.length;

  return (
    <div className="border-l-2 border-[#d3e4ea] ml-4">
      <div
        className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-[#f2f4f8] transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <button className="p-0.5 hover:bg-[#d3e4ea] rounded transition-colors">
          {isExpanded ? (
            <ChevronDown size={16} className="text-[#425164]" />
          ) : (
            <ChevronRight size={16} className="text-[#425164]" />
          )}
        </button>
        <div onClick={e => e.stopPropagation()}>
          <Checkbox
            checked={allSelected}
            indeterminate={someSelected}
            onChange={() => onToggleSubgroup(accountIds)}
          />
        </div>
        <span className="font-mono text-xs text-[#425164] bg-[#ebeef3] px-1.5 py-0.5 rounded">
          {subgroup.range}
        </span>
        <span className="text-sm text-[#1f2530] font-medium flex-1">
          {subgroup.name}
        </span>
        <span className="text-xs text-[#425164] tabular-nums">
          {selectedCount > 0 && (
            <span className="text-[#006a67] font-medium">{selectedCount}/</span>
          )}
          {subgroup.accounts.length}
        </span>
      </div>

      {isExpanded && (
        <div className="ml-4 border-l border-[#e5e8ed]">
          {subgroup.accounts.map(account => (
            <AccountRow
              key={account.id}
              account={account}
              isSelected={selectedAccounts.has(account.id)}
              onToggle={() => onToggleAccount(account.id)}
              searchTerm={searchTerm}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Level 2: Group
function GroupSection({
  group,
  selectedAccounts,
  onToggleAccount,
  onToggleGroup,
  searchTerm,
  defaultExpanded
}: {
  group: AccountGroup;
  selectedAccounts: Set<string>;
  onToggleAccount: (id: string) => void;
  onToggleGroup: (ids: string[]) => void;
  searchTerm: string;
  defaultExpanded: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  useEffect(() => {
    if (searchTerm) setIsExpanded(true);
  }, [searchTerm]);

  const allAccountIds = group.subgroups.flatMap(sg => sg.accounts.map(a => a.id));
  const selectedCount = allAccountIds.filter(id => selectedAccounts.has(id)).length;
  const allSelected = selectedCount === allAccountIds.length && allAccountIds.length > 0;
  const someSelected = selectedCount > 0 && selectedCount < allAccountIds.length;

  return (
    <div className="bg-white rounded-lg border border-[#e5e8ed] overflow-hidden">
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-[#f6fafe] transition-colors border-b border-[#e5e8ed]"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <button className="p-0.5 hover:bg-[#d3e4ea] rounded transition-colors">
          {isExpanded ? (
            <ChevronDown size={18} className="text-[#425164]" />
          ) : (
            <ChevronRight size={18} className="text-[#425164]" />
          )}
        </button>
        <div onClick={e => e.stopPropagation()}>
          <Checkbox
            checked={allSelected}
            indeterminate={someSelected}
            onChange={() => onToggleGroup(allAccountIds)}
          />
        </div>
        <span className="font-mono text-sm text-[#006a67] font-semibold bg-[#cce8e6] px-2 py-0.5 rounded">
          {group.range}
        </span>
        <span className="text-[#1f2530] font-semibold flex-1">
          {group.name}
        </span>
        <span className="text-sm text-[#425164] tabular-nums">
          {selectedCount > 0 && (
            <span className="text-[#006a67] font-medium">{selectedCount}/</span>
          )}
          {allAccountIds.length} accounts
        </span>
      </div>

      {isExpanded && (
        <div className="py-2">
          {group.subgroups.map(subgroup => (
            <SubgroupSection
              key={subgroup.id}
              subgroup={subgroup}
              selectedAccounts={selectedAccounts}
              onToggleAccount={onToggleAccount}
              onToggleSubgroup={onToggleGroup}
              searchTerm={searchTerm}
              defaultExpanded={!!searchTerm}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Level 1: Class
function ClassSection({
  accountClass,
  selectedAccounts,
  onToggleAccount,
  onToggleClass,
  searchTerm,
  isActive,
}: {
  accountClass: AccountClass;
  selectedAccounts: Set<string>;
  onToggleAccount: (id: string) => void;
  onToggleClass: (ids: string[]) => void;
  searchTerm: string;
  isActive: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    if (searchTerm) setIsExpanded(true);
  }, [searchTerm]);

  const allAccountIds = accountClass.groups.flatMap(g =>
    g.subgroups.flatMap(sg => sg.accounts.map(a => a.id))
  );
  const selectedCount = allAccountIds.filter(id => selectedAccounts.has(id)).length;
  const allSelected = selectedCount === allAccountIds.length && allAccountIds.length > 0;
  const someSelected = selectedCount > 0 && selectedCount < allAccountIds.length;

  return (
    <div
      id={`class-${accountClass.number}`}
      className={`rounded-xl overflow-hidden transition-shadow ${isActive ? 'ring-2 ring-[#006a67]' : ''}`}
    >
      {/* Class Header */}
      <div
        className="bg-[#1f2530] text-white px-5 py-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-4">
          <button className="p-1 hover:bg-white/10 rounded transition-colors">
            {isExpanded ? (
              <ChevronDown size={20} className="text-white" />
            ) : (
              <ChevronRight size={20} className="text-white" />
            )}
          </button>
          <div onClick={e => e.stopPropagation()}>
            <Checkbox
              checked={allSelected}
              indeterminate={someSelected}
              onChange={() => onToggleClass(allAccountIds)}
            />
          </div>
          <div className="flex items-center gap-3 flex-1">
            <span className="text-2xl font-bold font-mono text-[#b3eee6]">
              {accountClass.number}
            </span>
            <div>
              <h2 className="text-lg font-semibold">{accountClass.name}</h2>
              <p className="text-sm text-white/70">{accountClass.nameEn}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-white/70">
              {selectedCount > 0 && (
                <span className="text-[#b3eee6] font-medium">{selectedCount} selected / </span>
              )}
              {allAccountIds.length} accounts
            </div>
          </div>
        </div>
      </div>

      {/* Groups */}
      {isExpanded && (
        <div className="bg-[#f2f4f8] p-4 space-y-3">
          {accountClass.groups.map(group => (
            <GroupSection
              key={group.id}
              group={group}
              selectedAccounts={selectedAccounts}
              onToggleAccount={onToggleAccount}
              onToggleGroup={onToggleClass}
              searchTerm={searchTerm}
              defaultExpanded={!!searchTerm || accountClass.groups.length <= 2}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Class Navigation Pills
function ClassNav({
  classes,
  activeClass,
  onSelect,
  selectedCounts
}: {
  classes: AccountClass[];
  activeClass: string | null;
  onSelect: (id: string) => void;
  selectedCounts: Record<string, { selected: number; total: number }>;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
      {classes.map(cls => {
        const counts = selectedCounts[cls.id] || { selected: 0, total: 0 };
        const isActive = activeClass === cls.id;

        return (
          <button
            key={cls.id}
            onClick={() => onSelect(cls.id)}
            className={`
              relative flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm
              transition-all whitespace-nowrap shrink-0
              ${isActive
                ? 'bg-[#006a67] text-white shadow-md'
                : 'bg-white text-[#1f2530] hover:bg-[#f2f4f8] border border-[#e5e8ed]'
              }
            `}
          >
            <span className={`font-mono font-bold ${isActive ? 'text-[#b3eee6]' : 'text-[#006a67]'}`}>
              {cls.number}
            </span>
            <span className="hidden sm:inline">{cls.name}</span>
            {counts.selected > 0 && (
              <span className={`
                px-1.5 py-0.5 rounded-full text-xs font-bold
                ${isActive ? 'bg-white/20 text-white' : 'bg-[#cce8e6] text-[#006a67]'}
              `}>
                {counts.selected}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// =============================================================================
// MAIN APP
// =============================================================================

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccounts, setSelectedAccounts] = useState<Set<string>>(new Set());
  const [activeClass, setActiveClass] = useState<string | null>(null);

  // Filter data based on search
  const filteredData = useMemo(() =>
    filterAccounts(chartOfAccounts, searchTerm),
    [searchTerm]
  );

  // Calculate stats
  const stats = useMemo(() => {
    const perClass: Record<string, { selected: number; total: number }> = {};

    chartOfAccounts.forEach(cls => {
      const ids = cls.groups.flatMap(g =>
        g.subgroups.flatMap(sg => sg.accounts.map(a => a.id))
      );
      perClass[cls.id] = {
        selected: ids.filter(id => selectedAccounts.has(id)).length,
        total: ids.length
      };
    });

    return {
      total: getAllAccountIds(chartOfAccounts).length,
      selected: selectedAccounts.size,
      perClass
    };
  }, [selectedAccounts]);

  // Toggle account selection
  const toggleAccount = useCallback((id: string) => {
    setSelectedAccounts(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  // Toggle multiple accounts
  const toggleMultiple = useCallback((ids: string[]) => {
    setSelectedAccounts(prev => {
      const next = new Set(prev);
      const allSelected = ids.every(id => next.has(id));

      if (allSelected) {
        ids.forEach(id => next.delete(id));
      } else {
        ids.forEach(id => next.add(id));
      }
      return next;
    });
  }, []);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedAccounts(new Set());
  }, []);

  // Select all
  const selectAll = useCallback(() => {
    setSelectedAccounts(new Set(getAllAccountIds(chartOfAccounts)));
  }, []);

  // Navigate to class
  const navigateToClass = useCallback((classId: string) => {
    setActiveClass(classId);
    document.getElementById(`class-${classId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#f2f4f8]" style={{ fontFamily: "'Work Sans', system-ui, sans-serif" }}>
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#e5e8ed] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Title Row */}
          <div className="py-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-[#1f2530]">Chart of Accounts</h1>
              <p className="text-sm text-[#425164]">DATEV SKR 04 Standard</p>
            </div>
            <div className="flex items-center gap-3">
              {stats.selected > 0 && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-[#cce8e6] rounded-full">
                  <span className="text-sm font-medium text-[#006a67]">
                    {stats.selected} selected
                  </span>
                  <button
                    onClick={clearSelection}
                    className="p-0.5 hover:bg-[#006a67]/10 rounded-full transition-colors"
                  >
                    <X size={14} className="text-[#006a67]" />
                  </button>
                </div>
              )}
              <button
                onClick={stats.selected === stats.total ? clearSelection : selectAll}
                className="text-sm text-[#006a67] hover:text-[#005754] font-medium"
              >
                {stats.selected === stats.total ? 'Deselect all' : 'Select all'}
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="pb-4">
            <div className="relative max-w-md">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#425164]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by account number or name..."
                className="w-full pl-10 pr-10 py-2.5 bg-[#f2f4f8] border border-[#e5e8ed] rounded-lg
                  text-[#1f2530] placeholder-[#425164]/60
                  focus:outline-none focus:ring-2 focus:ring-[#006a67] focus:border-transparent
                  transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-[#d3e4ea] rounded-full transition-colors"
                >
                  <X size={16} className="text-[#425164]" />
                </button>
              )}
            </div>
          </div>

          {/* Class Navigation */}
          <div className="pb-3">
            <ClassNav
              classes={chartOfAccounts}
              activeClass={activeClass}
              onSelect={navigateToClass}
              selectedCounts={stats.perClass}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          {filteredData.length > 0 ? (
            filteredData.map(cls => (
              <ClassSection
                key={cls.id}
                accountClass={cls}
                selectedAccounts={selectedAccounts}
                onToggleAccount={toggleAccount}
                onToggleClass={toggleMultiple}
                searchTerm={searchTerm}
                isActive={activeClass === cls.id}
              />
            ))
          ) : (
            <div className="text-center py-16">
              <p className="text-[#425164]">No accounts found matching "{searchTerm}"</p>
              <button
                onClick={() => setSearchTerm('')}
                className="mt-2 text-[#006a67] hover:underline"
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Footer Summary */}
      {stats.selected > 0 && (
        <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#e5e8ed] shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-[#1f2530] font-medium">
                  {stats.selected} account{stats.selected !== 1 ? 's' : ''} selected
                </span>
                <div className="hidden sm:flex items-center gap-2 text-sm text-[#425164]">
                  {Object.entries(stats.perClass)
                    .filter(([, v]) => v.selected > 0)
                    .map(([classId, v]) => (
                      <span key={classId} className="px-2 py-0.5 bg-[#f2f4f8] rounded">
                        Class {classId}: {v.selected}
                      </span>
                    ))
                  }
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={clearSelection}
                  className="px-4 py-2 text-[#425164] hover:text-[#1f2530] font-medium transition-colors"
                >
                  Clear
                </button>
                <button className="px-6 py-2 bg-[#006a67] hover:bg-[#005754] text-white font-medium rounded-lg transition-colors">
                  Confirm Selection
                </button>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
